---
layout: src/layouts/Default.astro
pubDate: 2023-01-01
modDate: 2026-12-07
title: Assigning a team to a tenant
icon: fa-solid fa-arrow-pointer
description: This part of the guide demonstrates scoping an Octopus Team to a Tenant
navOrder: 30
hideInThisSectionHeader: true
---

The Octo Pet Shop application has two development teams (Avengers and Radical) that are concurrently developing features for the application.  Scoping the team to their specific tenant will ensure they can only deploy to their dedicated infrastructure.

## Scoping a team to a tenant

Once you've created your team, click on the **User Roles** tab.

:::figure
![The User Roles tab of the Team Avengers team](/docs/img/tenants/guides/multi-tenant-teams/images/octopus-teams-avenger.png)
:::

Click on **Include User Role** then select the role to include for the team.  After the role has been selected, click on **Define scope**

:::figure
![Selecting a user role to include for the team](/docs/img/tenants/guides/multi-tenant-teams/images/octopus-teams-roles.png)
:::

Select the tenant and click **Apply**

:::figure
![Scoping a user role to the OctoPetShop-Team-Avengers tenant](/docs/img/tenants/guides/multi-tenant-teams/images/octopus-teams-role-tenant.png)
:::

This configures the team with `Release Creator` and `Project Deployer` permissions to any project with the Tenant `OctoPetShop-Team-Avengers`.

:::div{.hint}
The team's access follows the tenant's project connections. If you later connect `OctoPetShop-Team-Avengers` to another project, the team can view and edit that project and create releases in it straight away. Deployments stay limited to the `OctoPetShop-Team-Avengers` tenant. For details, see [Project, project group, and tenant scopes](/docs/security/users-and-teams/#restricting-project-and-project-group-access).
:::

:::figure
![The team's user roles scoped to the OctoPetShop-Team-Avengers tenant](/docs/img/tenants/guides/multi-tenant-teams/images/octopus-teams-userroles.png)
:::

<span><a class="button btn-secondary" href="/docs/tenants/guides/multi-tenant-teams/creating-new-tenants">Previous</a></span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span><a class="button btn-success" href="/docs/tenants/guides/multi-tenant-teams/deploying-team-tenant">Next</a></span>
