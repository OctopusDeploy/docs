---
layout: src/layouts/Default.astro
pubDate: 2023-09-22
modDate: 2026-12-21
title: OpenID Connect 
description: How to customize the Subject Claim for OpenID Connect authentication
navOrder: 70
---

## Configuration

:::div{.info}
If you are using Octopus Cloud, you will not need to do anything to expose the instance to the public internet, this is already configured for you.
:::

To use federated credentials, your Octopus instance will need to have two anonymous URLs exposed to the public internet.

- `https://server-host/.well-known/openid-configuration`
- `https://server-host/.well-known/jwks`

These must be exposed with anonymous access on HTTPS. Without this, the OpenID Connect protocol will not be able to complete the authentication flow.

The hostname of the URL that these two endpoints are available on must either be configured under **Configuration->Nodes->Server Uri** or set as the first ListenPrefix in the server configuration.

:::div{.warning}
**Don't change your Server URI just for OpenID Connect**

The Server URI is the main address of your Octopus Server. It's the default URL for the Octopus Web Portal, and Octopus uses it wherever it needs to link back to your instance. This includes the `Octopus.Web.ServerUri` system variable, the `ServerUri` field in subscription webhook payloads, and links from integrations like Jira. In a high availability cluster, it's usually the address of your load balancer.

If you point the Server URI at a hostname that only exposes the OpenID Connect endpoints, these links and integrations will use an address that can't reach the Octopus Web Portal.

To publish the OpenID Connect endpoints on a different hostname, set **OIDC Issuer URL** under **Configuration ➜ Settings ➜ Authentication** instead. Octopus uses this as the issuer and leaves your Server URI as it is. To learn more, see [Signing Keys](/docs/infrastructure/signing-keys).
:::

## Authenticating using OpenID Connect with third party services and tools

If you have a third-party service or tool that supports OpenID Connect, you can add any OIDC account variable into your projects variable set and use the `[account name].OpenIdConnect.Jwt` variable to get access to the request token that can be used for authenticating. The JWT for the account on a step or the target is available in the `Octopus.OpenIdConnect.Jwt` variable.

## Subject Keys {#subject-keys}

When using OpenID Connect to authenticate to with external services, the Subject claim can have its contents customized.

This allows you to grant resource access at a fine or coarse grained level in your Cloud host, depending on your requirements.

The subject can be modified for the three different uses within Octopus:

- [Deployments and Runbooks](#deployments-and-runbooks)
- [Health Checks](#health-checks)
- [Account Test](#account-test)
- [Feeds](#feeds)

### Subject key parts

- Only the requested keys for a **Subject** claim will be included in the generated **Subject** claim.
- Any Octopus resource types included in the **Subject** claim will use the slug value for the Octopus resource. The slug value is generated from the name of the Octopus resource when it was created, and it can be edited on the edit page of the resource type.
- If a requested key has no value (for example, **Tenant** on an untenanted deployment, or **Runbook** on a deployment), both the key and the value are dropped from the **Subject** claim.
- The **Subject** claim parts will always be in the following order:
  - **Space**
  - **Project**
  - **Project Group**
  - **Runbook**
  - **Tenant**
  - **Environment**
  - **Target**
  - **Account**
  - **Type**
  - **Feed**

## Deployments and Runbooks {#deployments-and-runbooks}

The **Subject** claim for a deployment or a runbook supports the following parts:

- **Space** slug
- **Project** slug
- **Project Group** slug
- **Runbook** slug
- **Tenant** slug
- **Environment** slug
- **Account** slug
- **Type**

The default keys for a deployment and runbook are **Space**, **Project**, **Tenant**, and **Environment**. For a tenanted deployment, this produces `space:[space-slug]:project:[project-slug]:tenant:[tenant-slug]:environment:[environment-slug]`. For an untenanted deployment, the **Tenant** segment is dropped, giving `space:[space-slug]:project:[project-slug]:environment:[environment-slug]`.

The value for the type is either `deployment` or `runbook`.

When changing the **Subject** claim format for a deployment and runbook, the runbook value will not be included (if specified) when running a deployment.

For example, in the **Default** space, you have a project called **Deploy Web App**, and a runbook called **Restart**. If you set the **Subject** claim format to `space`, `project`, `runbook` and `type`, when running a deployment the **Subject** claim will be `space:default:project:deploy-web-app:type:deployment`, and for the run of the runbook the **Subject** claim would be `space:default:project:deploy-web-app:runbook:restart:type:runbook`.
This is using the default generated slug values for the space, project, and runbook.

:::div{.warning}
Make sure your cloud provider's trust policy matches the **Subject** your deployments actually produce (tenanted or untenanted, deployment or runbook), not just the keys you selected.
:::

## Health Checks {#health-checks}

The Health Check **Subject** claim supports the **Space** slug, the **Account** slug, the **Target** slug and the **Type**

The default format for a health check is `space:[space-slug]:target:[target-slug]:account:[account-slug]`.

The value for the type is `health`.

## Account Test {#account-test}

The Account Test **Subject** claim supports the **Space** slug, the **Account** slug and the **Type**

The default format for an account test is `space:[space-slug]:account:[account-slug]`.

## Feeds {#feeds}

The Feed **Subject** claim supports the **Space** slug and the **Feed** slug. This subject is the same across runbooks, deployments, release creation and feed searches.

The default format for feeds is `space:[space-slug]:feed:[feed-slug]`.

## Context specific value claims {#context-specific-value-claims}

In addition to the customizable subject claim, the JWT token will also include specific single-value claims for the deployment or runbook execution.
Each of these claims will be prefixed with `https://octopus.com/claims/` and will represent all the values that can be included in the subject configuration.

```json
{
  "aud": "api://default",
  "iss": "https://example.octopus.app/",
  "exp": 1234567890,
  "iat": 1234567890,
  "nbf": 1234567890,
  "jti": "abc",
  "https://octopus.com/claims/space": "space-slug",
  "https://octopus.com/claims/project": "project-slug",
  "https://octopus.com/claims/runbook": "runbook-slug", // only on a runbook run
  "https://octopus.com/claims/projectgroup": "project-group-slug",
  "https://octopus.com/claims/environment": "environment-slug",
  "https://octopus.com/claims/tenant": "tenant-slug",
  "https://octopus.com/claims/type": "deployment", // or runbook for a runbook run
  "https://octopus.com/claims/account": "account-slug",
  "sub": "space:[space-slug]:project:[project-slug]:environment:[environment-slug]" // tenant segment dropped because this example is untenanted
}
```

:::div{.hint}
These namespaced claims are only available in **Octopus 2026.1**.
:::
