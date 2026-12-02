---
layout: src/layouts/Default.astro
pubDate: 2023-01-01
modDate: 2026-12-02
title: NGINX as a reverse proxy for Octopus Deploy
description: Run Octopus Deploy behind an NGINX reverse proxy to add SSL termination or custom HTTP response headers. Follow the configuration guide to get set up.
navOrder: 10
---

There are scenarios in which you may be required to run Octopus Deploy behind a reverse proxy, such as compliance with specific organization standards or a need to add custom HTTP headers. This document outlines how to use NGINX as that reverse proxy.

This example assumes:

- NGINX will terminate your SSL connections.
- [Polling Tentacles](/docs/infrastructure/deployment-targets/tentacle/tentacle-communication/#polling-tentacles) are not required.

Our starting configuration:

- Octopus Deploy installed and running on <http://servername:8080/>
   For guidance on this topic, see [Installing Octopus](/docs/installation).
- Valid SSL certificate NGINX recognizes with a .key file.

At the end of this walk-through, you should be able to:

- Communicate with Octopus Deploy over a secure connection.
- Use NGINX as a load balancer.

Unlike a web server such as Microsoft's Internet Information Services (IIS), NGINX doesn't have a user interface.  All configuration in NGINX is done via a configuration file such as the `nginx.conf` file.  An SSL certificate doesn't have to be "installed" in a certificate store.  They are placed in a folder, and the configuration file references them.  See [NGINX's documentation](https://docs.nginx.com/nginx/admin-guide/) for more details.

## NGINX hosted on a server

Follow these steps if you're running NGINX directly on a server, such as Windows or Linux.

The first step is to copy the SSL certificate to a folder NGINX can access, for example, `/etc/nginx`.  This example will use two files, `STAR_octopusdemos.app.pem` and `STAR_octopusdemos.app.key`.  The .pem file contains the entire certificate chain.  

:::div{.warning}
The certificate file (.crt, .pem, etc.) should contain the entire certificate chain.  Failure to do so could cause the browser to reject the certificate.
:::

The next step is to modify the configuration file.  The file to edit depends on how the NGINX server use case.  Modify the `/etc/nginx/nginx.conf` file if this reverse proxy is the only item hosted by NGINX.  Otherwise, modify the appropriate `/etc/nginx/sites-enabled/[Site_name.com.conf]` or `/etc/nginx/conf.d/[Site_Name.com.conf]` file.

Below is an example reverse proxy configuration:

```nginx
upstream octopusdeploy {
   server servername:8080;               
}

server {
   listen       443 ssl;
   server_name  localhost;

   ssl_certificate /etc/nginx/STAR_octopusdemos_app.pem;
   ssl_certificate_key /etc/nginx/STAR_octopusdemos_app.key;
        
   location / {
      proxy_set_header Host $host;
      proxy_pass http://octopusdeploy;
    }        
}
```

### gRPC Communications

Octopus generates a self signed certificate for gRPC communications. When the a gRPC client needs to connect to Octopus via a load balancer, there are two common methods to achieve this.

#### TLS/SSL Bridging

`grpc_ssl_verify off` allows us to use a self signed certificate outside of the CA chain of trust.

The `ssl_certificate` refers to your CA certificate used for the HTTPS configuration.

```nginx
upstream octopusdeploy_grpc {
    server servername:8443;
}

server {
    listen 8443 ssl http2;

    ssl_certificate     /etc/nginx/ssl/octopusdeploy.pem;
    ssl_certificate_key /etc/nginx/ssl/octopusdeploy.key;

    location / {
        proxy_set_header Host $host;
        grpc_pass grpcs://octopusdeploy_grpc;
        grpc_ssl_verify off;
    }
}
```

#### TLS/SSL Passthrough

```nginx
stream {
    upstream octopusdeploy_grpc {
        server OctopusServer1:8443;
        server OctopusServer2:8443;
    }

    server {
        listen 8443;
        proxy_pass octopusdeploy_grpc;
    }
}
```

## NGINX hosted in a Docker Container

NGINX 1.19 added support for environment variables.  Instead of modifying the `nginx.conf` file, you'll create a `default.conf.template` file.  The environment variable is `${OCTOPUS_SERVER}`.  That value will be replaced when the Docker container starts up.

```nginx
upstream octopusdeploy {
    server ${OCTOPUS_SERVER};    
}

server {
    listen       443 ssl;
    listen       90;
    server_name  localhost;

    ssl_certificate /etc/nginx/STAR_octopusdemos_app.pem;
    ssl_certificate_key /etc/nginx/STAR_octopusdemos_app.key;
    
    location / {
        proxy_set_header Host $host;
        proxy_pass http://octopusdeploy;
    }        
}
```

The Dockerfile will copy that template file to `/etc/nginx/templates/default.conf.template` and copy in the certificate and key files.  

```dockerfile
FROM nginx:latest

ENV OCTOPUS_SERVER servername:8080

COPY ./default.conf.template /etc/nginx/templates/default.conf.template
COPY ./STAR_octopusdemos_app.key /etc/nginx/STAR_octopusdemos_app.key
COPY ./STAR_octopusdemos_app.pem /etc/nginx/STAR_octopusdemos_app.pem
```

Build the Docker image like any other Docker image.  The `-t` parameter tags the image to make it easier to reference.  Replace `octopusbob` with the name of your repository.

```bash
docker build -t octopusbob/nginx:1.0.0 -t octopusbob/nginx:latest .
```

### Running the NGINX Container

Then you can run the Docker image in a container by running the command.  

```bash
docker run --name octopus-reverse-proxy -p 443:443 -e OCTOPUS_SERVER=servername:8080 octopusbob/nginx:latest
```

### Referencing the NGINX Container in Docker Compose

If you prefer, you can run the image via a docker-compose file.

```yaml
version: '3'
services:  
  db:
    image: ${SQL_IMAGE}
    environment:
      SA_PASSWORD: ${SA_PASSWORD}
      ACCEPT_EULA: ${ACCEPT_EULA}
      # Prevent SQL Server from consuming the default of 80% physical memory.
      MSSQL_MEMORY_LIMIT_MB: 4096
    ports:
      - 1401:1433
    healthcheck:
      # mssql-tools18 encrypts by default; -C trusts SQL Server's self-signed certificate
      test: ["CMD", "/opt/mssql-tools18/bin/sqlcmd", "-S", "localhost", "-C", "-U", "sa", "-P", "$SA_PASSWORD", "-Q", "SELECT 1"]
      interval: 10s
      retries: 10
    volumes:
      - ./mssql:/var/opt/mssql/data      
  octopus:
    image: octopusdeploy/octopusdeploy:${OCTOPUS_SERVER_TAG}
    privileged: true
    environment:
      ACCEPT_EULA: ${ACCEPT_OCTOPUS_EULA}
      OCTOPUS_SERVER_NODE_NAME: ${OCTOPUS_SERVER_NODE}
      DB_CONNECTION_STRING: ${DB_CONNECTION_STRING}            
      MASTER_KEY: ${MASTER_KEY}      
    ports:
      - 8080:8080
      - 10943:10943
    depends_on:
      - db
    volumes:
      - ./taskLogs:/taskLogs
      - ./artifacts:/artifacts
      - ./repository:/repository
      - ./eventExports:/eventExports
  nginx:
    image: ${NGINX_IMAGE}
    environment:
      OCTOPUS_SERVER: ${OCTOPUS_SERVER}      
    ports: 
      - 443:443
    depends_on: 
      - db
      - octopus      
```

The .env file will look something like this:

```ini
# It is highly recommended this value is changed as it's the password used for the database user.
SA_PASSWORD=REPLACE ME!

# Tag for the Octopus Server image. See https://hub.docker.com/repository/docker/octopusdeploy/octopusdeploy for the tags.
OCTOPUS_SERVER_TAG=2020.4.0

# Sql Server image. Set this variable to the version you wish to use. Default is to use the latest.
SQL_IMAGE=mcr.microsoft.com/mssql/server

# NGINX Server Image
NGINX_IMAGE=octopusbob/nginx:latest

# Octopus Server Port
OCTOPUS_SERVER=servername:8080

# The default created user username for login to the Octopus Server
ADMIN_USERNAME=USER.NAME!

# It is highly recommended this value is changed as it's the default user password for login to the Octopus Server
ADMIN_PASSWORD=REPLACE ME!

# Email associated with the default created user. If empty will default to octopus@example.local
ADMIN_EMAIL=test@test.com

# Accept the Microsoft Sql Server Eula found here: https://go.microsoft.com/fwlink/?linkid=857698
ACCEPT_EULA=Y

# Use of this Image means you must accept the Octopus Deploy Eula found here: https://octopus.com/company/legal
ACCEPT_OCTOPUS_EULA=Y

# Unique Server Node Name - If left empty will default to the machine Name
OCTOPUS_SERVER_NODE=HANode01

# Database Connection String. If using database in sql server container, it is highly recommended to change the password.
DB_CONNECTION_STRING=Server=db,1433;Database=OctopusDeploy;User=sa;Password=REPLACE ME!

# Optional: if left empty, Octopus starts unlicensed and you can add a license later
# under Configuration > License. Get a license at https://octopus.com/free-signup
OCTOPUS_SERVER_BASE64_LICENSE=CONVERT YOUR LICENSE TO BASE 64

# Master key used to encrypt sensitive data in the Octopus database.
# Generate one before first start and keep it safe - it's required every time Octopus starts against this database.
#   Linux/macOS:  openssl rand 32 | base64
#   PowerShell:   $b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)
# If you're using an existing Octopus database, supply the master key it was created with.
MASTER_KEY=

# The API Key to set for the administrator. If this is set and no password is provided then a service account user will be created. If this is set and a password is also set then a standard user will be created.
ADMIN_API_KEY=

# Sets the task cap for this node. If not specified the default is 5.
TASK_CAP=20
```

## NGINX as a Load Balancer

NGINX can be used as a load balancer for Octopus Deploy configured for [High Availability](/docs/administration/high-availability).  To do so, add all the HA nodes to this section.

```nginx
upstream octopusdeploy {
   server servername:8080;               
   server servername02:8080;               
}
```

The full file will look like:

```nginx
http {
    upstream octopusdeploy {
        server servername:8080;
        server servername02:8080;               
    }

    server {
        listen       443 ssl;
        server_name  localhost;

        ssl_certificate /etc/nginx/STAR_octopusdemos_app.pem;
        ssl_certificate_key /etc/nginx/STAR_octopusdemos_app.key;
        
        location / {
            proxy_set_header Host $host;
            proxy_pass http://octopusdeploy;
        }        
    }
}
```

By default, NGINX uses round-robin.  The Octopus Deploy UI is stateless; round-robin should work without issues.  Another option is the least connections, where the server routes the request with the least amount of active connections.  See the [NGINX documentation](https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/#choosing-a-load-balancing-method) for more details on load balancing.
