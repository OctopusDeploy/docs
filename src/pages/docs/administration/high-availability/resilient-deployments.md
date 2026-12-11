---
layout: src/layouts/Default.astro
pubDate: 2026-12-09
modDate: 2026-12-11
title: Resilient deployments (Public Preview)
sidebarLabel: Resilient deployments
navOrder: 70
description: Resilient deployments let deployments and runbook runs keep going when the Octopus Server node running them stops.
subject: high availability, resilient deployments, Octopus Server nodes, cluster shared directory, feature toggle
type: concept
audience: [admin, infra-eng]
image:
imageAlt:
---

## What resilient deployments are

Resilient deployments let a deployment or runbook run keep going when the Octopus Server node running it stops. Another node picks up the work where it left off. You can restart, upgrade or scale nodes without cancelling the deployments that are in progress.

Without resilient deployments, a deployment or runbook run belongs to the node that started it. If that node stops, the task is cancelled. You then rerun it yourself, or with the [rerun after node shutdown script](/docs/api/examples/bulk-operations/rerun-deployments-and-runbooks-after-node-shutdown).

Resilient deployments cover these server tasks:

- Deployments, including tenanted deployments and the task that creates them
- Runbook runs
- Deleting a space

Other server tasks, and some kinds of steps, still depend on the node that started them. See [What changes when it's on](#what-changes-when-its-on) and [Known limitations](#known-limitations).

## Before you start

You need Octopus Server 2027.1.2133 or later.

### Cluster shared directory

If you run more than one Octopus Server node, every node must have the [cluster shared directory](/docs/installation/file-storage/cluster-shared-directory) set to the same shared storage.

### External workers

Resilient deployments don't support the built-in worker. If any steps run on it, add at least one healthy worker to the default worker pool before you turn resilient deployments on. See [Steps on the built-in worker](#steps-on-the-built-in-worker).

### Database capacity

Resilient deployments put more load on your Octopus database. Make sure it has spare CPU and IO before you turn them on. See [Database load](#database-load).

## Turn on resilient deployments

All nodes in a cluster must run in the same mode, either all resilient or all non resilient.

1. Optional: to avoid cancelling deployments, [drain every node](/docs/administration/high-availability/how-high-availability-works#restarting-the-server-during-an-active-deployment) to prevent new tasks from starting and wait for running tasks to finish.
1. Stop every Octopus Server node.
1. On every node, set the environment variable `OCTOPUS__FeatureToggles__RunExecutionsResilientlyFeatureToggle` to `true`.
1. Start every node.

Deployments and runbook runs that are in progress when you switch are cancelled. Rerun them after the nodes start.

### Check that it's on

Tasks log will log at verbose the following line when running resiliently:

```text
Starting process execution (resilient) 08df54ea-0e94-5702-98cc-f220ddc9a870
```

If `(resilient)` is missing, the node that ran the task isn't running resilient deployments.

## What changes when it's on

Deployments, runbook runs and space deletion survive a node stopping. Every other server task stays on the node that started it. If that node stops, the task is cancelled. Most of these tasks run again on their next schedule, or you can start them again.

These tasks behave the same way they do without resilient deployments.

| Server task |
| --- |
| Health check |
| Tentacle upgrade |
| Update calamari |
| Script console script |
| Test account |
| Apply retention policies |
| Apply automatic deprovisioning rules |
| Sync built-in package repository |
| Update Step Template Usages |
| Argo CD Gateway Health Check |
| Delete Kubernetes resources |
| Process subscriptions |
| Process Git triggers |
| Process recurring scheduled triggers |
| Process feature flag phase triggers |
| Check Pending Pull Request Completion Interruptions |
| Migrate Git Runbooks |
| Export Projects, Import Projects |
| Migration - partial export, Migration - import |
| Process external feed triggers |
| Send test email |
| Test platform hub account |
| System integrity check |
| Sync community action templates |
| Sync external security groups |
| Send Telemetry |
| Send Support Requests |
| Clean orphaned tasks |
| Let's encrypt. If it had already started, it starts again after the node restarts, but only on the same node. |

## Database load

Octopus Server nodes pass deployment work to each other as messages. Without resilient deployments, each node keeps these messages in memory. With resilient deployments, they're stored in the Octopus database, so any node can pick them up. This increases database load, most of all when many deployments run at once.

### When the database is overloaded

If the database can't keep up, Octopus slows down:

- The Octopus Web Portal and API respond slowly, and some requests time out.
- Deployments, runbook runs and other server tasks take longer.
- The server log shows slow database operations, such as `Reader took 8123ms in transaction '...'`, and SQL timeout errors.

Deployments slow down rather than fail. Messages wait in the database until a node can process them, and Octopus retries a message that fails. If the database stays overloaded long enough that a message fails all its retries, Octopus moves it to the error queue. The deployment or runbook run it belongs to might then fail or stop making progress. See [Signals to monitor](#signals-to-monitor).

When the load drops, Octopus catches up without you doing anything.

### Reduce database load

Try these in order:

1. **Give the database more resources.** Database CPU and IO are usually the limit. This doesn't slow down your deployments.
1. **Process fewer messages at once.** By default, each node processes up to 2 messages per CPU core at a time, so database load grows with the total number of cores in your cluster. To lower it, set one of these environment variables on every node and restart the node:
   - `OCTOPUS__NServiceBus__ExecutionsEndpoint__MessageProcessingConcurrency`: a fixed number of messages per node, such as `4`.
   - `OCTOPUS__NServiceBus__ExecutionsEndpoint__MessageProcessingConcurrencyCoreCountMultiplier`: messages per CPU core, such as `1`. The default is `2`.

   Each node writes the value it uses to the server log when it starts. Lower values make deployments slower, but leave more database capacity for the Octopus Web Portal, API and other server tasks, so they keep working.
1. **Run fewer tasks at once.** Lower the [task cap](/docs/support/increase-the-octopus-server-task-cap) on your nodes.

For general advice on database performance, such as SQL Server maintenance and retention policies, see [Performance](/docs/administration/managing-infrastructure/performance).

## Known limitations

### Scripts on SSH targets and SSH workers

Octopus keeps an SSH connection open for the whole time a script runs, and that connection belongs to one node. If the node stops, Octopus marks the step as failed. The script on the target might keep running, depending on how the node stopped and how the SSH daemon is configured. If it does, Octopus doesn't get its logs or result.

If a step must not run twice, check the target before you retry a step that failed this way.

### Steps on the built-in worker

Resilient deployments don't run steps on the [built-in worker](/docs/infrastructure/workers/built-in-worker). A step that would use it fails with this error:

```text
No worker is available in the configured default worker pool, and the v2 execution pipeline does not yet support routing to the built-in worker. Configure the default worker pool to contain at least one healthy enabled worker, or specify a worker pool explicitly on the step.
```

Before you turn on resilient deployments, add at least one healthy worker to the default worker pool, or set a worker pool on each step that runs on the built-in worker.

## Turn it off

1. Optional: to avoid cancelling deployments, [drain every node](/docs/administration/high-availability/how-high-availability-works#restarting-the-server-during-an-active-deployment) to prevent new tasks from starting and wait for running tasks to finish.
1. Stop every Octopus Server node.
1. On every node, set `OCTOPUS__FeatureToggles__RunExecutionsResilientlyFeatureToggle` to `false`, or remove it.
1. Start every node.

Deployments and runbook runs that are in progress are cancelled. Octopus then removes the data it kept for resilient deployments. This runs in the background after the node starts. When it's finished, the server log shows:

```text
All leftover resilient execution state has been removed. It is safe to switch back to running executions resiliently
```

Wait for this message before you turn resilient deployments on again. If the server log shows this warning instead, restart the node and wait for the message again:

```text
Leftover resilient execution state could not be removed from <tables>. Do not switch back to running executions resiliently until a startup logs that all of it has been removed
```

## Troubleshooting and support

### Server traces

Turn on [server traces](/docs/support/opentelemetry-trace-files) before you need them. Octopus Support uses them to diagnose problems with resilient deployments. Go to **Configuration ➜ Diagnostics ➜ Server Traces**.

### Deployments that stop making progress

A resilient deployment that runs into a problem can look like it has stopped, instead of failing straight away. Octopus checks long-running work, such as scripts and package installations, every 5 minutes. After 3 failed checks, which is about 15 minutes, it fails the step with an error such as:

```text
Package installation has stopped responding.
```

You can cancel a deployment or runbook run at any time.

### Deployments stay in Executing with nothing in the task log

If a deployment stays in **Executing**, its task log has no new lines, and the Octopus Server log has errors like this, your nodes aren't sharing the same cluster shared directory:

```text
Could not find the DataBus file '2026-12-09T05Z/c65cc370-85a0-4120-89ad-10c4e10a3f97' at '<cluster shared directory>/DataBus/2026-12-09T05Z/c65cc370-85a0-4120-89ad-10c4e10a3f97'. This file was written by a node in the cluster. This is usually caused by a misconfigured cluster shared directory (or executions cluster shared directory): ensure every node in the HA cluster has it set to the same shared storage that all nodes can read and write. Otherwise, something else may have removed the file, such as a cleanup process clearing the directory.
```

One node wrote data that another node needed, and the second node couldn't find it. Each failure is followed by a "moved to the error queue" event (see [Signals to monitor](#signals-to-monitor)).

To fix it:

1. Check that every node's cluster shared directory, and executions cluster shared directory if you set one, points at the same shared storage, and that every node can read and write it.
1. Cancel the deployments that are stuck, then deploy again.

Octopus doesn't check at startup that nodes share the directory. A node with no cluster shared directory uses its own home directory without warning.

[VERIFY: whether hung-task detection eventually fails these deployments, and what it writes to the task log — needs: engineering]

### Signals to monitor

Octopus Server writes structured log events. Each event below has a `MessageKey` property you can filter on in your log platform, as well as its message text and level. The filters and thresholds are the ones we use to monitor Octopus Cloud.

#### A message moved to the error queue

Octopus retried an internal message and then gave up on it. The deployment or runbook run it belongs to might fail or stop making progress.

- **Level:** Error
- **Filter:** `MessageKey = 'MessageDeadLettered'`
- **Alert:** more than 10 in 30 minutes. One on its own is worth looking at.
- **Example:**

  ```text
  Message ExecutionServerTaskStartedEvent on endpoint ModelingForExecutionsEndpoint failed and was moved to the error queue 'ModelingForExecutionsEndpoint_Error'. Message id 3a73c11f-b6b4-412b-a261-b51a005f6eb6.
  ```

The event also carries `ServerTaskId`, `SpaceId` and the retry count, so you can find the affected task.

#### A long-running operation failed

A script, package installation or other long-running step stopped responding and Octopus won't retry it. The step fails.

- **Level:** Error
- **Filter:** `MessageKey = 'LongRunningOperationFailedAndWontBeRetried'`
- **Alert:** any occurrence
- **Example:**

  ```text
  Long running operation RunPackageRetentionOnMachineSideEffectV2 has failed after 3 attempt(s) and won't be retried (RetryAttemptsExhausted).
  ```

The reason at the end is one of `RetryAttemptsExhausted`, `OperationCannotBeRetried` or `DeadLettered`.

#### Messages stop being processed

Octopus logs an event for every internal message it handles. If these stop while deployments are running, the node might have stopped processing work. Octopus doesn't log anything else when this happens.

- **Level:** Information
- **Filter:** message text starts with `Message` and contains `handled in`, grouped by the `octopus.service_bus_endpoint_name` property
- **Alert:** no events for an endpoint for 15 minutes while tasks are running. Time in the queue staying above 60 seconds also means the node is falling behind.
- **Example:**

  ```text
  Message StartScriptSideEffectV2 handled in 182ms after 41ms in queue. 0ms waiting for lock, with handler times ...
  ```

[VERIFY: the "handled" events reach the self-hosted server log at the default log level — needs: check `OctopusServer.txt` on a default install]

[VERIFY: the 15-minute and 60-second thresholds are a starting point, not values we alert on in Octopus Cloud — needs: Luke]

[PLACEHOLDER: common problems, what to collect for support, and how to contact us or send feedback — needs: Luke / support]

## Learn more

- [How high availability works](/docs/administration/high-availability/how-high-availability-works)
- [Rerun deployments and runbooks after node shutdown](/docs/api/examples/bulk-operations/rerun-deployments-and-runbooks-after-node-shutdown)
- [Built-in worker](/docs/infrastructure/workers/built-in-worker)
- [Worker pools](/docs/infrastructure/workers/worker-pools)
- [Path command](/docs/administration/octopus.server.exe-command-line/path)
