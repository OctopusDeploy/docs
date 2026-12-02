---
layout: src/layouts/Default.astro
pubDate: 2026-03-05
modDate: 2026-12-01
title: Troubleshooting
subtitle: Known issues and limitations for project templates
icon: fa-solid fa-layer-group
navTitle: Troubleshooting
navSection: Project Templates
description: Known issues and limitations for project templates
navOrder: 173
---

## Limitations

Project templates don't support the following features yet. We're planning them for future releases:

- Ephemeral environments, including ephemeral environment channels
- Cloud target discovery on steps (see below)
- Cloning a project template through the Octopus UI
- Creating and managing project templates through the REST API, CLI, or Terraform provider
- Runbooks
- Import and export of templated projects
- Inline variable configuration within the deployment process editor
- Scoping Insights reports to channels in a templated project (you can still scope a report to the templated project itself)
- Templated projects in compliance reports

We'll update this page as the feature evolves.

:::div{.info}

Support for configuring Platform Hub External Feeds is available from Octopus 2026.4.1770

Support for configuring project triggers and runbook scheduled triggers for templated projects on the consumer side is available from Octopus 2026.4.1770

:::

## Slot limitations

[Slots](/docs/platform-hub/templates/project-templates/slots) have the following limitations:

- You can't clone a slot in a project template.
- You can't publish a project template that contains only slots. It needs at least one step.

## Can't create a release after a template update

If a new template version adds a parameter without a default value, creating a release fails until you set a value. The error names the parameter, for example `Parameter 'Database name' must have a value.` Go to the project's **Template Values** page and set a value.

This can happen after an automatic update, not just a manual one. A template owner can add a parameter without a default value in a minor or patch version, and Octopus applies those updates without a notification, so you won't get any warning before creating a release fails. Automatic release creation fails the same way.

## Can't create a release because a slot step name is in use

Steps you add to a slot must have a different name and slug from the template's steps. Octopus checks this when you save the process, and again when you create a release.

If a new template version adds a step with the same name or slug as one of your slot steps, you can't create a release until you change your step. The process page and the **Review template update** drawer name the steps that clash. Open each of your slot steps that clashes, change the name or slug that's in use, and save the process.

## Can't update because triggers use channels the new version doesn't support

If a template version changes who manages channels and lifecycles, updating to it fails with `Triggers use channels that version <version> doesn't support`. The error lists the triggers that use the kind of channel the update removes, including the built-in feed trigger.

Delete the listed triggers, apply the update, then recreate the triggers using the new channels. For what else changes, see [Updates that change who manages channels and lifecycles](/docs/platform-hub/templates/project-templates/using-project-templates#updates-that-change-who-manages-channels-and-lifecycles).

## Can't publish after changing who manages channels and lifecycles

Octopus checks a template before publishing when you change who manages its channels and lifecycles:

- **The change isn't a major version**: Publish the template as a new major version.
- **The template manages channels and lifecycles but has no lifecycle, channel, or environment parameter**: Add at least one of each, then set the template's default lifecycle in **Settings**.
- **The default lifecycle doesn't exist**: Set the template's default lifecycle to a lifecycle the template has.
- **A step or variable is scoped to a channel, but the template doesn't manage channels and lifecycles**: Octopus removes these scopes when you commit the change in the UI, so this usually only happens after editing the template's OCL in Git. Remove the channel scope. For steps, use a Channels parameter in the run condition instead.

## Package version rules stop working after a template update

If a template update renames or removes a step that a channel's package version rule references, the rule stops working without an error:

- **Channels managed by each project**: Octopus removes the rule when the project updates. Editing the channel then fails until you remove the rule from it.
- **Channels managed by the template**: The rule stops applying in projects that use the template.

After renaming or removing a step in a template, check the package version rules that reference it.

## Retention isn't applied to a templated project

Octopus skips retention for a templated project when its environment parameter values don't make a valid lifecycle. This happens when:

- A phase's environment parameter has no environments
- A phase's environment parameter isn't set to a valid environment
- The same environment appears in more than one phase

While retention is skipped, Octopus keeps the project's releases and Tentacle files. After you fix the environment parameter values in the templated project, the next retention run applies the policies.

Retention is also handled differently for releases created before an update that changes who manages channels and lifecycles. See [Retention after the update](/docs/platform-hub/templates/project-templates/using-project-templates#retention-after-the-update).

## Deployment freezes

When selecting projects for a global deployment freeze, filtering by environment may not show all templated projects that use the selected environment.

## Viewing recent deployments

Recent deployments for templated projects are shown on the projects page like other projects. Unlike non-templated projects, the environments shown for templated projects are determined by the latest release in each channel. This means the projects page won't reflect the exact up-to-date environment configuration set in your templated project if you've updated environment parameter values but haven't created a new release.

## Cloud target discovery

Project templates can't supply the account that cloud target discovery uses on a step. To use cloud target discovery in a templated project, configure it on the templated project itself. See [cloud target discovery](/docs/infrastructure/deployment-targets/cloud-target-discovery) for more information.

## Cloning project templates

You can't clone a project template through the Octopus UI. To clone a template:

1. Copy the template's folder in the Platform Hub Git repository.
2. Rename the folder to the desired slug.
3. Update the template name inside `template.ocl`.
4. Commit and push the changes.
5. Refresh the project template list in the Octopus UI to find the newly created template.
6. Publish the template and configure the spaces that have access to it.

## Public API

Project templates don't support creating and managing templates through the REST API yet. We're planning REST API support for a future release.

## Losing access to an Octopus Enterprise license

Project templates and all Platform Hub features require an Enterprise license. When you no longer have an Enterprise license, project templates behave differently.

### What will continue to work

- Existing deployments can be redeployed.
- Auto-scheduled deployments will continue to run.

### What will no longer work

- Users will lose access to Platform Hub, including the ability to create and manage project templates.
- You can no longer update or publish project templates.
- You can no longer create new projects from project templates.
