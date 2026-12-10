---
layout: src/layouts/Default.astro
pubDate: 2026-12-08
modDate: 2026-12-08
title: Cluster shared directory
description: Learn what the Octopus Server cluster shared directory stores and how to set it up on Windows Server, the Linux container, and the Helm chart.
sidebarLabel: Cluster shared directory
navOrder: 90
hideInThisSection: true
subject: cluster shared directory, executions cluster shared directory, high availability, shared storage, CLUSTER_SHARED_MODE
type: guide
audience: [admin, infra-eng, platform-eng]
image:
imageAlt:
---

The cluster shared directory simplifies configuring Octopus Server nodes in a high availability (HA) cluster. It lets administrators skip configuring individual folders such as `TaskLogs`, `Artifacts`, `Packages`, and `EventExports`.

## What the cluster shared directory stores

The cluster shared directory is the root path for files that every Octopus Server node in a cluster shares. In a high availability cluster, it must be on a shared volume that every node can read and write. For guidance on what storage to use, see [file storage](/docs/best-practices/self-hosted-octopus/high-availability#file-storage) in our high availability best practices.

Octopus stores two kinds of data there:

- **Long-lived files.** Task logs, artifacts, packages in the built-in repository, event exports, imported project files, and telemetry, stored in the `TaskLogs`, `Artifacts`, `Packages`, `EventExports`, `Imports`, and `Telemetry` folders.
- **Transient execution data.** Data generated during tasks such as deployments and runbooks, stored in the `DataStreams`, `DataBus`, and `SharedPackageCache` folders. This data is not long-lived.

## Set the cluster shared directory

How you set the cluster shared directory depends on your installation type.

### Windows Server

Run the [path command](/docs/administration/octopus.server.exe-command-line/path) with `--clusterShared`:

```powershell
Octopus.Server.exe path --instance="OctopusServer" --clusterShared \\OctoShared\OctopusData
```

By default, Octopus stores the long-lived folders (`TaskLogs`, `Artifacts`, `Packages`, `EventExports`, `Imports`, and `Telemetry`) under the cluster shared directory. If you use the path command to override a folder with an absolute path, such as `--taskLogs D:\TaskLogs`, Octopus uses that path instead. A relative override still resolves under the cluster shared directory. If you remove the cluster shared directory setting with `--clusterShared=`, these folders go back under the Home directory.

### Octopus Server Linux container

The `CLUSTER_SHARED_MODE` environment variable tells the container which volumes to use for the files every node shares. For what each value does, see [cluster shared configuration](/docs/installation/octopus-server-linux-container#cluster-shared-configuration).

1. Set the `CLUSTER_SHARED_MODE` environment variable on every Octopus Server container:
    - **New installation:** `CLUSTER_SHARED`
    - **Existing installation:** `SEPARATE_VOLUMES_WITH_CLUSTER_SHARED`, which keeps your existing volumes.
1. Mount `/clusterShared` on storage that every node can read and write.

### Helm chart

The `octopus.clusterShared.mode` value takes the same values as the container's `CLUSTER_SHARED_MODE` environment variable. Set it in your values file:

```yaml
octopus:
  clusterShared:
    mode: CLUSTER_SHARED
```

:::div{.warning}
If you are upgrading an existing installation that does not already have `octopus.clusterShared.mode` set, use `SEPARATE_VOLUMES_WITH_CLUSTER_SHARED` so Octopus continues using your existing volumes.
:::

## Set an executions cluster shared directory \{#executions-cluster-shared-directory}

By default, Octopus stores transient execution data in the cluster shared directory, or under the Home directory if no cluster shared directory is set. The executions cluster shared directory lets you store this data, which doesn't need to be backed up, in a different directory. This moves the `DataStreams`, `DataBus`, and `SharedPackageCache` folders to a separate location, such as faster storage. Like the cluster shared directory, it must be on a shared volume every node can access. Most installations don't need one.

:::div{.warning}
Before you change the executions cluster shared directory, make sure no tasks are running on any Octopus Server node. Octopus does not clean up the `DataBus`, `DataStreams`, and package cache folders it used previously. You can delete them manually.
:::

### Windows Server \{#executions-windows-server}

Run the path command with `--executionsClusterShared`:

```powershell
Octopus.Server.exe path --instance="OctopusServer" --executionsClusterShared \\OctoFastShared\OctopusExecutions
```

To stop using the executions cluster shared directory, so transient execution data is stored in the cluster shared directory again, or the Home directory if no cluster shared directory is set, run:

```powershell
Octopus.Server.exe path --instance="OctopusServer" --executionsClusterShared=
```

### Octopus Server Linux container \{#executions-linux-container}

Set the `USE_EXECUTIONS_CLUSTER_SHARED` environment variable to `True` and mount `/executionsClusterShared` on storage every node can read and write. Use this only when `CLUSTER_SHARED_MODE` is `CLUSTER_SHARED` or `SEPARATE_VOLUMES_WITH_CLUSTER_SHARED`. Otherwise, the container stops with an error.

### Helm chart \{#executions-helm-chart}

Enable `octopus.clusterShared.executionsVolume` in your values file. The chart mounts it at `/executionsClusterShared`. This needs `octopus.clusterShared.mode` set to `CLUSTER_SHARED` or `SEPARATE_VOLUMES_WITH_CLUSTER_SHARED`.

```yaml
octopus:
  clusterShared:
    mode: CLUSTER_SHARED
    executionsVolume:
      enabled: true
```

## Learn more

- [Path command](/docs/administration/octopus.server.exe-command-line/path)
- [Octopus Server Linux container cluster shared configuration](/docs/installation/octopus-server-linux-container#cluster-shared-configuration)
- [Multi-node support for Polling Tentacles](/docs/administration/high-availability/polling-tentacles-with-ha/multi-node-polling-tentacles)
- [High availability best practices](/docs/best-practices/self-hosted-octopus/high-availability)
- [File storage](/docs/installation/file-storage)
