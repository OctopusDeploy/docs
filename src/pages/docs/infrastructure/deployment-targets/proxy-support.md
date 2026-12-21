---
layout: src/layouts/Default.astro
pubDate: 2023-01-01
modDate: 2026-12-21
title: Proxy support
description: Octopus supports proxy servers to ensure Octopus Server and Tentacle can operate correctly.
navOrder: 120
---

Octopus supports 2 kinds of proxy. They're separate settings, so you can use one, both, or neither.

- **Communications proxy:** Octopus Server and Tentacle use this proxy to talk to each other.
- **Web request proxy:** Octopus Server or Tentacle uses this proxy to reach other servers. Examples include downloading packages, pulling container images, or running a script that calls a web API.

You set each proxy in a different place, depending on your Tentacle type and operating system. Use the [table below](#which-proxy-should-i-configure) to find the right steps.

:::div{.hint}
**HTTP proxies only**
Octopus supports HTTP proxies, including those secured with SSL. It doesn't support SOCKS proxies. See [choosing a proxy server](#choosing-a-proxy-server) for details.
:::

:::figure
![Tentacles communicating with the Octopus Server through a proxy](/docs/img/infrastructure/deployment-targets/images/proxy-support.png)
:::

## Which proxy should I configure? {#which-proxy-should-i-configure}

| What needs to go through a proxy | Where to configure it |
| --- | --- |
| Octopus Server connecting to a **Listening Tentacle** or **SSH target** | Octopus Server: **Infrastructure ➜ Machine Proxies**. Then select the proxy in the target's **Communication** settings. Nothing to set on the Tentacle. See [Listening Tentacles](#listening-tentacles). |
| A **Polling Tentacle** connecting to Octopus Server | On the Tentacle. Windows: Tentacle Manager. Linux: `Tentacle polling-proxy`. See [Polling Tentacles](#polling-tentacles) and [Linux Tentacles](#linux-tentacles). |
| Web requests made by **Octopus Server** | Octopus Manager, on the Octopus Server. See [Configuring a web request proxy](#configure-web-request-proxy). |
| Web requests made by a **Tentacle** | On the Tentacle. Windows: Tentacle Manager. Linux: `Tentacle proxy`. See [Configuring a web request proxy](#configure-web-request-proxy) and [Linux Tentacles](#linux-tentacles). |

## Configuring a Tentacle communications proxy

Use a communications proxy when all traffic into a secure network zone must pass through one point. This is similar to using a remote desktop gateway (RD Gateway) to control remote access to your application servers.

The steps are different for Listening and Polling Tentacles.

### Listening Tentacles {#listening-tentacles}

With a Listening Tentacle, Octopus Server starts the connection. So you set up the proxy on Octopus Server, not on the Tentacle. This works for Windows and Linux Tentacles.

**Step 1: Add the proxy to Octopus**

1. Go to **Infrastructure ➜ Machine Proxies**.
2. Select **Add Proxy**.
3. Enter a **Proxy name**, for example `DMZ Proxy`.
4. Enter the **Proxy host**. Use a host name or IP address only, for example `proxy.example.com` or `10.0.0.1`.
5. Enter the **Proxy port**.
6. If the proxy needs a sign-in, enter the **Proxy login** and **Proxy password**. If it doesn't, leave them blank.
7. Select **Save**.

You can add more than one proxy if your network has several zones.

:::figure
![Creating a proxy under Infrastructure ➜ Machine Proxies](/docs/img/infrastructure/deployment-targets/images/proxy-create.png)
:::

**Step 2: Tell the Tentacle to use the proxy**

1. Go to **Infrastructure ➜ Deployment Targets** and select the target.
2. In **Settings**, under **Communication**, expand **Proxy**.
3. Choose **Connect to this Tentacle through a proxy server**, then select your proxy.
4. Select **Save**.

To check that it works, run a health check on the target from its **Connectivity** page.

:::figure
![A proxy selected in the communication settings of a deployment target](/docs/img/infrastructure/deployment-targets/images/machine-proxy.png)
:::

### SSH targets

SSH targets work the same way as Listening Tentacles. Create the proxy in **Infrastructure ➜ Machine Proxies**, then select it in the SSH target's settings.

### Polling Tentacles {#polling-tentacles}

With a Polling Tentacle, the Tentacle starts the connection. So you set up the proxy on the Tentacle.

On Windows, use the Tentacle Manager. When you install a Polling Tentacle, the setup wizard asks whether to use a polling proxy. The Tentacle uses this proxy for all communication with Octopus Server. The wizard also uses it to check your credentials during installation.

On Linux, see [Linux Tentacles](#linux-tentacles).

:::figure
![Polling Tentacle proxy settings](/docs/img/infrastructure/deployment-targets/images/polling-tentacle-proxy-settings.png)
:::

:::div{.hint}
If you choose **Use the proxy server configured in Internet Explorer**, the installer checks the proxy of the user running the installer. The Tentacle service uses the proxy of the account the service runs as. These can be different. To avoid surprises, enter the proxy details yourself.
:::

### Linux Tentacles {#linux-tentacles}

Linux Tentacle doesn't have the Tentacle Manager. Set up a proxy in one of these ways:

- **When you install the Tentacle:** `configure-tentacle.sh` asks whether to use a proxy. See [Set up a proxy on a Linux Tentacle](/docs/infrastructure/deployment-targets/tentacle/linux#configure-a-proxy).
- **After you install the Tentacle:** Use the [`polling-proxy`](/docs/administration/tentacle.exe-command-line/polling-proxy) command for a Polling Tentacle's communications proxy. Use the [`proxy`](/docs/administration/tentacle.exe-command-line/proxy) command for the web request proxy.

:::div{.warning}
**Always enter a proxy host on Linux**
Linux has no system proxy setting that Tentacle can read. If you turn on a proxy but leave the host empty, Tentacle won't use a proxy. It also won't show an error.
:::

## Configuring a web request proxy {#configure-web-request-proxy}

Octopus Server and Tentacle can use a separate proxy for other web requests, such as a PowerShell script that runs during a deployment. This proxy is independent of the communications proxy.

To set the web request proxy on a Windows Tentacle, open the Tentacle Manager and select **Change proxy server settings...**.

:::figure
![Octopus Manager](/docs/img/infrastructure/deployment-targets/images/octopus-manager.png)
:::

This opens the proxy settings wizard. On a Polling Tentacle, you can also change the communications proxy on the **Polling Proxy** page of the wizard. Listening Tentacles don't show this page.

:::figure
![Web request proxy settings](/docs/img/infrastructure/deployment-targets/images/web-request-proxy-settings.png)
:::

To set the web request proxy on Octopus Server, follow the same steps in the Octopus Manager. Then restart Octopus Server to apply your changes.

On a Tentacle, restart the Tentacle service after you change either proxy.

To set the web request proxy on a Linux Tentacle, see [Linux Tentacles](#linux-tentacles).

## Choosing a proxy server {#choosing-a-proxy-server}

**Any** HTTP proxy should work as long as it supports HTTPS/SSL. Choose the HTTP proxy server that best suits your security needs. We test every release of Octopus Deploy against a [squid proxy](http://www.squid-cache.org/). Octopus also works with [CCProxy](http://www.youngzsoft.net/ccproxy/) and [WinGate Proxy Server](http://www.wingate.com/products/wingate/index.php), among others.

:::div{.hint}
Don't turn on SSL offloading for Tentacle communication. Tentacle uses client certificate authentication, which needs an unbroken TLS tunnel.
:::

## Proxies for common tasks

### Working with Azure

Azure steps run on Octopus Server. Set the web request proxy in the Octopus Manager.

### Working with external NuGet feeds {#external-nuget-feed}

Octopus Server queries your external NuGet feed when you create a release. It also downloads packages from the feed when your package step uses **Octopus Server will download the package, then securely upload it to the Tentacles**. For both, set the web request proxy in the Octopus Manager.

If your package step uses **Each Tentacle will download the package directly from the remote server**, set the web request proxy on each Tentacle that needs it.

### Working with Docker registry

Octopus Server queries your external Docker registry when you create a release. Set the web request proxy in the Octopus Manager.

Docker steps reach your external Docker registry during a deployment. Set the web request proxy on each Tentacle that needs it.

### Making web requests from custom scripts

Set the web request proxy wherever your script runs: on Octopus Server or on the Tentacle.

#### PowerShell Core scripts

PowerShell Core versions before `7.0.0` may ignore the configured proxy when a script uses `System.Net.Http.HttpClient`. In that case, set the proxy on each `HttpClient` yourself.

Use the `$OctopusProxy` variable to do this. It holds a `System.Net.WebProxy` that's already set up with your proxy.

This example creates an `HttpClient` that uses `$OctopusProxy`:

```powershell
$handler = [System.Net.Http.SocketsHttpHandler]::new()
$handler.Proxy = $OctopusProxy
$httpClient = [System.Net.Http.HttpClient]::new($handler)
```
