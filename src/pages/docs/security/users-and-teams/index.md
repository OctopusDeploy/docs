---
layout: src/layouts/Default.astro
pubDate: 2023-01-01
modDate: 2026-12-07
title: Users and teams
description: Octopus users can be organized in to teams and given various permissions via roles based security.  Teams can be further restricted to specific projects, environments and more.
navOrder: 60
---

Octopus Deploy provides the most value when it is used by your whole team. Developers and testers might be allowed to deploy specific projects to pre-production environments, but not production environments. Stakeholders might be permitted to view certain projects, but not modify or deploy them. To support these scenarios, Octopus supports a permissions system based around the concept of **Teams**.

[Getting Started - Users, Roles & Teams](https://www.youtube.com/watch?v=f_JPU7sAE8M)

You can manage users and teams in the Octopus Web Portal:

- For users, navigate to **Configuration ➜ Users**.
- For teams, navigate to **Configuration ➜ Teams**.

:::figure
![The Teams page under Configuration](/docs/img/security/users-and-teams/images/teams.png)
:::

## User and service accounts

**User accounts** are allowed to use both the Octopus Web Portal and the Octopus API, and can authenticate with a username and password, [Active Directory credentials](/docs/security/authentication/active-directory/), or an [Octopus API key](/docs/api/authentication/create-an-api-key).

[Service accounts](/docs/security/users-and-teams/service-accounts/) are **API-only accounts** that should be used for automated services that integrate with Octopus Deploy, and can only authenticate with an [Octopus API key](/docs/api/authentication/create-an-api-key/). For more information refer to [Service accounts](/docs/security/users-and-teams/service-accounts).

:::div{.success}
You should create a different User account for each person that will use Octopus Deploy. You should create a different [Service account](/docs/security/users-and-teams/service-accounts) for each service that will integrate with Octopus Deploy.
:::

### User API Key Management

There are some things to be aware of when deleting or disabling an Octopus User:

- If a User account is deleted, any associated API keys will also be deleted and stop functioning.
- API keys cannot be transferred between Users, so if an in-use key has its associated User account deleted, that API key will no longer function, and a new API key from an active User would need to be created and used.
- Additionally, any scripts that reference a deleted API key need to be updated to a new API key.
- A disabled user's API keys will not function. Any attempt to use them will throw a `401 unauthorized error` and require the User to be re-enabled.

## Inviting users {#inviting-users}

:::div{.warning}
This feature is being deprecated for Cloud users. You can follow these instructions to invite users to your [Octopus Cloud instance](/docs/getting-started/managing-octopus-subscriptions/#user-access).
:::
To streamline the process of adding multiple users you can use the **User invites** feature to generate one or more unique registration codes bound to one or more existing teams. These links can then be issued to users so that they can register their own details and be given automatic permissions for the team(s) the codes are bound to.

:::figure
![The User invites feature](/docs/img/security/users-and-teams/images/user-invites.png)
:::

:::div{.hint}
Prior to version 4.0 this feature was accessed via the **Invite users** button on the **Users** page
:::

In the example above, we are generating codes for the **Octopus Administrators** team, so anyone who uses one of the codes will automatically join that team when they have completed registration.

:::div{.warning}
Invite codes are only valid for 48-hours after being generated, so make sure you issue them quickly before the expire.
:::

## Creating teams {#create-teams}

Creating teams lets you assign the same roles to groups of users. Users can be added to or removed from multiple teams, making it easier to manage permissions for specific users and teams. You can create new teams by using the **Add Team** button.

For example, we can create a team that gives Anne and Bob access to view projects and deploy them to pre-production environments by assigning the role **Project deployer** to the team.

We limit which projects and environments these permissions apply to by adding specific projects and environments to the team.

:::figure
![A team scoped to specific projects and environments](/docs/img/security/users-and-teams/images/devdeployerteam.png)
:::

### Project, project group, and tenant scopes {#restricting-project-and-project-group-access}

The projects a scoped role reaches come from three scopes: **Projects**, **Project Groups**, and **Tenants**. Understanding how they combine lets you predict exactly which projects a team can see and change, so a role doesn't reach more projects than you intended.

Within a single scoped role, the **Projects** and **Project Groups** scopes add together. The role applies to every project in the **Projects** scope, plus every project in each group in the **Project Groups** scope.

How the **Tenants** scope combines with them depends on the permission:

- **Project-level permissions** gain access through the tenant. For these permissions, the role also applies to every project that each tenant in the **Tenants** scope is connected to. These are `ProjectView`, `ProjectEdit`, `ProjectDelete`, `ProcessView`, `ProcessEdit`, `ReleaseView`, `ReleaseCreate`, `ReleaseEdit`, `ReleaseDelete`, `RunbookView`, `RunbookEdit`, `RunbookSnapshotCreate`, `FeatureToggleEdit`, and `DeployedResourceAdminister`.
- **Tenant-specific permissions** must match both scopes. For these permissions, the tenant scope narrows the project scope rather than adding to it. A role scoped to Project1 and Tenant1 can only deploy Project1 to Tenant1. This covers permissions such as `DeploymentCreate`, `RunbookRunCreate`, `TenantView`, `TenantEdit`, and the variable permissions.

So a tenant scope isn't a filter on the projects you've selected. Adding a tenant to a role that's already scoped to one project lets that role view and edit every other project the tenant is connected to, and create releases in them, even though it can't deploy those projects.

The **Environments** scope narrows the role independently: a role scoped to Production can only deploy to Production, whichever projects it reaches.

Projects reached through a tenant are worked out from the tenant's current connections each time permissions are checked. Connecting a scoped tenant to another project immediately gives the role access to that project too. Each role on a team is evaluated separately, so the scopes of one role never widen or narrow another.

Consider the following project structure, where Tenant1 is connected to Project2 and Project4:

| Project Groups | Projects                     |
| -------------- | ---------------------------- |
| GroupA         | Project1, Project2, Project3 |
| GroupB         | Project4, Project5           |

The following table shows which projects a role reaches with project-level permissions, such as `ProjectView` and `ReleaseCreate`, for different combinations of scopes:

| `Project Groups` | `Projects` | `Tenants` | Result                                              |
| ---------------- | ---------- | --------- | --------------------------------------------------- |
| `Empty`          | `Empty`    | `Empty`   | Project1, Project2, Project3, Project4 and Project5 |
| `Empty`          | Project1   | `Empty`   | Project1                                            |
| GroupB           | `Empty`    | `Empty`   | Project4 and Project5                               |
| GroupA           | Project5   | `Empty`   | Project1, Project2, Project3 and Project5           |
| GroupB           | Project4   | `Empty`   | Project4 and Project5                               |
| `Empty`          | `Empty`    | Tenant1   | Project2 and Project4                               |
| `Empty`          | Project1   | Tenant1   | Project1, Project2 and Project4                     |

With the same scopes, tenant-specific permissions such as `DeploymentCreate` reach far less. Scoped to Project1 and Tenant1, the role can't deploy anything, because Tenant1 isn't connected to Project1.

When a team should edit one project and deploy it to one tenant, scope the editing role, such as **Project Lead**, by project only, and scope the deploying role, such as **Deployment Creator**, by project and tenant. The team can then edit and create releases only in that project. Deployment Creator includes view permissions such as `ProjectView`, so the team can still view the other projects the tenant is connected to. To stop that, connect the tenant only to the projects the team should see.

## Roles

Team members can be assigned the following roles:

- **Project viewer**:
  View a project's dashboard, releases, deployments, runbooks, runbook snapshots, and tenants.
- **Project contributor**:
  Project viewer, plus: editing projects, deployment processes, variables, triggers, and runbooks.
- **Project lead**:
  Project contributor, plus: creating releases (but not deploying them).
- **Project deployer**:
  Project contributor, plus: deploying releases and running runbooks (but not creating releases).
- **Environment viewer**:
  View environments, deployment targets, workers, proxies, accounts, and machine policies, but not edit them.
- **Environment manager**:
  Create, edit, and delete environments, deployment targets, workers, accounts, proxies, and machine policies.

Note that project leads can create releases but not deploy them, while project deployers can deploy releases but not create them - this allows you assign these permissions independently. If you need members to be able to both create and deploy releases, you can add both roles.

The roles assigned by a team can be scoped by project, project group, environment, or tenant. To learn how these scopes combine, see [Project, project group, and tenant scopes](#restricting-project-and-project-group-access).

:::div{.hint}
You can learn more about User Roles in our [documentation](/docs/security/users-and-teams/user-roles).
:::

## System teams

Octopus Deploy comes with several built-in teams.

The **Everyone** team always contains all users, but you can assign different roles to members of this Team (for example, you might allow everyone to view all projects and environments, but not edit anything). Out of the box, **Everyone** members can do nothing.

The second team is **Octopus Administrators.** Members of this team have permission to configure system level concerns of Octopus. You can add or remove members from this team. We recommend only adding a few key users to this team.

The third team is **Octopus Managers.** That can manage a smaller subset of system-level functions reserved. You can also add or remove members from this team. We recommend adding users to this team who should be able to manage teams and other top-level things in Octopus, but not be able to change how Octopus is hosted.

The fourth team is **Space Managers** Members of this team can do everything in a given space. Out of the box the initial user added to  **Octopus Administrators** is also added as a **Space Manager**. If you do not need granular access for what users need to do with Octopus relating to Projects, Tenants, Environments you can add them as **Space Managers**.
