---
layout: src/layouts/Default.astro
pubDate: 2023-01-01
modDate: 2026-12-03
title: Compatibility
description: Backward compatibility between Octopus Server and related components
navOrder: 190
---

## Octopus Server compatibility

The table below outlines the backward compatibility between Octopus Server and related components

| Octopus Server    | Octopus.Client & Octopus CLI (octo) | Calamari         | Tentacle      | TeamCity Plugin  | Octopus CLI (octopus) |
| --------------    | ----------------------------------- | ------------     | ------------  | ---------------  | --------------------- |
| 3.2               | 3.2                                 | 3.0 ➜ latest     | 3.2           |                  |                       |
| 3.3               | 3.3 ➜ 4.30.3                        | 3.3              | 3.0 ➜ latest  | 3.3 ➜ latest     |                       |
| 3.4               | 3.3 ➜ 4.30.3                        | 3.4              | 3.0 ➜ latest  | 3.3 ➜latest      |                       |
| 3.5 ➜ 2018.2      | 3.3 ➜ 4.30.3                        | 3.5 ➜ latest     | 3.0 ➜ latest  | 3.3 ➜ latest     |                       |
| 2018.2 ➜ 2018.12  | 4.30.7 ➜ 4.47.0                     | 3.5 ➜ latest     | 3.0 ➜ latest  | 3.3 ➜ latest     |                       |
| 2019.1*           | 5.0.0 ➜ 5.2.7                       | 3.5 ➜ latest     | 4.0 ➜ latest  | 5.0 ➜ latest     |                       |
| 2019.2* ➜ latest  | 6.0.0 ➜ latest                      | 3.5 ➜ latest     | 4.0 ➜ latest  | 5.0 ➜ latest     |                       |
| 2022.4* ➜ latest  | 6.0.0 ➜ latest                      | 3.5 ➜ latest     | 4.0 ➜ latest  | 5.0 ➜ latest     | 2.0 ➜ latest          |

### **&ast; Partial forward compatibility**

Older versions of some libraries and plugins *may* work with **2019.1** and higher *only if* the [default space](https://oc.to/default-space) is enabled and such integrations are only used against that space. To make use of other spaces, please upgrade.

However, **2019.1** also carries some breaking changes to the API so care must be taken when upgrading from a prior version that existing integrations are not affected. There is a comprehensive rundown of these changes available in our [downloads section](https://octopus.com/downloads/compare?from=2018.12.1&to=2019.1.0).

The table below outlines partially forwards compatible scenarios between Octopus Server and related components

| Octopus Server    | Octopus.Client & Octopus CLI (octo) | Calamari     | Tentacle    | TeamCity Plugin |
| --------------    | ----------------------------------- | --------     | --------    | --------------- |
| 2019.1  ➜ latest  | 4.30.7 ➜ 4.47.0                     | 3.5 ➜ 4.12.0 | 3.0 ➜ 3.25  | 3.3 ➜ latest    |

## Operating System compatibility

We recommend using an up to date version of Windows Server for Octopus which is generally one of the last two versions of Windows Server. The table below outlines the backward compatibility of Octopus and Windows Server editions.

| Octopus Server    | Minimum Windows Server version      |
| --------------    | ----------------------------------- |
| 2020.1  ➜ latest  | Server 2012 R2+                     |
| 2019.4  ➜ 2019.13 | Server 2008 R2                      |
| 3.1  ➜ 2019.3     | Server 2008+                        |
| 1.0  ➜ 3.0        | Server 2003+                        |

## SQL Server compatibility

Octopus supports versions of SQL Server that have at least 2 years of active support remaining from Microsoft. Versions approaching or past end-of-support are not supported. We recommend staying on a recent version for the best security and performance.

### Legacy release requirements

The table below outlines the minimum SQL Server version required by older Octopus Server releases.

| Octopus Server    | Minimum SQL Server version          | Azure SQL   |
| --------------    | ----------------------------------- |----------   |
| 2027.0 ➜ latest   | SQL Server 2017+                    | Supported   |
| 2020.2 ➜ 2026.x   | SQL Server 2016+                    | Supported   |
| 3.0 ➜ 2019.13     | SQL Server 2008+                    | Supported   |

:::div{.hint}
The following versions of Octopus have a requirement for SQL Server 2017+.

- 2020.2.0 ➜ 2020.2.17
- 2020.3.0 ➜ 2020.3.5

This requirement has been relaxed to SQL Server 2016+ for any patch version **later** than specified in this note. Please see [this post](https://octopus.com/blog/raising-minimum-requirements-for-octopus-server) for further details.
:::

In **Octopus 1.0 ➜  2.6.5** it used [RavenDB](https://ravendb.net/) and we switched to SQL in **Octopus 3.0**. You can read more about it in our [blog post](https://octopus.com/blog/3.0-switching-to-sql).
