---
layout: src/layouts/Default.astro
pubDate: 2023-09-27
modDate: 2026-12-21
title: Using OpenID Connect in Octopus with other issuers
description: How to use OpenID Connect to interact with Octopus using other issuers
icon: fa-brands fa-openid
navOrder: 30
hideInThisSection: true
---

Octopus supports using OpenID Connect for any external system that can issue a signed OIDC token which can be validated anonymously via an HTTPS endpoint.

:::div{.hint}
Using OIDC to access the Octopus API is only supported for service accounts, to access the API for a user account please use [an API key](/docs/api/authentication/create-an-api-key).
:::

## Configuring an OIDC identity

The first step is to create an OIDC identity for your issuer to access the Octopus API.

1. Go to Configuration -> Users and either create a new service account or locate an existing one.
2. Open the OpenID Connect section.
3. Click the New OIDC Identity button.
4. Select Other Issuer as the issuer type.
5. Enter the URL of the identity. Octopus uses OpenID Configuration Discovery to validate the OIDC token provided by the issuer.
   1. The issuer URL must be HTTPS.
   2. The URL should be the base where the OIDC Discovery endpoint (`/.well-known/openid-configuration`) endpoint can be found. For example if the discovery endpoint is `https://my-oidc-issuer.com/.well-known/openid-configuration` then the issuer should be set to `https://my-oidc-issuer.com`.
6. Enter the subject of the identity. This must match the subject that is provided in the OIDC token and is *case-sensitive*, wildcards for matching multiple characters `*` and single characters `?` can be used. The format of the subject will differ by issuer, please consult your OIDC issuers documentation.
7. Optionally enter a custom audience of the identity if required. See [Custom audience](#custom-audience) for when to use one.
8. Click Save.

:::div{.hint}
Multiple OIDC identities can be added for a service account.
:::

:::figure
![OIDC Identity for other issuer](/docs/img/octopus-rest-api/images/oidc-identity-other-issuer.png 'width=500')
:::

## OpenID discovery endpoints

Octopus uses [OpenID Configuration Discovery](https://openid.net/specs/openid-connect-discovery-1_0.html) to validate the OIDC token provided by the issuer.

The issuer must provide an anonymously accessible endpoint `/well-known/openid-configuration` which meets the following specifications:

- The URL must be secure i.e. it must use HTTPS.
- The response must contain the `jwks_uri` property, which must be a URL.

The `jwks_uri` endpoint must be an anonymously accessible endpoint which meets the following specifications:

- The URL must be secure i.e. it must use HTTPS.
- The response must contain a set of signing keys in the [JWK specification](https://datatracker.ietf.org/doc/html/rfc7517) which can be used to validate the OIDC token from the issuer.

## Exchanging an OIDC token for an Octopus access token {#OidcOtherIssuers-TokenExchange}

To exchange the issuers OIDC token for an Octopus access token, a request can be made to a anonymously accessible endpoint in the Octopus Server.

Octopus Server exposes a [OpenID Configuration Discovery](https://openid.net/specs/openid-connect-discovery-1_0.html) at `/.well-known/openid-configuration`. The response from this endpoint will contain a `token_endpoint` which can be used to perform the exchange.

The token exchange endpoint uses the [OAuth 2.0 Token Exchange](https://www.rfc-editor.org/rfc/rfc8693) specification:

| Property       | Value                                                     |
| -------------- | --------------------------------------------------------- |
| HTTP Method    | POST                                                      |
| Authentication | None                                                      |
| Content-Type   | `application/x-www-form-urlencoded` or `application/json` |

A request to the endpoint requires the following properties:

| Property             | Value                                                             |
| -------------------- | ----------------------------------------------------------------- |
| `grant_type`         | Must be set to `urn:ietf:params:oauth:grant-type:token-exchange`. |
| `audience`           | The id of the service account to exchange the OIDC token for. This is always the service account id (a GUID), even if the OIDC identity uses a [custom audience](#custom-audience). |
| `subject_token_type` | Must be set to `urn:ietf:params:oauth:token-type:jwt`.            |
| `subject_token`      | The signed OIDC token from the issuer.                            |

:::div{.hint}
The request `audience` property and the `aud` claim in the OIDC token are different values. The request `audience` tells Octopus which service account to issue an access token for. The `aud` claim is part of the OIDC token in `subject_token`, and Octopus checks it against the audience on the OIDC identity. Don't add an `aud` property to the request body.
:::

For example, using `application/json`:

```http
POST /token/v1 HTTP/1.1
Host: my.octopus.app
Content-Type: application/json

{
  "grant_type": "urn:ietf:params:oauth:grant-type:token-exchange",
  "audience": "863b4b7d-6308-456e-8375-8d9270e9be44",
  "subject_token_type": "urn:ietf:params:oauth:token-type:jwt",
  "subject_token": "eyJhbGciOiJSUzI1NiIs..."
}
```

If the request is successful, the response will contain the following properties:

| Property            | Value                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| `access_token`      | The Octopus access token which can be used to authenticate API requests.                                    |
| `token_type`        | A string representing how the token should be passed to API request. This will always be set to `Bearer`.   |
| `issued_token_type` | The type of token being issued. This will always be set to `urn:ietf:params:oauth:token-type:access_token`. |
| `expires_in`        | The number of seconds until the token expires.                                                              |

If the request is not successful, the response will contain the following properties:

| Property            | Value                                                            |
| ------------------- | ---------------------------------------------------------------- |
| `error`             | The type of error. This will always be set to `invalid_request`. |
| `error_description` | A description of the error.                                      |

### `subject_token`

The OIDC token must conform to the [JSON Web Token](https://datatracker.ietf.org/doc/html/rfc7519) standard and contain the following claims:

| Claim | Value                                                                                                                                                                      | Example                              |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `iss` | The issuer of the token. This must match exactly the issuer on the OIDC identity.                                                                                          | <https://my-oidc.issuer.com>         |
| `sub` | The subject of the token. This must match exactly the subject on the OIDC identity.                                                                                        | scope:a-scope-to-restrict-the-usage  |
| `aud` | The audience of the token. This must match exactly the audience on the OIDC identity. This is the id of the service account, or the [custom audience](#custom-audience) if one is set on the OIDC identity. | 863b4b7d-6308-456e-8375-8d9270e9be44 |
| `exp` | The expiration time of the token. The token must not be expired.                                                                                                           | 1632493567                           |

The OIDC token must be signed by the issuer, with the signature included as part of the token payload.

## Using the access token in API requests

To use the access token as authentication for a request to the Octopus API, it must be included in the `Authorization` header using the `Bearer scheme`:

```text
Authorization: Bearer {the-access-token-obtained-from-octopus}
```

## Custom audience

Some issuers may not be able to generate an OIDC token with the id of the Octopus service account set in the audience (`aud`) field. Examples of this include when connecting to Octopus from a custom application running in Azure.

When configuring an OIDC identity for another issuer, the audience can be set to a custom string. Click the edit icon next to the Audience field to do this.

:::figure
![OIDC Identity with custom audience](/docs/img/octopus-rest-api/images/oidc-identity-other-issuer-custom-audience.png 'width=500')
:::

A custom audience only changes the `aud` claim that Octopus expects in the OIDC token. It doesn't change the token exchange request. Set the `audience` property in the request to the id of the service account, not the custom audience.

| Where                                       | Value                                         |
| ------------------------------------------- | --------------------------------------------- |
| Audience on the OIDC identity               | `api://my-app`                                |
| `aud` claim in the OIDC token               | `api://my-app`                                |
| `audience` property in the exchange request | `863b4b7d-6308-456e-8375-8d9270e9be44` (the service account id) |

:::div{.hint}
The OIDC token should contain a single `aud` value that matches the custom audience exactly.
:::

## Troubleshooting the token exchange

| Error | Cause | Fix |
| ----- | ----- | --- |
| `The audience is not a valid service account identifier.` | The request `audience` property is not a service account id. This often happens when the custom audience is used in the request. | Set the request `audience` property to the id of the service account. |
| `The Audience field is required.` | The request has no `audience` property, for example because it uses `aud` instead. | Rename `aud` to `audience` in the request body, and set it to the id of the service account. |
| `Could not find matching identity for presented assertions. Assertions - Issuer: '...', Subject: '...', Audience: '...'` | The `iss`, `sub` or `aud` claims in the OIDC token don't match any OIDC identity on the service account. The `Audience` in this message is the `aud` claim from the token, not the request `audience` property. | Compare each value in the message with the issuer, subject and audience on the OIDC identity. All three must match exactly. |

When the `audience` property is missing, the error is returned in a different format to other token exchange errors. It contains `ErrorMessage` and `Errors` properties instead of `error` and `error_description`.

## Older Versions

- Support for wildcards when matching a subject was added in Octopus 2024.1.
