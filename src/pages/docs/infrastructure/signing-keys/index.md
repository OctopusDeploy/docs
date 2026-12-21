---
layout: src/layouts/Default.astro
pubDate: 2023-11-01
modDate: 2026-12-21
title: Signing Keys
description: Signing keys used for OpenID Connect authentication
navOrder: 40
hideInThisSection: true
---

Octopus uses a signing key to sign the tokens it generates as part of OpenID Connect (OIDC) authentication flows — including [GitHub Connections](/docs/projects/version-control/github) and [OIDC accounts](/docs/infrastructure/accounts/openid-connect) used to authenticate with cloud providers. Services that need to validate these tokens fetch the public key from your Octopus instance's OIDC discovery endpoint.

Your public keys can either be hosted by your Octopus instance or at a separate location you manage.

## Internally hosted

When using internally hosted public keys, your Octopus instance hosts and manages them automatically. Octopus rotates and revokes keys according to your configured preferences, and tokens use your instance's [issuer URL](/docs/infrastructure/accounts/openid-connect#issuer-url) as the issuer. By default, this is your Server URI.

This is the right choice for **Octopus Cloud instances** and **self-hosted instances that are accessible from the internet**. Any service validating your tokens can reach the OIDC discovery endpoint on your instance directly.

Ensure your instance is accessible at the address used as its issuer URL.

Octopus Cloud instances always use internally hosted keys, and their OIDC Issuer URL can't be changed.

## Externally hosted

External hosting is for **self-hosted instances on private or isolated networks** that are not reachable from the internet. Services like the Octopus GitHub app or cloud providers need to fetch your public keys to validate tokens - if they can't reach your instance directly, you need to host those keys somewhere they can.

When externally hosting, Octopus generates a ZIP file containing your OIDC discovery document and public key set. During the export, you will be prompted to update the **OIDC Issuer URL** setting, which you must set to the publicly-accessible location at which you will host the contents of the signing keys ZIP file. Octopus uses this URL as the issuer in tokens it generates, and external services fetch keys from there instead of from your instance.

:::figure
![Signing Key Config](/docs/img/infrastructure/signing-keys/signing-key-config.png)
:::

:::div{.hint}
Once the OIDC Issuer URL is set, Octopus uses it as the issuer whether you use internal or external hosting. With internal hosting, you can set it to publish the OIDC endpoints on a different hostname from your Server URI. If it's empty, Octopus uses your Server URI or first listen prefix.

You can change it under **Configuration ➜ Settings ➜ Authentication ➜ OIDC Issuer URL**, or with `octopus.server configure --oidcIssuerUrl`. To learn more, see [Use a different issuer URL](/docs/infrastructure/accounts/openid-connect#use-a-different-issuer-url).
:::

:::div{.warning}
External hosting requires manual key rotation and adds operational overhead. Only use it when your instance is not publicly accessible and internal hosting isn't an option.
:::

### Network access

Services that check Octopus tokens need to fetch two files from your OIDC Issuer URL:

- The discovery document at `{Issuer URL}/.well-known/openid-configuration`
- The public key set at the `jwks_uri` listed in the discovery document

Your host must accept anonymous HTTPS GET requests to these files. The Octopus GitHub App fetches them from `172.182.208.68` (see [GitHub Allow List](/docs/projects/version-control/github#github-allow-list)). Cloud providers use their own IP addresses.

Firewalls, WAFs, load balancers, CDNs, and storage access policies can all block these requests.

**To test access from outside your network:**

```bash
curl -i https://<issuer-url>/.well-known/openid-configuration
```

This should return a 200 status code. If requests fail, check the logs for whatever sits in front of your host (WAF, load balancer, CDN), not just your web server logs. Requests may be blocked before they reach your web server.

### Rotating externally hosted keys

Externally hosted keys must be rotated manually. Clicking **Rotate** downloads a new ZIP file with an updated key set. Upload the contents to your hosting provider, then Octopus polls the OIDC Issuer URL for the new keys. Once it confirms the new keys are available, it starts signing tokens with the new key.

:::div{.info}
The new key set includes your previous active key, so existing OIDC integrations continue to work while you complete the rotation. Octopus only starts signing with the new key after confirming it's available at the issuer URL.
:::

Support for manually managing signing keys was added in **2026.2**.
