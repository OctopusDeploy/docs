---
layout: src/layouts/Default.astro
pubDate: 2023-01-01
modDate: 2026-12-11
title: Run
description:  Starts the Octopus Server in debug mode.
navOrder: 181
---

Use this to see detailed output of Octopus running to help diagnose any issues you may be having.

**Run options**

```text
Usage: octopus.server run [<options>]

Where [<options>] is any of:

      --instance=VALUE       Name of the instance to use
      --config=VALUE         Configuration file to use
      --customextension=VALUE
                             File path of a custom extension to load
      --skipDatabaseCompatibilityCheck
                             Skips the database compatibility check
      --skipDatabaseSchemaUpgradeCheck
                             Skips the database schema upgrade checks. Use
                               with caution
      --console              Don't attempt to run as a service, even if the
                               user is non-interactive
      --service-mode=VALUE   Service mode (Modelling, Executions, Full)

Or one of the common options:

      --help                 Show detailed help for this command
```

## Basic example

This example starts the default instance in debug mode in the console:

```text
octopus.server run --console
```

## Service mode

:::div{.hint}
Service mode is part of [resilient deployments](/docs/administration/high-availability/resilient-deployments), which are currently in Public Preview. This option may change.
:::

`--service-mode` sets which work a node runs. It only applies when resilient deployments are on. With them off, any value other than `Full` stops the node from starting.

| Mode | What the node runs |
| --- | --- |
| `Full` | Everything. This is the default. |
| `Modelling` | Everything except server tasks. The node runs no deployments, runbook runs, health checks, or other server tasks. |
| `Executions` | Everything except some internal message processing. Run at least one other node in `Full` or `Modelling` mode to handle it. |

To find out when to use `Modelling`, see [Nodes with a task cap of 0](/docs/administration/high-availability/resilient-deployments#nodes-with-a-task-cap-of-0).
