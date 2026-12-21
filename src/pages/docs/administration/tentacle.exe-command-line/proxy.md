---
layout: src/layouts/Default.astro
pubDate: 2023-01-01
modDate: 2026-12-21
title: Proxy
description: Using the Tentacle.exe command line executable to configure the web request proxy used by a Tentacle.
---

Sets the **web request proxy** for a Tentacle. Tentacle uses this proxy for outbound web requests, such as downloading packages or running scripts that call the internet.

This command doesn't change how Octopus Server and Tentacle talk to each other. For that, see [Proxy support](/docs/infrastructure/deployment-targets/proxy-support#which-proxy-should-i-configure).

**Proxy options**

```text
Usage: tentacle proxy [<options>]

Where [<options>] is any of:

      --instance=VALUE       Name of the instance to use
      --config=VALUE         Configuration file to use
      --proxyEnable=VALUE    Whether to use a proxy
      --proxyUsername=VALUE  Username to use when authenticating with the
                               proxy
      --proxyPassword=VALUE  Password to use when authenticating with the
                               proxy
      --proxyHost=VALUE      The proxy host to use. Leave empty to use the
                               default Internet Explorer proxy
      --proxyPort=VALUE      The proxy port to use in conjunction with the
                               Host set with proxyHost

Or one of the common options:

      --help                 Show detailed help for this command
```

## Basic examples

Use a specific proxy server (Windows and Linux):

```text
tentacle proxy --proxyEnable="true" --proxyHost="proxy.example.com" --proxyPort="3128"
```

Use the Windows system proxy (Windows only):

```text
tentacle proxy --proxyEnable="true" --proxyHost=""
```

:::div{.warning}
On Linux, an empty `--proxyHost` turns off the proxy. Always enter a host.
:::

Turn off the proxy for the instance `MyNewInstance`:

```text
tentacle proxy --proxyEnable="false" --instance="MyNewInstance"
```

Restart the Tentacle service after you change the proxy.

On Linux, run the command as `sudo /opt/octopus/tentacle/Tentacle proxy`. See [Set up a proxy on a Linux Tentacle](/docs/infrastructure/deployment-targets/tentacle/linux#configure-a-proxy).
