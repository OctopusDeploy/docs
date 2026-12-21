---
layout: src/layouts/Default.astro
pubDate: 2023-01-01
modDate: 2026-12-21
title: Polling proxy
description: Using the Tentacle.exe command line executable to configure the HTTP proxy used by polling Tentacles to reach the Octopus Server.
---

Sets the **communications proxy** for a Polling Tentacle. The Tentacle uses this proxy to register with Octopus Server and to poll it for work.

Listening Tentacles don't use this setting. For a Listening Tentacle, set up the proxy on Octopus Server instead. See [Listening Tentacles](/docs/infrastructure/deployment-targets/proxy-support#listening-tentacles).

**Polling proxy options**

```text
Usage: tentacle polling-proxy [<options>]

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
tentacle polling-proxy --proxyEnable="true" --proxyHost="proxy.example.com" --proxyPort="3128"
```

Use the Windows system proxy (Windows only):

```text
tentacle polling-proxy --proxyEnable="true" --proxyHost=""
```

:::div{.warning}
On Linux, an empty `--proxyHost` turns off the proxy. Always enter a host.
:::

Turn off the proxy for the instance `MyNewInstance`:

```text
tentacle polling-proxy --proxyEnable="false" --instance="MyNewInstance"
```

Restart the Tentacle service after you change the proxy.

If you script the install, run `polling-proxy` before `register-with` or `register-worker`. Registration uses this proxy too.

On Linux, run the command as `sudo /opt/octopus/tentacle/Tentacle polling-proxy`. See [Set up a proxy on a Linux Tentacle](/docs/infrastructure/deployment-targets/tentacle/linux#configure-a-proxy).
