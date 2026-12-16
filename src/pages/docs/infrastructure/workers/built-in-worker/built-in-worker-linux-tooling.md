---
layout: src/layouts/Default.astro
pubDate: 2026-12-16
modDate: 2026-12-16
title: Octopus Server Linux Container included tooling
description: The base operating system, scripting runtimes, and command-line tools included in the Octopus Server Linux Container, which the built-in worker can use.
---

This page lists the base operating system and tooling included in the [Octopus Server Linux Container](/docs/installation/octopus-server-linux-container), grouped by Octopus Server version. The [built-in worker](/docs/infrastructure/workers/built-in-worker) runs inside the container, so this is the tooling available to steps that run on it.

The base operating system and tooling may change with major releases of Octopus Server. This page doesn't list patch versions of dependencies (for example, .NET 10.0.14 versus 10.0.15), because they change regularly within a major release.

:::div{.success}
Octopus Server doesn't use these tools itself. They exist only as part of the base platform or to support the built-in worker. If a vulnerability is reported in one of them, it doesn't mean Octopus Server is affected.
:::

## Octopus Server 2027.0

The container is based on **Debian 12 (bookworm)**.

### Scripting runtimes

| Tool | Version | Path | Notes |
| --- | --- | --- | --- |
| Bash | 5.2 | `/usr/bin/bash` | |
| PowerShell | 7.6 | `/usr/bin/pwsh` | |
| Python 3 | 3.11 | `/usr/bin/python3` | `python3.11-dev` headers are installed. There is no unversioned `python` command. |
| pip | 23 | `/usr/bin/pip`, `/usr/bin/pip3` | Debian system pip. Bookworm marks Python as externally managed (PEP 668), so `pip install` needs `--break-system-packages` or a venv. |
| Perl | 5.36 | `/usr/bin/perl` | |
| .NET SDK | 10.0 | `/usr/bin/dotnet` | Runtimes: Microsoft.NETCore.App and Microsoft.AspNetCore.App |

### Command-line tools

| Tool | Version | Notes |
| --- | --- | --- |
| curl | 7.88 | OpenSSL 3.0, with HTTP/2, SFTP/SCP, and LDAP support |
| wget | 1.21 | |
| git | 2.39 | |
| OpenSSH client (`ssh`, `scp`) | 9.2p1 | |
| OpenSSL | 3.0 | |
| GnuPG (`gpg`) | 2.2 | |
| tar | 1.34 (GNU) | |
| gzip / pigz | 1.12 / 2.6 | |
| bzip2 | 1.0 | |
| xz | 5.4 | |
| sed, awk, grep, find, less | Debian 12 defaults | |
| apt / apt-get / dpkg | Debian 12 | Scripts run as root, so they can install more packages at runtime |
| lsb-release | 12.0 | |

### Containers (Docker-in-Docker)

| Tool | Version |
| --- | --- |
| Docker CLI (`docker`) | 29.10 |
| Docker daemon (`dockerd`) | 29.10 |
| containerd | 2.4 |
| Docker Buildx plugin | 0.39 |
| Docker Compose plugin | 5.8 |
| Docker Model plugin | 1.2 |
| docker-ce-rootless-extras | 29.10 |

At startup, `install.sh` runs `dockerd` through `/usr/local/bin/dockerd-entrypoint.sh` unless `DISABLE_DIND=Y` is set. For the daemon to start, you must run the container with `--privileged`.

### Other notable libraries and packages

- `ca-certificates` 20250419~deb12u2
- `libicu72`, used by .NET globalization
- Kerberos (`libkrb5-3`, `libgssapi-krb5-2` 1.20.1) and `gss-ntlmssp` 1.2.0, for NTLM and Kerberos authentication from PowerShell and .NET
- `tzdata` 2026f
