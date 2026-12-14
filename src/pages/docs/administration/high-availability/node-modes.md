---
layout: src/layouts/Default.astro
pubDate: 2026-12-14
modDate: 2026-12-14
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
Node modes are part of [resilient deployments](/docs/administration/high-availability/resilient-deployments), which are currently in Public Preview. Node modes need Octopus Server 2027.1.2133 or later, and may change.
:::

This page explains what a node mode is, the modes an Octopus Server node can run in, and how each way of hosting Octopus Server sets the mode.

## Node mode

A node mode sets which workloads an Octopus Server node runs. Workloads are the background work a node does, such as deployments, runbook runs, and other [server tasks](/docs/tasks). Running some nodes in a mode that keeps workloads off them keeps those nodes responsive to people using the Octopus Web Portal and API, even when the rest of the cluster is busy.

There are two modes. A node in `All` mode runs every workload. This is the default, and what a single Octopus Server uses. A node in `UI` mode serves the Octopus Web Portal and API, and keeps workloads off itself. It runs no server tasks, such as deployments, runbook runs, or health checks, whatever [task cap](/docs/support/increase-the-octopus-server-task-cap) is set for it. The **Nodes** page still shows the task cap you set, and the node uses it if you restart it in `All` mode.

A node gets its mode when it starts, from the `--mode` option of the [`run` command](/docs/administration/octopus.server.exe-command-line/run). To change a node's mode, restart it with a different value.

Without [resilient deployments](/docs/administration/high-availability/resilient-deployments), a node in `UI` mode behaves like a node with a task cap of 0. With resilient deployments on, a task cap of 0 is no longer enough: the node doesn't start tasks, but it still does work to complete deployments and runbook runs that started on other nodes. `UI` mode keeps that work off the node too. A node in `All` mode with a task cap of 0 logs this warning when it starts:

```text
This node has a task cap of 0 but is running in All mode, so it still handles deployment and runbook messages. To keep executions off this node, run it with --mode=UI
```

Workloads only run on nodes in `All` mode. A cluster needs at least one node in `All` mode, with a task cap above 0, to run them.

## Node mode values

The `--mode` option accepts these values. They aren't case-sensitive.

| Mode | What the node runs |
| --- | --- |
| `All` | Every workload, including deployments, runbook runs, and other server tasks. This is the default. |
| `UI` | The Octopus Web Portal and API. No workloads. |

A [high availability](/docs/administration/high-availability) cluster might run two nodes in `UI` mode behind the load balancer that people use, and three nodes in `All` mode that run the workloads.

## Polling Tentacles and UI nodes

Don't point [Polling Tentacles](/docs/infrastructure/deployment-targets/tentacle/tentacle-communication#polling-tentacles) at a node in `UI` mode. The node runs no workloads, so it has no work to hand to them, and handling their connections adds load to a node you want to keep free for web requests.

If you want a node in `UI` mode to be your only public-facing node, with Polling Tentacles connecting through it, set up [multi-node support for Polling Tentacles](/docs/administration/high-availability/polling-tentacles-with-ha/multi-node-polling-tentacles). The nodes then share a pending request queue in Redis, so the `UI` node can pass Tentacles the work queued by nodes in `All` mode.

## Node mode settings by hosting option

How you set a node's mode depends on how you host Octopus Server.

| Hosting option | How to set the node mode |
| --- | --- |
| Windows service | Add `--mode=UI` to the end of the service's command line, for example with `sc.exe config`. Running `Octopus.Server.exe service --install` or `--reconfigure` replaces the command line, so add the option again afterward. |
| Docker container | Set the `MODE` environment variable to `All` or `UI`. See the [Octopus Server Linux container](/docs/installation/octopus-server-linux-container) and the [hardened image](/docs/installation/octopus-server-linux-container/hardened-image). |
| Kubernetes and the Octopus Helm chart | Not supported yet. |

## Related links

- [Resilient deployments](/docs/administration/high-availability/resilient-deployments)
- [Run command](/docs/administration/octopus.server.exe-command-line/run)
- [Increase the Octopus Server task cap](/docs/support/increase-the-octopus-server-task-cap)
- [How high availability works](/docs/administration/high-availability/how-high-availability-works)
- [Multi-node support for Polling Tentacles](/docs/administration/high-availability/polling-tentacles-with-ha/multi-node-polling-tentacles)
