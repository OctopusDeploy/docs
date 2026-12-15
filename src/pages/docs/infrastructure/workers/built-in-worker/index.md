---
layout: src/layouts/Default.astro
pubDate: 2023-01-01
modDate: 2026-12-16
title: Built-in Worker
description: Octopus Server comes with a built-in worker which enables you to conveniently run parts of your deployment process on the Octopus Server without the need to install a Tentacle or other deployment target. This page describes how to configure the built-in worker for a variety of scenarios.
navOrder: 2
---

Octopus Server comes with a built-in worker which enables you to conveniently run parts of your deployment process on the Octopus Server without the need to install a Tentacle or other deployment target. This is very convenient when you are getting started with Octopus Deploy, but it does come with security implications and other concerns.

This page describes how to configure the built-in worker for a variety of scenarios.

:::div{.hint}
The built-in worker is only available on [self-hosted Octopus](/docs/getting-started#self-hosted-octopus) instances. [Octopus Cloud](/docs/octopus-cloud) customers have access to [dynamic worker pools](/docs/infrastructure/workers/dynamic-worker-pools), which provides a pre-configured worker on-demand.
:::

## Overview

When the built-in Worker is executed, the Octopus Server launches a new process for Calamari, which runs your deployment or runbook process.

This conveniently allows a default Octopus set up to enable features like running script steps on the server and deployments to serverless cloud platforms.

There are three significant drawbacks to running on the Octopus Server itself, **security**, **resource management** and **tooling**.

### Security

Running processes on the server itself allows them to access files and information that they should not ordinarily have. For example, a script run on the built-in worker in the default configuration could read or modify Octopus Server's own binaries or configuration files.

On Windows Server the built-in worker can be configured to run as a different Windows User account (see below). When running Octopus Server via the [Linux Container](../../installation/octopus-server-linux-container/) there is currently no way to reduce this risk.

### Resource Management

If a process contains a script or step which consumes a lot of CPU or disk resources, this can impact the performance of the server itself.

In extreme scenarios, this can cause the server to fail, for example if a process exhausts the storage capacity of the server and it cannot write to log files or other required temporary storage.

### Tooling

Many processes require additional software tools, such as the AWS / Azure Google Cloud command line interfaces, or they may require pre-provisioned access to secrets or vaults.

Normally, Octopus runs processes either on the deployment target itself, or on a dedicated Worker, where tooling can be made available as needed. The built-in worker only has the tooling available on the Octopus Server itself.

While it is possible for Windows administrators to manually install additional tooling on the Server, this represents additional maintenance burden and could interfere with the server itself. It is not possible to install extra tools into the Octopus Server Linux container.

## Switching off the built-in Worker

If you are hosting Octopus Server on Linux, we recommend switching to the [Hardened Octopus Serer Linux Container](../../installation/octopus-server-linux-container/hardened-image.md). The hardened container does not include the built-in worker functionality, nor any of the tooling that supports it. It contains fewer packages, which means fewer potential vulnerabilities and a much smaller image.

For Windows and the normal Server Linux container, the built-in Worker can be switched off manually.  If it is switched off, then the Octopus Server does not invoke Calamari locally.  This will mean deployments containing steps that would have run on the built-in worker (Azure, AWS, Terraform, scripts steps targeted at the server) will fail unless an [external worker](/docs/infrastructure/workers) is provisioned.

Toggle the built-in worker on or off from the **Configuration ➜ Features** page.

The built-in Worker is automatically disabled if any workers are added to the [default worker pool](/docs/infrastructure/workers/worker-pools), but, unless it is switched off, Octopus will revert to using the built-in worker if all workers are later removed from the default pool.

Note that [some steps](/docs/infrastructure/workers/#Where-steps-run) run inside the Octopus Server process (not using Calamari), don't need a worker and are not affected by this setting.

## Using the built-in worker on Windows

### Default configuration

By default, Octopus Server runs as the highly privileged `Local System` account on Windows. We typically recommend running Octopus Server as a different account, either a User or Managed Service Account (MSA), so you can grant specific privileges to that account.

When you first install Octopus Server the built-in worker is configured to run using the same user account as the Octopus Server itself. This means your deployment process can do the same things the Octopus Server can do.

### Running tasks on the Octopus Server as a different user

You can configure the built-in worker to execute tasks as a different user account. This user account can be a down-level account with very restricted privileges.

```shell
Octopus.Server.exe builtin-worker --username=OctopusWorker --password=XXXXXXXXXX
```

All tasks which execute using the built-in worker will run as that user account. The only gotcha is that the user account running the Octopus Server must be a member of the `BUILTIN\Administrators` group to launch new processes as the built-in worker user and impersonate the built-in worker user.

This same command-line tool can automatically configure the correct user accounts on the local machine, and wire it all up for you.

```shell
Octopus.Server.exe builtin-worker --auto-configure
```

Which results in something like this:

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

You cannot run the Octopus Server as the `Local System` account and successfully launch the built-in worker as a different user account. Please use the `--auto-configure` option, or create a user account as a member of the `BUILTIN\Administrators` group.

## Using the built-in worker in the Octopus Server Linux Container

When using the Linux Container, the built in worker executes inside the container itself.

The container includes a minimal set of tooling required for basic Octopus Server scripting functionality, which may change over time.

For detail see [Octopus Server Linux Container included tooling](./built-in-worker-linux-tooling.md).

## Learn more

- [Worker blog posts](https://octopus.com/blog/tag/workers/1)
