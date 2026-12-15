---
layout: src/layouts/Default.astro
pubDate: 2023-01-01
modDate: 2026-12-16
title: Built-in Worker security
description: The built-in worker is enabled by default in your Octopus Server. This is very convenient when getting started with Octopus, but comes with several security implications.
navOrder: 55
---

Octopus Server comes with a built-in worker which enables you to conveniently run parts of your deployment process on the Octopus Server without the need to install a Tentacle or other deployment target. This is very convenient when you are getting started with Octopus Deploy, but it does come with several security implications.

## Default configuration

By default, Octopus Server runs as the highly privileged **Local System** account on Windows. We typically recommend running Octopus Server as a different account, either a User or Managed Service Account (MSA), so you can grant specific privileges to that account.

When using the Octopus Server Linux Container, the built-in worker runs inside the Server's own container.

When you first install Octopus Server the built-in worker is configured to run using the **same user account as the Octopus Server itself**. This means your deployment process can do the same things the Octopus Server can do.

## Secure configuration

If you are hosting Octopus Server on Linux, we recommend the [Hardened Octopus Serer Linux Container](../../installation/octopus-server-linux-container/hardened-image.md). The hardened container does not include the built-in worker functionality, nor any of the tooling that supports it.

If you cannot use the hardened container, or are hosting on Windows, we recommend disabling the built-in worker and delegating work to an external worker perhaps on another server or in an entirely different network zone.

If you must use the built-in worker, we recommend running it in a different user account.

Learn about [workers](/docs/infrastructure/workers) and the different options you have for securing them.
