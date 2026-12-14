---
layout: src/layouts/Default.astro
pubDate: 2023-01-01
modDate: 2026-12-14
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
      --mode=VALUE           Which workloads this node runs: All (the
                               default), or UI to keep workloads, such as
                               deployments and runbook runs, off this node
                               so it stays responsive to web requests
      --console              Don't attempt to run as a service, even if the
                               user is non-interactive

Or one of the common options:

      --help                 Show detailed help for this command
```

## Basic example

This example starts the default instance in debug mode in the console:

```text
octopus.server run --console
```

## Node mode

:::div{.hint}
Node modes are part of [resilient deployments](/docs/administration/high-availability/resilient-deployments), which are currently in Public Preview. The `--mode` option needs Octopus Server 2027.1.2133 or later, and may change.
:::

`--mode` sets which workloads a node runs: `All`, the default, or `UI`. A node in `UI` mode serves the Octopus Web Portal and API, and keeps workloads, such as deployments and runbook runs, off itself. This example starts the default instance in `UI` mode:

```text
octopus.server run --mode=UI
```

For what each mode does and when to use it, see [Octopus Server node modes](/docs/administration/high-availability/node-modes).
