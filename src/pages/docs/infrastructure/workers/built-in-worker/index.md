---
layout: src/layouts/Default.astro
pubDate: 2023-01-01
modDate: 2026-12-16
title: Built-in worker
description: The built-in worker lets you run parts of your deployment process on the Octopus Server. Learn about its drawbacks and how to configure it or switch it off.
navOrder: 2
---

Octopus Server comes with a built-in worker that lets you run parts of your deployment process on the Octopus Server without installing a Tentacle or other deployment target. This is convenient when you're getting started with Octopus Deploy, but it comes with security implications and other concerns.

This page describes the drawbacks of the built-in worker, how to switch it off, and how to configure it on Windows and in the Octopus Server Linux Container.

:::div{.hint}
The built-in worker is only available on [self-hosted Octopus](/docs/getting-started#self-hosted-octopus) instances. [Octopus Cloud](/docs/octopus-cloud) customers have access to [dynamic worker pools](/docs/infrastructure/workers/dynamic-worker-pools), which provide a pre-configured worker on demand.
:::

## Overview

When Octopus uses the built-in worker, the Octopus Server launches a new process for Calamari, which runs your deployment or runbook process.

This lets a default Octopus setup support features like running script steps on the server and deploying to serverless cloud platforms.

Running on the Octopus Server itself has three significant drawbacks: **security**, **resource management**, and **tooling**.

### Security

Processes that run on the server itself can access files and information they shouldn't ordinarily have access to. For example, a script running on the built-in worker in the default configuration could read or modify Octopus Server's own binaries or configuration files.

On Windows Server, you can configure the built-in worker to [run as a different Windows user account](#running-tasks-on-the-octopus-server-as-a-different-user). When you run Octopus Server in the [Octopus Server Linux Container](/docs/installation/octopus-server-linux-container), there's currently no way to reduce this risk.

### Resource management

If a process contains a script or step that consumes a lot of CPU or disk resources, it can affect the performance of the server itself.

In extreme scenarios, this can cause the server to fail. For example, if a process exhausts the server's storage capacity, the server can't write to log files or other required temporary storage.

### Tooling

Many processes need additional software tools, such as the AWS, Azure, or Google Cloud command-line interfaces, or pre-provisioned access to secrets or vaults.

Normally, Octopus runs processes either on the deployment target itself or on a dedicated worker, where you can make tooling available as needed. The built-in worker only has the tooling available on the Octopus Server itself.

Windows administrators can manually install additional tooling on the server, but this adds a maintenance burden and could interfere with the server itself. It isn't possible to pre-install extra tools into the Octopus Server Linux Container.

## Switching off the built-in worker

If you're hosting Octopus Server on Linux, we recommend switching to the [hardened Octopus Server Linux Container](/docs/installation/octopus-server-linux-container/hardened-image). The hardened container doesn't include the built-in worker functionality or any of the tooling that supports it. It contains fewer packages, which means fewer potential vulnerabilities and a much smaller image.

On Windows and in the standard Octopus Server Linux Container, you can switch off the built-in worker manually. When it's switched off, the Octopus Server doesn't invoke Calamari locally. This means deployments containing steps that would have run on the built-in worker (Azure, AWS, Terraform, and script steps targeted at the server) fail unless you provision an [external worker](/docs/infrastructure/workers).

Switch the built-in worker on or off from the **Configuration ➜ Features** page.

Octopus also stops using the built-in worker if you add any workers to the [default worker pool](/docs/infrastructure/workers/worker-pools). Unless you've switched off the built-in worker, Octopus reverts to using it if you later remove all workers from the default pool.

[Some steps](/docs/infrastructure/workers/#where-steps-run) run inside the Octopus Server process without using Calamari. These steps don't need a worker, and this setting doesn't affect them.

## Using the built-in worker on Windows

### Default configuration

By default, Octopus Server runs as the highly privileged `Local System` account on Windows. We typically recommend running Octopus Server as a different account, either a user account or a Managed Service Account (MSA), so you can grant specific privileges to that account.

When you first install Octopus Server, the built-in worker runs as the same user account as the Octopus Server itself. This means your deployment process can do the same things the Octopus Server can do.

### Running tasks on the Octopus Server as a different user

You can configure the built-in worker to run tasks as a different user account. This user account can be a down-level account with very restricted privileges.

```shell
Octopus.Server.exe builtin-worker --username=OctopusWorker --password=XXXXXXXXXX
```

All tasks that use the built-in worker then run as that user account. The user account running the Octopus Server must be a member of the `BUILTIN\Administrators` group so it can launch new processes as the built-in worker user and impersonate that user.

The same command-line tool can automatically configure the correct user accounts on the local machine and connect everything for you.

```shell
Octopus.Server.exe builtin-worker --auto-configure
```

The output looks something like this:

```text
Creating a user account on the local machine called 'OctopusServer' and adding it to the 'BUILTIN\Administrators' group.
Granting the 'SeServiceLogonRight' privilege to the 'MACHINE-123\OctopusServer' user account.
Configuring the 'OctopusDeploy' Windows Service to start as the 'MACHINE-123\OctopusServer' user account.
[SC] ChangeServiceConfig SUCCESS
Creating a down-level user account on the local machine called 'OctopusWorker' for the built-in worker.
The built-in worker is now configured to execute scripts as MACHINE-123\OctopusWorker.
Testing the built-in worker configuration.
Built-in worker: SUCCESS
The success of this configuration depends on both the source and target user accounts.
Current User: MACHINE-123\admin-user
Target User: MACHINE-123\OctopusWorker

Step 1: Testing credentials... PASSED
Step 2: Testing thread impersonation... PASSED
Step 3: Testing process impersonation... PASSED
Step 4: Check the process impersonation worked as expected... PASSED

NOTE: This test succeeded when starting from the user account 'MACHINE-123\admin-user'. If the Octopus Server usually runs as a different user account these results may vary. The same test will be run each time the Octopus Server starts to be certain the built-in worker is configured correctly.

These changes require a restart of the Octopus Server.
```

### Troubleshooting

You can't run the Octopus Server as the `Local System` account and successfully launch the built-in worker as a different user account. Use the `--auto-configure` option, or create a user account that's a member of the `BUILTIN\Administrators` group.

## Using the built-in worker in the Octopus Server Linux Container

When you use the Octopus Server Linux Container, the built-in worker runs inside the container itself.

The container includes a minimal set of tooling needed for basic Octopus Server scripting functionality. This tooling may change over time.

For details, see [Octopus Server Linux Container included tooling](/docs/infrastructure/workers/built-in-worker/built-in-worker-linux-tooling).

## Learn more

- [Worker blog posts](https://octopus.com/blog/tag/workers/1)
