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
If you are using Octopus Cloud, you will not need to do anything to expose the instance to the public internet, this is already configured for you. Your issuer URL is always your instance URL, for example `https://your-instance.octopus.app`, and can't be changed.
:::

To use federated credentials, your Octopus instance will need to have two anonymous URLs exposed to the public internet.

- `https://<issuer-url>/.well-known/openid-configuration`
- `https://<issuer-url>/.well-known/jwks`

These must be exposed with anonymous access on HTTPS. Without this, the OpenID Connect protocol will not be able to complete the authentication flow.

### Issuer URL {#issuer-url}

Octopus uses the first of these that's set as the issuer URL:

1. **OIDC Issuer URL** under **Configuration ➜ Settings ➜ Authentication**
2. **Server Uri** under **Configuration ➜ Nodes**
3. The first listen prefix in your server configuration, preferring prefixes that use HTTPS and aren't `localhost`

Cloud providers fetch the two endpoints from the issuer URL, so it must be reachable from them. Octopus also uses the issuer URL, without `https://`, as the default audience.

### Use a different issuer URL {#use-a-different-issuer-url}

If your Server URI isn't reachable from the internet, set the OIDC Issuer URL to a public hostname that routes the two endpoints to your Octopus Server. You can set it in the Octopus Web Portal or from the command line:

- **Octopus Web Portal:** Go to **Configuration ➜ Settings ➜ Authentication** and set **OIDC Issuer URL**. Requires Octopus Server **2026.2.9194** or later.
- **Command line:** Run `octopus.server configure --oidcIssuerUrl="https://oidc.example.com"`. Requires Octopus Server **2024.1.12719** or later.

:::div{.warning}
Don't change your Server URI just to expose these endpoints. Octopus uses it to link back to your instance, so it must reach the Octopus Web Portal.
:::

If your Octopus Server can't be reached from the internet at all, you can host the endpoints yourself instead. To learn more, see [externally hosted signing keys](/docs/infrastructure/signing-keys#externally-hosted).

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
