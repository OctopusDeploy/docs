---
layout: src/layouts/Default.astro
pubDate: 2026-12-08
modDate: 2026-12-08
title: Cluster shared directory
description: Learn what the Octopus Server cluster shared directory stores, which features need it, and how to set it up on Windows, Linux, containers, and the Helm chart.
navOrder: 90
hideInThisSection: true
---

This page explains the cluster shared directory in Octopus Server, which features need it, and how to set it up for each installation type. It also covers the executions cluster shared directory, which keeps transient execution data on separate storage.

## Cluster shared directory

The cluster shared directory is the root path for files that every Octopus Server node in a cluster shares. It must be on a shared volume that every node can read and write.

Octopus stores two kinds of data there:

- **Long-lived files.** Paths for task logs, artifacts, packages for the built-in repository, and event exports that are set as relative paths resolve under the cluster shared directory. If you clear the cluster shared directory, relative paths resolve under the Home directory again.
- **Transient execution data.** Data generated during tasks such as deployments and runbooks, stored in the `DataStreams`, `DataBus`, and [VERIFY: `SharedPackageCache` or `PackageCache` — needs: engineering to confirm the folder name; the path command help says `PackageCache`, the container docs say `SharedPackageCache`] folders. This data is not long-lived.

[Multi-node support for Polling Tentacles](/docs/administration/high-availability/polling-tentacles-with-ha/multi-node-polling-tentacles) needs a cluster shared directory. Octopus shares larger files between nodes by writing them to the `DataStreams` folder. If the feature is on and no cluster shared directory is configured, Octopus Server fails to start with this error:

```text
Multi-node support for polling tentacles is enabled, but no cluster shared directory has been configured.
```

## Storage requirements

For guidance on what storage to use, see [file storage](/docs/best-practices/self-hosted-octopus/high-availability#file-storage) in our high availability best practices.

## Set the cluster shared directory

How you set the cluster shared directory depends on your installation type.

### Windows and Linux servers

Run the [path command](/docs/administration/octopus.server.exe-command-line/path) with `--clusterShared`:

```powershell
Octopus.Server.exe path --instance="OctopusServer" --clusterShared \\OctoShared\OctopusData
```

:::div{.hint}
If you have already set specific paths, such as `TaskLogs` or `Artifacts`, setting the cluster shared directory does not change them.
:::

### Octopus Server Linux container

1. Set the `CLUSTER_SHARED_MODE` environment variable on every Octopus Server container:
    - **New installation:** `CLUSTER_SHARED`
    - **Existing installation:** `SEPARATE_VOLUMES_WITH_CLUSTER_SHARED`, which keeps your existing volumes.
1. Mount `/clusterShared` on storage that every node can read and write.

For what each value does, see [cluster shared configuration](/docs/installation/octopus-server-linux-container#cluster-shared-configuration).

### Helm chart

Set `octopus.clusterShared.mode` in your values file:

```yaml
octopus:
  clusterShared:
    mode: CLUSTER_SHARED
```

:::div{.warning}
If you are upgrading an existing installation that does not already have `octopus.clusterShared.mode` set, use `SEPARATE_VOLUMES_WITH_CLUSTER_SHARED` so Octopus continues using your existing volumes.
:::

## Executions cluster shared directory \{#executions-cluster-shared-directory}

By default, Octopus stores transient execution data in the cluster shared directory, or in the Home directory if no cluster shared directory is set. Setting an executions cluster shared directory moves the `DataStreams`, `DataBus`, and package cache folders to a separate location, such as faster storage that does not need to be backed up. Like the cluster shared directory, it must be on a shared volume every node can access.

You don't usually need to set it.

:::div{.warning}
Before you change the executions cluster shared directory, make sure no tasks are running on any Octopus Server node. Octopus does not clean up the `DataBus`, `DataStreams`, and package cache folders it used previously. You can delete them manually.
:::

### Windows and Linux servers

Run the path command with `--executionsClusterShared`:

```powershell
Octopus.Server.exe path --instance="OctopusServer" --executionsClusterShared \\OctoFastShared\OctopusExecutions
```

To clear it, so transient execution data is stored in the cluster shared directory again, run:

```powershell
Octopus.Server.exe path --instance="OctopusServer" --executionsClusterShared=
```

### Octopus Server Linux container

Set the `USE_EXECUTIONS_CLUSTER_SHARED` environment variable to `True` and mount `/executionsClusterShared` on storage every node can read and write. This is only valid when `CLUSTER_SHARED_MODE` is `CLUSTER_SHARED` or `SEPARATE_VOLUMES_WITH_CLUSTER_SHARED`.

## Learn more

- [Path command](/docs/administration/octopus.server.exe-command-line/path)
- [Octopus Server Linux container cluster shared configuration](/docs/installation/octopus-server-linux-container#cluster-shared-configuration)
- [Multi-node support for Polling Tentacles](/docs/administration/high-availability/polling-tentacles-with-ha/multi-node-polling-tentacles)
- [High availability best practices](/docs/best-practices/self-hosted-octopus/high-availability)
- [File storage](/docs/installation/file-storage)
