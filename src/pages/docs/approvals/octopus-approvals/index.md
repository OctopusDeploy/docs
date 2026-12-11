---
layout: src/layouts/Default.astro
pubDate: 2026-04-15
modDate: 2026-12-08
title: Octopus Approvals
description: Octopus Approvals is a built-in change approval system that gates deployments on sign-off from designated users or teams, without requiring an external ITSM tool.
navOrder: 5
---

:::div{.hint}
Octopus Approvals is currently in Public Preview.

This feature is here to stay and we're actively improving it, so some features and settings may change.
:::

## Overview

Octopus Approvals is a built-in change approval system for Octopus Deploy. It gates deployments and runbook runs until the right people approve them in Octopus, so you don't need an external ITSM tool.

When a deployment or runbook run matches an approval rule, Octopus creates a change request and pauses the task. Approvers can then approve or reject the request. When every approval group reaches its minimum number of approvals, the task continues. If any approver rejects the request, Octopus stops the task.

## Getting started

Octopus Approvals is enabled by default. Navigate to **Deploy ➜ Manage ➜ Approvals ➜ Manage Rules** to create your first approval rule.

If you can't see this option, navigate to **Configuration ➜ Settings ➜ Octopus Approvals** and check that **Is Enabled** is selected.

## Configuring an approval rule

Navigate to **Deploy ➜ Manage ➜ Approvals ➜ Manage Rules** and select **Add Approval Rule**. Each rule includes the following settings:

- **Name**: A short, memorable, unique name for this approval rule.
- **Description**: An optional description for this approval rule.
- **Enabled**: Turn off this setting to temporarily stop Octopus enforcing the rule. New rules are enabled by default.
- **Scope**: Determines the deployments and runbook runs that need approval. An approval rule can have multiple scopes. See [Scope](#scope).
- **Approval groups**: Who can approve, and how many approvals each group needs.\
  Octopus can also block the deployment creator from approving their own change request. Select **Block approvals by the deployment creator** to enforce this separation of duties. See [Approval groups](#approval-groups).
- **Change request scope**: How Octopus shares change requests across deployments, runbook runs, and tenants. See [Change request scope](#change-request-scope).

### Scope

:::div{.hint}
Octopus version 2027.1 added scoping by tenant and runbook, and the ability to add multiple scopes. Existing approval rules aren't affected. This is rolling out to Octopus Cloud customers now. If you'd like access, contact [support](https://octopus.com/support).
:::

A scope tells Octopus which deployments or runbook runs need approval.

An approval rule can have more than one scope.

To add a scope, select **Add deployment scope** or **Add runbook run scope**. Give the scope a name, then choose which resources the approval rule should apply to. For each field, you can select individual items, tags, or both.

Octopus matches scopes using these rules:

- **Same field**: A scope matches if any of the selected values match. For example, a scope with two environments matches deployments to either environment.
- **Different fields**: All fields must match. For example, a scope with an environment and a tenant only matches deployments of that tenant to that environment.
- **Multiple scopes**: A deployment or runbook run needs approval if it matches any scope.

If you leave a field empty, the scope matches all values for that field. Octopus shows a warning if a scope has no conditions at all, so you can narrow it before saving. Octopus only shows tag sets that apply to the fields in the scope.

#### Example

This approval rule has two deployment scopes:

- **Scope 1**: Matches deployments of projects tagged `Owning Team: Team B` to environments tagged `Environment Tier: Production`.
- **Scope 2**: Matches deployments to environments tagged `Azure Regions: Australia Central East` for tenants tagged `SLA Level: Level 1`.

:::figure
![Scope section of an approval rule showing the two deployment scopes joined by OR](/docs/img/approvals/octopus-approvals/images/approval-rule-scopes-example.png)
:::

A deployment or runbook run needs approval if it meets every condition in at least one scope.

:::figure
![Diagram of the example rule. Scope 1 matches projects tagged Owning Team: Team B and environments tagged Environment Tier: Production. Scope 2 matches environments tagged Azure Regions: Australia Central East and tenants tagged SLA Level: Level 1. A deployment that matches either scope needs approval.](/docs/img/approvals/octopus-approvals/images/approval-scope-matching-multiple-scopes.png)
:::

### Approval groups

:::div{.hint}
Octopus version 2027.1 added approval groups. Existing approval rules aren't affected. This is rolling out to Octopus Cloud customers now. If you'd like access, contact [support](https://octopus.com/support).
:::

An approval group is a set of Octopus teams, individual users, or both. Each group has its own minimum number of approvals. Every group on the rule must reach its minimum before a deployment or runbook run can start.

Use separate groups when you need approval from more than one team. For example, to require one approval from Team A and one from Team B, create a group for each team and set each minimum to 1. Two members of Team A can't approve the change on their own, because Team B's group still needs an approval.

To add a group, select **Add group**. Give the group a name, select the teams and users who can approve, and set how many approvals it needs (between 1 and 100). Any member of a selected team can approve on behalf of the group.

:::figure
![Approval groups section showing Team A and Team B, each needing one approval](/docs/img/approvals/octopus-approvals/images/approval-rule-approval-groups.png)
:::

Each rule also has these options:

- **Block approvals by the deployment creator**: The person who created the deployment or runbook run can't approve their own change request. Use this to enforce separation of duties.
- **Let one approval count toward more than one group/rule**: If someone is in more than one group, or in groups from more than one matching rule, their approval counts toward all of them.

If any approver rejects the change request before every group reaches its minimum, Octopus immediately terminates the task.

### Change request scope

:::div{.hint}
Change request scope is available from Octopus version 2027.0.
:::

Change request scope controls how many change requests Octopus creates, and which executions each one covers.

:::figure
![Change request scope settings for deployments, runbook runs, and tenants](/docs/img/approvals/octopus-approvals/images/approval-rule-change-request-scope.png)
:::

The first setting controls how deployments and runbook runs are approved:

- **Change request per release/runbook snapshot** (default): Octopus creates one change request for each release or runbook snapshot in each environment. Once it's approved, later deployments of that release to that environment use the same change request and don't need approval again. The same applies to runs of a runbook snapshot.
- **Change request per deployment/runbook run**: Octopus creates a new change request for every deployment and runbook run. Redeploying a release or rerunning a runbook snapshot needs a new approval.

The second setting controls how tenanted deployments and runbook runs are approved:

- **Change request per environment** (default): One change request covers every tenant in the same environment.
- **Change request per tenant**: Each tenant has its own change request.

## How it works

Octopus creates a change request for each deployment or runbook run that matches an approval rule. If the change request gets the approvals it needs, the task continues when its change window opens. If someone rejects the change request, Octopus stops the task.

### Change request creation

When a deployment or runbook run matches an approval rule, Octopus checks for an existing change request it can use. If there isn't one, Octopus creates a change request with a reference number in the format `OCT-{number}`, for example `OCT-42`. Octopus then pauses the task and shows the change request status in the task log.

Octopus uses an existing change request if a pending or approved one matches. The rule's [change request scope](#change-request-scope) decides what counts as a match. If the existing change request is already approved, the task continues when its change window opens.

If a deployment or runbook run matches more than one approval rule, Octopus merges the rules:

- **Approval groups**: Octopus combines the approval groups from every matching rule. Each group must reach its minimum before the task can continue.
- **Other settings**: The strictest setting applies. For example, if one rule blocks approvals by the deployment creator and another doesn't, the deployment creator can't approve. In the same way, **Change request per deployment/runbook run** applies over **Change request per release/runbook snapshot**, and **Change request per tenant** applies over **Change request per environment**.

### Change windows

A change window is a scheduled time period when a deployment can run. If a change request is approved but the change window hasn't opened yet, Octopus keeps the task paused. If the change window closes before the deployment runs, Octopus stops the task. This happens whether the change request is approved or still pending.

#### Change window creation

To create a change window, schedule a release for deployment and select **Later** in the **When** section. Then set a start date, start time, and duration.

Octopus checks approval rules when you schedule (queue) the deployment, so approvers can approve or reject it before it starts. This is different from the [Manual Intervention](https://octopus.com/docs/projects/built-in-step-templates/manual-intervention-and-approvals) step, which only runs after the deployment starts.

### Rejection

If any approver rejects the change request, Octopus stops the task immediately. You can't retry a rejected task, but you can create a new deployment of the same release. Octopus creates a new change request for that deployment.

The deployment creator can always reject their own change request, even if they're not an approver. This lets them withdraw a deployment they've queued.

### Approvals for runbooks

A runbook run triggers a change request when it matches a [runbook run scope](#scope) on an approval rule. To require approval for specific runbooks, select them, or their runbook tags, in the **Runbooks** field of the scope.

## Reviewing change requests

Octopus surfaces change requests in several places so approvers can act on them without leaving their current context.

### Approvals

Navigate to **Deploy ➜ Manage ➜ Approvals** to see every change request. The list has three tabs:

- **Needs Approval**: Change requests that still need approvals.
- **Completed**: Change requests that have been approved or rejected.
- **All**: All change requests regardless of state.

Each row shows the change request number as a link. Select it to open the **Review change request** dialog. Here you can see the approval details and approve or reject the change request.

### Tasks page

Navigate to **Tasks** and select the **Needs Approval** tab to see every task waiting for approval. If a task is waiting for Octopus Approvals, its row has a **Review** button.

Select **Review** to see the change request details and approve or reject it.

### Deployment page

When a deployment is waiting for approval, a warning appears at the top of the task page:

> **Approval needed to continue this deployment**
> This deployment is blocked by change request OCT-n and requires approval from N approvers.

Select **Review** to see the change request details and approve or reject it.

### Release page

On a release page, **Progression** lists the deployments to each environment and phase in your lifecycle. If a deployment is waiting for approval, its environment has a **Review** button.

Select **Review** to see the change request details and approve or reject it.

## Permissions

To create, edit, or delete approval rules, you need the **ApprovalRuleAdminister** permission. This permission applies to the whole space and can't be scoped to specific projects or environments. The built-in **Space manager** and **Environment manager** roles include it. Anyone can view approval rules.

You don't need a specific permission to approve or reject a change request. The approval rule controls this. Only users and team members in the matching rule's approval groups can approve or reject.
