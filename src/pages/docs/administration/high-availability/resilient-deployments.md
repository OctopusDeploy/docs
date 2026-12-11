---
layout: src/layouts/Default.astro
pubDate: 2026-12-09
modDate: 2026-12-11
title: Resilient deployments (Public Preview)
sidebarLabel: Resilient deployments
navOrder: 70
description: Resilient deployments let deployments and runbook runs survive a node restart, continuing on another Octopus Server node or resuming when a single node starts again.
subject: high availability, resilient deployments, Octopus Server nodes, cluster shared directory, feature toggle
type: concept
audience: [admin, infra-eng]
image:
imageAlt:
---

## What resilient deployments are

Resilient deployments allow deployments or runbook runs to survive a node restart. If a node restarts, the task continues on another Octopus Server node in the cluster or, for a single node, resumes when the Octopus Server starts again. You can restart, upgrade or scale nodes without cancelling the deployments that are in progress. Additionally, resilient deployments make it easier to balance work, since work will be shared by all nodes in the cluster without the need to start or stop tasks.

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

### Recommended trace collection

[OpenTelemetry](https://opentelemetry.io/) traces record what Octopus Server does internally. They're the main way Octopus Support diagnoses problems with resilient deployments, so we recommend collecting them before you turn resilient deployments on. Use either:

- The built-in [server traces](/docs/support/opentelemetry-trace-files), which Octopus Server saves to disk. Go to **Configuration ➜ Diagnostics ➜ Server Traces**.
- Your own OpenTelemetry collector. Set the standard `OTEL_EXPORTER_OTLP_ENDPOINT` environment variable on the Octopus Server process, for example `http://collector:4318`, and `OTEL_EXPORTER_OTLP_HEADERS` if your collector needs authentication. Octopus Server exports over OTLP/HTTP only, not gRPC.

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

Each node writes this line to the Octopus Server log when it starts with resilient deployments on. Search for it in the server log, or wherever you send your logs:

```text
Resilient executions enabled, Deployments and Runbook Runs will run resiliently.
```

If a node doesn't log it, that node isn't running resilient deployments.

After a deployment or runbook run starts, its task log also shows this line at the verbose level:

```text
Starting process execution (resilient) 08df54ea-0e94-5702-98cc-f220ddc9a870
```

If `(resilient)` is missing, the node that ran the task isn't running resilient deployments.

## What changes when it's on

Deployments, runbook runs and space deletion survive a node stopping. Every other server task stays on the node that started it. If that node stops, the task is cancelled. Most of these tasks run again on their next schedule, or you can start them again.

These tasks behave the same way they do without resilient deployments.

<details>
<summary>Server tasks that stay on the node that started them</summary>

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

</details>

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

Deployments and runbook runs that are in progress are cancelled.

### Allow data to be cleared before turning Resilient Deployments on again

Before you turn resilient deployments on again, wait for this message in the Octopus Server log. Until then, parts of an old deployment or runbook run could resume.

```text
All leftover resilient execution state has been removed. It is safe to switch back to running executions resiliently
```

If you don't see it, see [Leftover resilient execution state could not be removed](#leftover-resilient-execution-state-could-not-be-removed).

## Troubleshooting and support

### Deployments and runbook runs stay in Executing but make no progress

A deployment or runbook run that runs into a problem can look like it has stopped, instead of failing straight away. If it looks stuck, check the Octopus Server log for errors such as:

- A message moved to the error queue: the message contains `was moved to the error queue`. See [Signals to monitor](#signals-to-monitor).
- [Could not find the DataBus file](#could-not-find-the-databus-file).

You can cancel a stuck deployment or runbook run. Cancellation finishes once any running scripts stop, so it can take a while. If cancellation itself stops responding, you can abandon the task, but scripts may still be running.

If a deployment or runbook run makes no progress for 24 hours, Octopus fails it. See [A deployment or runbook run stopped responding](#a-deployment-or-runbook-run-stopped-responding).

### Could not find the DataBus file

If the Octopus Server log has errors like this, your nodes aren't sharing the same cluster shared directory:

```text
Could not find the DataBus file '2026-12-09T05Z/c65cc370-85a0-4120-89ad-10c4e10a3f97' at '<cluster shared directory>/DataBus/2026-12-09T05Z/c65cc370-85a0-4120-89ad-10c4e10a3f97'. This file was written by a node in the cluster. This is usually caused by a misconfigured cluster shared directory (or executions cluster shared directory): ensure every node in the HA cluster has it set to the same shared storage that all nodes can read and write. Otherwise, something else may have removed the file, such as a cleanup process clearing the directory.
```

One node wrote data that another node needed, and the second node couldn't find it. Each failure is followed by a "moved to the error queue" event (see [Signals to monitor](#signals-to-monitor)).

To fix it:

1. Check that every node's cluster shared directory, and executions cluster shared directory if you set one, points at the same shared storage, and that every node can read and write it.
1. Cancel the deployments that are stuck, then deploy again.

Octopus doesn't check at startup that nodes share the directory. A node with no cluster shared directory uses its own home directory without warning.

### Leftover resilient execution state could not be removed

After you [turn resilient deployments off](#turn-it-off), the Octopus Server log can show this warning instead of the all-clear message:

```text
Leftover resilient execution state could not be removed from <tables>. Do not switch back to running executions resiliently until a startup logs that all of it has been removed
```

Restart the node and wait for the all-clear message before you turn resilient deployments on again.

### Signals to monitor

Octopus Server writes structured log events that you can monitor. Each event below has a `MessageKey` property that stays the same across versions, so filter and alert on it rather than on the message text. To get these events into your observability platform, see [Send Octopus Server logs to your observability platform](/docs/support/log-files#Logfiles-Sendlogstoobservabilityplatform).

#### A message moved to the error queue

Octopus retried an internal message and then gave up on it. The deployment or runbook run it belongs to might fail or stop making progress.

- **Level:** Error
- **Filter:** `MessageKey = 'MessageDeadLettered'`
- **Alert:** any occurrence
- **Example:**

  ```text
  Message ExecutionServerTaskStartedEvent on endpoint ModelingForExecutionsEndpoint failed and was moved to the error queue 'ModelingForExecutionsEndpoint_Error'. Message id 3a73c11f-b6b4-412b-a261-b51a005f6eb6.
  ```

Use `octopus.servertask_id` and `octopus.space.id` on the event to find the affected task. `nservicebus.incoming_message_type` names the message that failed, and the exception on the event says why.

#### A long-running operation failed

A script, package installation or other long-running step stopped responding and Octopus won't retry it. The step fails.

- **Level:** Error
- **Filter:** `MessageKey = 'LongRunningOperationFailedAndWontBeRetried'`
- **Alert:** any occurrence
- **Example:**

  ```text
  Long running operation RunPackageRetentionOnMachineSideEffectV2 has failed after 16 attempt(s) and won't be retried (RetryAttemptsExhausted).
  ```

The reason at the end is one of `RetryAttemptsExhausted`, `OperationCannotBeRetried` or `DeadLettered`.

Use `octopus.servertask_id` on the event to find the affected task.

#### A long-running operation has used half its attempts

A long-running operation still hasn't run to completion after using half of its attempts. Usually the Octopus cluster is overloaded with work. It can also happen when transient failures keep occurring.

- **Level:** Warning
- **Filter:** `MessageKey = 'LongRunningOperationHalfOfRetriesUsed'`
- **Alert:** any occurrence. Several in a short time point to a cluster-wide problem.
- **Example:**

  ```text
  Long running operation StartScriptSideEffectV3 has used 8/16 of its attempts and will fail if it uses the rest. This usually happens because there is too much work for the Octopus cluster. Add more CPU cores to the existing nodes, or add more nodes.
  ```

To confirm the cluster can't keep up, check whether you also see [A long-running operation expired in the queue](#a-long-running-operation-expired-in-the-queue). If you do, add CPU cores to the existing nodes, or add more nodes. If you don't, the cluster is probably hitting repeated transient errors, which should be investigated.

Use `octopus.servertask_id` on the event to find the affected task.

#### A long-running operation expired in the queue

A long-running operation waited in the queue so long that a node couldn't run it safely, so the node dropped it. Octopus retries it, and each retry uses an attempt. If you see this together with [A long-running operation has used half its attempts](#a-long-running-operation-has-used-half-its-attempts), the cluster is falling behind and the step will fail unless you add capacity.

- **Level:** Error
- **Filter:** `MessageKey = 'LongRunningOperationExpiredInQueue'`
- **Alert:** several within 15 minutes. An occasional one is usually a short burst of work.
- **Example:**

  ```text
  Long running operation StartScriptSideEffectV3 waited 00:04:12 in the queue, longer than the 00:04:00 it can wait and still run safely, so it won't run now and will be retried. This usually happens because there is too much work for the Octopus cluster. Add more CPU cores to the existing nodes, or add more nodes.
  ```

To fix it, add CPU cores to the existing nodes, or add more nodes.

#### A deployment or runbook run stopped responding

A deployment or runbook run made no progress for 24 hours, so Octopus failed it. This is usually a symptom of another problem, so investigate the affected task and the Octopus Server log around the time it stopped.

- **Level:** Error
- **Filter:** `MessageKey = 'ProcessExecutionFailedAsUnresponsive'`
- **Alert:** any occurrence
- **Example:**

  ```text
  TentacleScriptExecution was failed. Operation has been unresponsive for 1:00:00:00.1034825
  ```

Use `octopus.servertask_id` on the event to find the affected task.

#### A node is falling behind

Octopus logs an event for every internal message it handles, including how long the message waited before a node picked it up. Long waits mean the node can't keep up with the work.

- **Level:** Information, or Warning when the message fails
- **Filter:** `MessageKey = 'ServiceBusProcessing'`
- **Alert:** `DbQueueWaitTimeMs` above 30,000 on several messages within 15 minutes.
- **Example:**

  ```text
  Message StartScriptSideEffectV3 handled in 182ms after 37201ms in queue. 0ms waiting for lock, with handler times ...
  ```

`LockWaitTimeMs` shows time spent waiting for other work on the same deployment. Your log sink must keep Information events for this signal to work.

### Follow a deployment or runbook run through the logs

These events are also a quick way to see what a single deployment or runbook run is doing.

1. Run the task with verbose logging, or open its task log with verbose entries shown.
1. Find the line `Starting process execution (resilient) <id>` and copy the ID.
1. In your log sink, filter `ServiceBusProcessing` events on `octopus.executions.processexecution_id` with that ID.

Each event shows a message the run handled, how long it took, and what it sent next. A gap in the events, or a message that keeps failing, shows where the run is stuck.

## Learn more

- [How high availability works](/docs/administration/high-availability/how-high-availability-works)
- [Rerun deployments and runbooks after node shutdown](/docs/api/examples/bulk-operations/rerun-deployments-and-runbooks-after-node-shutdown)
- [Built-in worker](/docs/infrastructure/workers/built-in-worker)
- [Worker pools](/docs/infrastructure/workers/worker-pools)
- [Path command](/docs/administration/octopus.server.exe-command-line/path)
