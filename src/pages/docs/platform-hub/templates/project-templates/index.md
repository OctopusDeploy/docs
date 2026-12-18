---
layout: src/layouts/Default.astro
pubDate: 2026-03-05
modDate: 2026-12-04
title: Project templates
subtitle: An overview of project templates
icon: fa-solid fa-layer-group
navTitle: Overview
navSection: Project Templates
description: An overview of project templates
navOrder: 170
---

## Overview

Project templates are reusable project blueprints that can be shared across multiple spaces in Octopus Deploy. Instead of manually configuring each new project from scratch, defining deployment steps and variables every time, you create a single template that any space can use as a starting point. This ensures teams follow the same standards and removes the risk of configuration drift.

To create or manage your project templates, navigate to Platform Hub. If you haven't set up your [Git repository](/docs/platform-hub#git-credentials-in-platform-hub), you must do so before creating a project template.

1. In Platform Hub, go to **Project Templates**.
2. Click **Create Project Template**.

:::figure
![Project templates page](/docs/img/platform-hub/project-templates/project-templates-onboarding.png)
:::

3. Give the template a **Name** and an optional **Description**.

:::figure
![Creating a project template with a name and description](/docs/img/platform-hub/project-templates/project-templates-creation.png)
:::

4. Under **Channels and lifecycles**, choose who manages the channels and lifecycles that projects use. For help choosing, see [Who manages channels and lifecycles](#who-manages-channels-and-lifecycles).
   - **Managed by this template**: The default. Octopus creates a default lifecycle and a default channel in the template.
   - **Managed by each project**: The template has no channels or lifecycles and leaves each project that uses the Project Template to define their own lifecycles and channels.
5. Create the template.

If the template manages channels and lifecycles, Octopus asks for environment parameters next:

1. Add an environment parameter for each environment the template deploys to.
2. Click **Create Parameters**.

:::figure
![Creating a project template with environment parameters](/docs/img/platform-hub/project-templates/project-templates-create-env-params.png)
:::

If each project manages its channels and lifecycles, Octopus skips this step and takes you to the deployment process.

After creating your template, Octopus adds the template's [folder and OCL files](#git-repository-structure) to your Git repository. If you've already created templates or are joining an existing team, you'll see the existing templates on the overview page.

:::figure
![The Project Templates overview page](/docs/img/platform-hub/project-templates/project-templates-list.png)
:::

You can now configure your template. For each template, you can define:

- A [deployment process](/docs/projects/deployment-process)
- [Parameters](/docs/platform-hub/templates/parameters)
- [Variables](/docs/projects/variables/)
- [Channels](/docs/releases/channels), if the template manages channels and lifecycles
- [Lifecycles](/docs/releases/lifecycles), if the template manages channels and lifecycles

## Deployment process

The [deployment process](/docs/projects/deployment-process) defines the steps Octopus orchestrates when deploying a project created from this template. Each project template has a single deployment process, and you can use Octopus's built-in steps, step templates, community step templates, and process templates to define it.

:::div{.hint}
Unlike standard projects, project templates validate the deployment process when you publish, not when you commit. You can save an incomplete process and continue configuring parameters and variables before publishing. This will change once we add inline variable configuration to the deployment process editor.
:::

Projects created from the template can't modify the template's steps. They can't edit, remove, reorder, or disable them. A project configures the parameter values exposed in the template, ensuring every project based on the template follows the same deployment process.

To let projects add their own steps at set points in the process, add [slots](/docs/platform-hub/templates/project-templates/slots) to the deployment process. Projects can add steps into a slot, but not anywhere else in the process.

Some steps behave differently inside the project template editor. Instead of letting you set a value directly, they ask for parameters or variables. Parameters are required when a step requires a resource that Platform Hub can't define, such as a Worker Pool, and that resource must be supplied by the project. These fields accept parameters so projects can provide the right values for their context.

:::figure
![A step in a project template asking for a Worker Pool parameter](/docs/img/platform-hub/project-templates/project-templates-process-editor.png)
:::

:::div{.hint}
If your deployment process includes a process template configured to auto-update on patch or minor versions, those updates flow through to templated projects automatically, even without you publishing a new version of the project template.
:::

## Who manages channels and lifecycles

A project template can manage the [channels](/docs/releases/channels) and [lifecycles](/docs/releases/lifecycles) that its projects use, or it can leave each project to manage its own.

| Option | How it works | Use it when |
| --- | --- | --- |
| **Managed by this template** | You define channels and lifecycles in the template. Every templated project uses them and can't change them. | You want every project to follow the same release strategy. |
| **Managed by each project** | The template has no channels or lifecycles. Each templated project manages its own channels and lifecycle, like a regular project. | Teams need their own environments, channel rules, or promotion paths. |

You choose when you create the template. To change it later, go to **Settings** on the template. See [Change who manages channels and lifecycles](#change-who-manages-channels-and-lifecycles).

When each project manages its channels and lifecycles:

- The template doesn't need an environment parameter before you can publish.
- The template has no default lifecycle setting.
- You can't scope template variables to channels.
- To run a step only for some channels, add a [Channels parameter](/docs/platform-hub/templates/parameters) and use it in the step's run condition. Each project then chooses which of its own channels the step runs for.

### Change who manages channels and lifecycles

Changing who manages channels and lifecycles is a breaking change for projects that use the template. Their triggers and existing releases need manual correction, so Octopus only lets you publish the change as a major version.

When you commit the change, Octopus updates the template on that branch:

- **Switching to Managed by each project**: Octopus deletes the template's channels and lifecycles. It also removes channel scopes from steps and variables, so anything that was scoped only to channels applies to every channel.
- **Switching to Managed by this template**: Octopus doesn't create a lifecycle or channel for you. It removes channel scopes from steps and variables.

In both directions, variables that only differed by channel end up with the same name and scope. Remove the duplicates before you publish.

To change who manages channels and lifecycles:

1. In Platform Hub, open the project template and go to **Settings**.
2. Under **Channels and Lifecycles**, set **Managed by** to **Template** or **Project**.
3. Read the **This changes how the template deploys** callout, then commit your change.
4. Tidy up the template before you publish:
   - Remove variables that are now duplicates.
   - If you switched to **Project**, remove channel scopes from sensitive variables. Octopus doesn't remove those scopes for you.
   - If you switched to **Template**, add at least one environment parameter, lifecycle, and channel, then set the template's default lifecycle in **Settings**.
5. Publish the template as a new major version. Use the release notes to tell projects what they need to do before they update. See [Updates that change who manages channels and lifecycles](/docs/platform-hub/templates/project-templates/using-project-templates#updates-that-change-who-manages-channels-and-lifecycles).

:::div{.warning}
Don't change who manages channels and lifecycles in a pre-release version. Pre-releases skip the major version check. Projects on **Pre-release** move to a new pre-release as soon as you publish it, without the checks Octopus runs when a project applies an update, so their triggers and new releases can start failing.
:::

## Channels

When a template manages its channels and lifecycles, you configure [channels](/docs/releases/channels) in the template much like channels in projects. The main difference is that tenants are specified using tenant tag parameters. You can define channels based on the intended release strategies for projects that use this template. Templates you create with **Managed by this template** start with a default channel.

:::div{.warning}
Ephemeral environment channels aren't yet supported in project templates.
:::

In a project template, channels reference lifecycles that reside within the project template itself.

Unlike a regular project, a project template lets you delete a channel or change its filename even when projects using the template have releases or triggers that reference it. Publishing a new version of the project template with these changes will have consequences for projects that accept the new version:

- Existing releases that reference the channel stop working until someone re-maps them to another channel.
- Existing triggers that reference the channel stop working until someone re-maps them to another channel.

Major versioning is enforced for these changes so consumers can review and adopt the updates deliberately.

:::div{.hint}
Before you delete or rename a channel, add another valid channel that projects can re-map their releases and triggers to.
:::

For how projects review and apply a new major version, see [Template updates](/docs/platform-hub/templates/project-templates/using-project-templates#template-updates).

:::figure
![Channels in project templates](/docs/img/platform-hub/project-templates/project-templates-channels.png)
:::

## Lifecycles

When a template manages its channels and lifecycles, you define its [lifecycles](/docs/releases/lifecycles) in the template, rather than in a space. Project template lifecycles follow the same conventions as lifecycles in spaces. Instead of specifying environments in phases, you select from the available environment parameters in the template. This lets you establish a standardized configuration for all templated projects to follow. For example, creating a phase which uses an environment parameter labeled "Production Environment" conveys to teams using the template that the given phase is designated for Production deployments. In their project, they can then set the value of this parameter to the production environment(s) in their respective space.

Templates you create with **Managed by this template** start with a default lifecycle. This uses the same conventions as the default lifecycle in spaces which will automatically include all environment parameters in the order they're defined in the template.

:::figure
![Lifecycles in project templates](/docs/img/platform-hub/project-templates/project-templates-lifecycles.png)
:::

### Retention policies

You can set [release and Tentacle file retention policies](/docs/administration/retention-policies) on each lifecycle and phase in a project template. Octopus applies them to every templated project that uses the template, per channel and lifecycle.

Retention policies in project templates can't exceed [your license's retention limits](/docs/best-practices/octopus-administration/ongoing-maintenance#octopus-cloud). These limits only apply to Octopus Cloud. Self-hosted Octopus Server has no limits. If a policy exceeds the limits, Octopus shows a warning icon on **Lifecycles** and a message on the policy. You can't save or publish the template until you bring the policy within the limits.

If your license changes after you've published a template version, Octopus doesn't rewrite that version. Instead, each retention run uses the lower of the template's policy and your license limit. Deployments aren't affected.

## Parameters

[Parameters](/docs/platform-hub/templates/parameters) let you define the inputs a user must supply when they create a project from the template. They're the mechanism for making a template flexible. Rather than hardcoding values that differ between teams or spaces, you expose them as parameters.

:::div{.warning}
Project templates don't yet support parameter scoping or sensitive parameter default values. We're still shaping how parameters, variables, and scoping work together and expect this area to evolve. We'd love your [feedback](#feedback).
:::

To create a parameter, navigate to **Parameters** on your project template and select **Add parameter**. You can also [create a parameter or variable from the step that uses it](#create-from-step).

:::figure
![The Parameters tab in a project template](/docs/img/platform-hub/project-templates/project-templates-parameters.png)
:::

:::div{.hint}
A project template that manages its channels and lifecycles needs at least one environment parameter before you can publish. [Lifecycles](#lifecycles) build their phases from environment parameters, so a template without one has no environments to deploy to.
:::

## Variables

Variables in a project template work the same way as project variables in a standard Octopus project. Any variable you define is available to the deployment and can be selected in steps.

Unlike parameters, users can't change the variables defined in a template when creating a project from it. Use variables for values that must be consistent across every project, like accounts. If you need users to provide their own value, expose it as a parameter instead.

Variable values can reference parameters, letting you combine fixed template-level values with project-supplied inputs where needed.

### Variable types

Project template variables support the following types:

- **Text**: Plain string values
- **Sensitive**: Encrypted values like passwords and API keys
- **Account**: References to Accounts defined in Platform Hub
- **Certificate**: References to Certificates defined in Platform Hub

### Variable scoping

You can scope a project template variable to any combination of the following:

- Specific steps in the deployment process
- Process template usages, when the template's deployment process includes one or more
- Channels, if the template manages channels and lifecycles
- Environment parameters
- Target tag parameters
- Tenant tag parameters

Scoping is fixed at the template level. The same scoping rules apply to every project created from the template.

:::figure
![The Variables tab in a project template](/docs/img/platform-hub/project-templates/project-templates-variables.png)
:::

## Create a parameter or variable from a step {#create-from-step}

Create a parameter or variable while you configure a step in the template's deployment process, so you don't have to switch to **Parameters** or **Variables** and back. Whichever you create is inserted into the field you're working in.

The **Create Parameter Value** drawer asks you to choose a **Type**:

- **Variable**: the value is fixed by the project template, and every project created from it gets the same value.
- **Parameter**: the value is supplied by each project that uses the template.

To create a parameter or variable from a step:

1. In your project template, open the step you want to configure.
2. In a text field or the script editor, select the **Insert a variable or parameter** button (**#\{\}**).
3. In the search box, enter a name for the parameter or variable.
4. Select the **Create Variable/Parameter** button, which shows the name you entered. The **Create Parameter Value** drawer opens.
5. In **Type**, select **Variable** or **Parameter**.
6. Enter the details for the value. A variable takes a value and optional scopes. A parameter takes a **Label** and optional **Help text** and **Default value**.
7. Select **Create and Insert**.
8. Commit your changes to the project template.

:::figure
![The parameters/variables drawer in a project template](/docs/img/platform-hub/project-template-parameters-variable-drawer.png)
:::

The new variable appears under **Variables**, or the new parameter under **Parameters**, and the field you started from references it.

:::div{.hint}
A variable is committed to the template's branch as soon as you select **Create and Insert**. A parameter isn't saved until you commit your other changes to the template. Because the variable is saved first, you can only scope it to parameters that have already been committed.
:::

:::div{.hint}
Some values can only be supplied by the project, such as worker pools and target tags. For those, the drawer skips the **Type** choice and creates a parameter.
:::

:::div{.hint}
You can only create a parameter on a protected branch. Switch to an unprotected branch first to create a variable.
:::

## Project settings

Project templates let you set a few project-level defaults that flow through to every project created from the template. Configure these in **Settings** on the project template.

- **Channels and Lifecycles**: Whether the template or each project manages channels and lifecycles. See [Who manages channels and lifecycles](#who-manages-channels-and-lifecycles).
- **Lifecycle**: The lifecycle projects created from the template use by default. This setting is only shown when the template manages channels and lifecycles.
- **Multi-tenant Deployments**: Whether projects created from the template require tenants, allow tenants, or run untenanted.
- **Project Persistence**: The preferred storage for projects created from the template, either in Octopus or backed by Git. The project creation flow defaults to your recommendation and lets users pick a different option if they need to.

## Git repository structure

Octopus stores each project template as a folder in the Platform Hub Git repository. The folder name is a slug derived from the template name. Each project template is structured as follows:

```text
project-templates/<template-slug>/
    channels/
    lifecycles/
    deployment_process.ocl
    parameters.ocl
    template.ocl
    variables.ocl
```

- `channels/` contains the configuration files for each channel, if the template manages channels and lifecycles
- `lifecycles/` contains the configuration files for each lifecycle, if the template manages channels and lifecycles
- `template.ocl` contains the template settings
- `deployment_process.ocl` contains the deployment process steps and slots
- `parameters.ocl` contains the parameters defined for the template
- `variables.ocl` contains the variables defined for the template

Octopus stores published versions, sensitive variables, and space sharing configurations in the database, not in the Git repository.

## Committing, publishing, and sharing

After you've configured your project template, see [Publishing and sharing templates](/docs/platform-hub/templates/publishing-and-sharing) for how to commit, publish, and share it.

## Using a project template

After you publish and share a template, users in a space can create a new project from it. For details on creating and managing templated projects, see [Templated projects](/docs/platform-hub/templates/project-templates/using-project-templates).

## Deleting a project template

When you no longer need a project template, you can delete it along with its published versions. You must remove the projects created from it first. To see them, select the template's **Usage** column in the **Project Templates** list. See [Deleting templates](/docs/platform-hub/templates/deleting-templates).

## Feedback

We're always looking for feedback on project templates. If you run into something unexpected or have thoughts on how parameters, variables, scoping, or anything else should work, we'd love to hear from you. [Share your feedback](https://oc.to/feedback) to help us build this the right way.

## Version notes

- Project templates are available on Octopus Cloud, and on self-hosted Octopus Server from 2027.0.
- Creating a parameter or variable from a step in the process editor is available from Octopus Server 2026.4.11453.

- [Channels](#channels) and [Lifecycles](#lifecycles) in Project Templates are available from Octopus Server 2026.4.4005.
- Retention policies in project template lifecycles are applied from Octopus Server 2026.4.7884.
- [Slots](/docs/platform-hub/templates/project-templates/slots) in project templates are available from Octopus Server 2027.1.759.
- [Deleting a project template](/docs/platform-hub/templates/deleting-templates) is available from Octopus Server 2027.1.1326.
- Choosing [who manages channels and lifecycles](#who-manages-channels-and-lifecycles) in Project Templates is available from Octopus Server 2027.1.1830.

Some of these features are released to Octopus Cloud behind feature flags. If your Cloud instance is on the listed version but doesn't have a feature yet, it'll be available soon.
