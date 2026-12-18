---
layout: src/layouts/Default.astro
pubDate: 2026-10-26
modDate: 2026-10-26
title: Octopus Cloud support user
sidebarLabel: Octopus Cloud support user
navTitle: Octopus Cloud support user
navOrder: 16
description: How and when Octopus support creates a temporary support user on your Octopus Cloud instance, what it can access, and how its actions are audited.
subject: Octopus Cloud, support user, Octopus Administrators, permissions, audit logs, customer support
type: concept
audience: [admin]
image:
imageAlt:
---

A support user is an account that can be created by a support or engineering team member at Octopus to directly access an Octopus Cloud instance. This account is a member of the **Octopus Administrators** team and treated as a full system administrator.

:::div{.hint}
**Octopus Administrators team vs. Octopus Managers team**

The **Octopus Managers** team is the highest level of access that can be granted to a cloud user.

The **Octopus Administrators** team is the same team that the **octoadmin** service account belongs to. It differs from the **Octopus Managers** team in that it can also access system configuration settings related to the infrastructure and hosting of the instance.

Learn more about [Octopus Cloud permissions](/docs/octopus-cloud/permissions).
:::

## When is a support user created

When investigating a support request, we may ask for your permission to create a temporary support user on your instance. This allows our engineers to investigate issues within the context of your specific environment, helping us diagnose complex problems more accurately and reducing the time and effort required from you.

The support user is automatically removed from your instance after 60 minutes of inactivity. As Octopus support works closely with our engineering team, there may be times where more than one support user is created for a support request.

It's Octopus policy for any Octopus staff to receive explicit approval from a customer before creating a support user.

:::div{.hint}
**Exceptions to this policy**

As Octopus is responsible for maintaining cloud instances and their underlying infrastructure, there are certain cases where we may need to create a support user where explicit approval has not been requested. These may include:

- Responding to an instance outage where access is necessary to restore availability.
- Investigating or responding to a security incident.
- Investigating a potential breach of the [Octopus Customer Agreement](https://octopus.com/legal/customer-agreement) where access is necessary.
- Investigating a potential breach of applicable law where access is necessary, or complying with a lawful request.

Where appropriate, we will contact you to provide information around the reason a support user was created and what actions were taken.

:::

## What can a support user access on your instance

As a member of the **Octopus Administrators** team, the support user has permission to view, modify, and delete most resources across all spaces on your instance. Because these permissions differ from those of your users, we can't reliably reproduce issues related to restricted user permissions. If your issue relates to permissions, see our guide on [troubleshooting permissions](/docs/security/users-and-teams/user-roles#UserRoles-TroubleshootingPermissions).

Although a support user has administrative permissions, Octopus engineers are expected to limit their activities to those necessary to investigate or resolve the issue for which access was granted.

The support user can't view [sensitive values](/docs/security/data-encryption) such as passwords, sensitive variable values, or API keys.

## Support users are audited

Just like any user on your instance, any change actions are recorded and visible in the audit logs. Furthermore, Octopus staff will only make changes to resources on your instance if instructed to for the purpose of testing a reported issue, or if a configuration change is required to restore access to the instance. In either case, the actions will be recorded in the [audit logs](/docs/security/users-and-teams/auditing).

Audit entries for support users include the following:

- The creation and deletion event for the support user
- The staff email address associated with the support agent that created the support user. The email address follows a first name last name pattern and will always use the `@octopus.com` domain, for example, `first.last@octopus.com`.
- Any resources on your instance the support user creates, edits, or deletes.
- Any other user action that would typically be recorded in the audit logs.
