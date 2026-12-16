---
layout: src/layouts/Default.astro
pubDate: 2023-01-01
modDate: 2026-12-16
title: Built-in worker security
description: The built-in worker is enabled by default in Octopus Server. It's convenient when you're getting started, but it comes with several security implications.
navOrder: 55
---

Octopus Server comes with a built-in worker that lets you run parts of your deployment process on the Octopus Server without installing a Tentacle or other deployment target. This is convenient when you're getting started with Octopus Deploy, but it comes with several security implications.

## Default configuration

By default, Octopus Server runs as the highly privileged **Local System** account on Windows. We typically recommend running Octopus Server as a different account, either a user account or a Managed Service Account (MSA), so you can grant specific privileges to that account.

When you use the Octopus Server Linux Container, the built-in worker runs inside the Octopus Server's own container.

When you first install Octopus Server, the built-in worker runs as the **same user account as the Octopus Server itself**. This means your deployment process can do the same things the Octopus Server can do.

## Secure configuration

If you're hosting Octopus Server on Linux, we recommend the [hardened Octopus Server Linux Container](/docs/installation/octopus-server-linux-container/hardened-image). The hardened container doesn't include the built-in worker functionality or any of the tooling that supports it.

If you can't use the hardened container, or you're hosting on Windows, we recommend [switching off the built-in worker](/docs/infrastructure/workers/built-in-worker#switching-off-the-built-in-worker) and delegating work to an external worker, perhaps on another server or in an entirely different network zone.

If you must use the built-in worker, we recommend [running it as a different user account](/docs/infrastructure/workers/built-in-worker#running-tasks-on-the-octopus-server-as-a-different-user).

Learn about [workers](/docs/infrastructure/workers) and the different options you have for securing them.
