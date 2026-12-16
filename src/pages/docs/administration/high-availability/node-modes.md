---
layout: src/layouts/Default.astro
pubDate: 2026-12-14
modDate: 2026-12-16
title: Octopus Server node modes
sidebarLabel: Node modes
navOrder: 75
description: Node modes set which workloads an Octopus Server node runs. Use UI mode to keep workloads, such as deployments and runbook runs, off a node so it stays responsive to web requests.
subject: node modes, Octopus Server nodes, high availability, resilient deployments, task cap, UI node
type: concept
audience: [admin, infra-eng]
image:
imageAlt:
---

:::div{.hint}
Node modes are in Public Preview. Node modes need Octopus Server 2027.1.2133 or later, and may change.
:::

This page explains what a node mode is, the modes an Octopus Server node can run in, and how each way of hosting Octopus Server sets the mode.

## Node mode

A node mode sets which workloads an Octopus Server node runs. The modes are:

- `All`: Runs every workload. This is the default.
- `UI`: Keeps the node responsive for the Octopus Web Portal, API, and MCP server. The node runs no [server tasks](/docs/tasks), such as deployments and runbook runs, and none of the background work to complete [resilient deployments](/docs/administration/high-availability/resilient-deployments).

A [task cap](/docs/support/increase-the-octopus-server-task-cap) of 0 isn't enough to keep this work off a node when resilient deployments are on. The node won't start tasks, but it still does work to complete them. Use `UI` mode instead.

A cluster needs at least one node in `All` mode, with a task cap above 0, to run workloads.

## Setting the node mode when a node starts

A node gets its mode when it starts, from the `--mode` option of the [`run` command](/docs/administration/octopus.server.exe-command-line/run). Valid values are `All` and `UI`, and aren't case-sensitive. To change a node's mode, restart it with a different value.

## Setting the node mode for a Windows service

Add `--mode=UI` to the end of the service's command line, for example with `sc.exe config`. Running `Octopus.Server.exe service --install` or `--reconfigure` replaces the command line, so add the option again afterward.

## Setting the node mode for a Docker container

Set the `MODE` environment variable to `All` or `UI`. See the [Octopus Server Linux container](/docs/installation/octopus-server-linux-container) and the [hardened image](/docs/installation/octopus-server-linux-container/hardened-image).

The Octopus Helm chart doesn't support node modes yet.

## Polling Tentacles and UI nodes

Polling Tentacles can connect to nodes in `UI` mode if [multi-node support for Polling Tentacles](/docs/administration/high-availability/polling-tentacles-with-ha/multi-node-polling-tentacles) is configured.

## Related links

- [Resilient deployments](/docs/administration/high-availability/resilient-deployments)
- [Run command](/docs/administration/octopus.server.exe-command-line/run)
- [Increase the Octopus Server task cap](/docs/support/increase-the-octopus-server-task-cap)
- [How high availability works](/docs/administration/high-availability/how-high-availability-works)
- [Multi-node support for Polling Tentacles](/docs/administration/high-availability/polling-tentacles-with-ha/multi-node-polling-tentacles)
