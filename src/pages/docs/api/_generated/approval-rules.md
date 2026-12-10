---
layout: src/layouts/Api.astro
pubDate: 2026-12-02
modDate: 2026-12-04
title: Approval Rules
---

## Get a list of Approval rules

:endpoint{method="GET" path="/api/\{spaceId\}/approvalrules"}

Also reachable at `/api/spaces/{spaceIdentifier}/approvalrules`.

Lists all of the approval rules in the supplied Octopus Deploy Space. The results will be sorted alphabetically by name.

**Path Parameters**

- **`spaceId`** :span[string]{.type-label} *(required)*  
  The ID of the space containing the resource(s).

**Query Parameters**

- **`partialName`** :span[string]{.type-label}  
  Filter approval rules by a partial name match.
- **`skip`** :span[integer]{.type-label} *(required)*  
  Number of items to skip. Defaults to zero. Minimum `0`.
- **`take`** :span[integer]{.type-label} *(required)*  
  Number of items to take. Defaults to 30. Minimum `0`.

**Response**

`200` — Success

- **`ItemType`** :span[string]{.type-label}  
  The type of item in this list.
- **`Items`** :span[array of object]{.type-label}
  - **`AllowSelfApproval`** :span[boolean]{.type-label}
  - **`ApprovingTeamIds`** :span[array of string]{.type-label}
  - **`ApprovingUserIds`** :span[array of string]{.type-label}
  - **`DeploymentApprovalStrategy`** :span[string]{.type-label}
  - **`Description`** :span[string]{.type-label}
  - **`Id`** :span[string]{.type-label}
  - **`IdScopes`** :span[array of object]{.type-label}
  - **`IsDisabled`** :span[boolean]{.type-label}
  - **`MinimumApproversRequired`** :span[integer]{.type-label}
  - **`Name`** :span[string]{.type-label}  
    Minimum length 1.
  - **`ScopingStrategy`** :span[string]{.type-label}
  - **`SpaceId`** :span[string]{.type-label}
  - **`TagScopes`** :span[array of object]{.type-label}
  - **`TenantApprovalStrategy`** :span[string]{.type-label}
- **`ItemsPerPage`** :span[integer]{.type-label}
- **`LastPageNumber`** :span[integer]{.type-label}
- **`NumberOfPages`** :span[integer]{.type-label}
- **`TotalResults`** :span[integer]{.type-label}

:::api-example{label="Response"}
```json
{
  "ItemType": "ApprovalRule",
  "Items": [
    {
      "AllowSelfApproval": false,
      "ApprovingTeamIds": [
        "Teams-1",
        "..."
      ],
      "ApprovingUserIds": [
        "Users-1",
        "..."
      ],
      "DeploymentApprovalStrategy": "string",
      "Description": "string",
      "Id": "string",
      "IdScopes": [
        {}
      ],
      "IsDisabled": false,
      "MinimumApproversRequired": 0,
      "Name": "string",
      "ScopingStrategy": "string",
      "SpaceId": "Spaces-1",
      "TagScopes": [
        {}
      ],
      "TenantApprovalStrategy": "string"
    }
  ],
  "ItemsPerPage": 30,
  "LastPageNumber": 1,
  "NumberOfPages": 2,
  "TotalResults": 42
}
```
:::

## Creates a new approval rule in the specified Octopus Deploy space

:endpoint{method="POST" path="/api/\{spaceId\}/approvalrules"}

Also reachable at `/api/spaces/{spaceIdentifier}/approvalrules`.

**Path Parameters**

- **`spaceId`** :span[string]{.type-label} *(required)*

**Request Body**

- **`AllowSelfApproval`** :span[boolean]{.type-label}  
  Whether deployment creators are allowed to approve their own deployments.
- **`ApprovingTeamIds`** :span[array of string]{.type-label}  
  The teams who are authorized to approve.
- **`ApprovingUserIds`** :span[array of string]{.type-label}  
  The users who are authorized to approve.
- **`DeploymentApprovalStrategy`** :span[string]{.type-label}  
  How one change request is reused across deployments for a release. ["PerRelease", "PerDeployment"].
- **`Description`** :span[string]{.type-label}
- **`IdScopes`** :span[array of object]{.type-label}
  - **`EnvironmentIds`** :span[array of string]{.type-label} *(required)*  
    IDs of Environments to include in the scope.
  - **`Id`** :span[string]{.type-label}
  - **`ProjectId`** :span[string]{.type-label} *(required)*  
    ID of Project to include in the scope.
- **`IsDisabled`** :span[boolean]{.type-label}  
  Whether this approval rule is disabled.
- **`MinimumApproversRequired`** :span[integer]{.type-label}  
  Set a number of minimum approvers required to authorize the deployment. Minimum `1`. Maximum `100`.
- **`Name`** :span[string]{.type-label} *(required)*  
  Minimum length 1. Maximum length 200.
- **`ScopingStrategy`** :span[string]{.type-label}  
  How to scope this approval rule. ["Tag", "Id"].
- **`SpaceId`** :span[string]{.type-label} *(required)*
- **`TagScopes`** :span[array of object]{.type-label}
  - **`EnvironmentTags`** :span[array of string]{.type-label} *(required)*  
    Canonical IDs or Names of Environment tags to include in the scope.
  - **`Id`** :span[string]{.type-label}
  - **`ProjectTags`** :span[array of string]{.type-label} *(required)*  
    Canonical IDs or Names of Project tags to include in the scope.
- **`TenantApprovalStrategy`** :span[string]{.type-label}  
  How one change request is reused across tenants for a release. ["PerRelease", "PerTenant"].

:::api-example{label="Request"}
```json
{
  "AllowSelfApproval": false,
  "ApprovingTeamIds": [
    "Teams-1",
    "..."
  ],
  "ApprovingUserIds": [
    "Users-1",
    "..."
  ],
  "DeploymentApprovalStrategy": "string",
  "Description": "string",
  "IdScopes": [
    {
      "EnvironmentIds": [
        "Environments-1",
        "..."
      ],
      "Id": "string",
      "ProjectId": "Projects-1"
    }
  ],
  "IsDisabled": false,
  "MinimumApproversRequired": 0,
  "Name": "string",
  "ScopingStrategy": "string",
  "SpaceId": "Spaces-1",
  "TagScopes": [
    {
      "EnvironmentTags": [
        "string"
      ],
      "Id": "string",
      "ProjectTags": [
        "string"
      ]
    }
  ],
  "TenantApprovalStrategy": "string"
}
```
:::

**Response**

`201` — Created

- **`AllowSelfApproval`** :span[boolean]{.type-label}
- **`ApprovingTeamIds`** :span[array of string]{.type-label}
- **`ApprovingUserIds`** :span[array of string]{.type-label}
- **`DeploymentApprovalStrategy`** :span[string]{.type-label}
- **`Description`** :span[string]{.type-label}
- **`Id`** :span[string]{.type-label}
- **`IdScopes`** :span[array of object]{.type-label}
  - **`EnvironmentIds`** :span[array of string]{.type-label}  
    IDs of Environments to include in the scope.
  - **`Id`** :span[string]{.type-label}
  - **`ProjectId`** :span[string]{.type-label}  
    ID of Project to include in the scope.
- **`IsDisabled`** :span[boolean]{.type-label}
- **`MinimumApproversRequired`** :span[integer]{.type-label}
- **`Name`** :span[string]{.type-label}  
  Minimum length 1.
- **`ScopingStrategy`** :span[string]{.type-label}
- **`SpaceId`** :span[string]{.type-label}
- **`TagScopes`** :span[array of object]{.type-label}
  - **`EnvironmentTags`** :span[array of string]{.type-label}  
    Canonical IDs or Names of Environment tags to include in the scope.
  - **`Id`** :span[string]{.type-label}
  - **`ProjectTags`** :span[array of string]{.type-label}  
    Canonical IDs or Names of Project tags to include in the scope.
- **`TenantApprovalStrategy`** :span[string]{.type-label}

:::api-example{label="Response"}
```json
{
  "AllowSelfApproval": false,
  "ApprovingTeamIds": [
    "Teams-1",
    "..."
  ],
  "ApprovingUserIds": [
    "Users-1",
    "..."
  ],
  "DeploymentApprovalStrategy": "string",
  "Description": "string",
  "Id": "string",
  "IdScopes": [
    {
      "EnvironmentIds": [
        "Environments-1",
        "..."
      ],
      "Id": "string",
      "ProjectId": "Projects-1"
    }
  ],
  "IsDisabled": false,
  "MinimumApproversRequired": 0,
  "Name": "string",
  "ScopingStrategy": "string",
  "SpaceId": "Spaces-1",
  "TagScopes": [
    {
      "EnvironmentTags": [
        "string"
      ],
      "Id": "string",
      "ProjectTags": [
        "string"
      ]
    }
  ],
  "TenantApprovalStrategy": "string"
}
```
:::

## Lists the approval rules in a space, sorted alphabetically by name, with their scopes expressed as keyed collections of values

:endpoint{method="GET" path="/api/\{spaceId\}/approvalrules/v2"}

Also reachable at `/api/spaces/{spaceIdentifier}/approvalrules/v2`.

**Path Parameters**

- **`spaceId`** :span[string]{.type-label} *(required)*  
  The ID of the space containing the resource(s).

**Query Parameters**

- **`partialName`** :span[string]{.type-label}  
  Filter approval rules by a partial name match.
- **`skip`** :span[integer]{.type-label} *(required)*  
  Number of items to skip. Defaults to zero. Minimum `0`.
- **`take`** :span[integer]{.type-label} *(required)*  
  Number of items to take. Defaults to 30. Minimum `0`.

**Response**

`200` — Success

- **`ItemType`** :span[string]{.type-label}  
  The type of item in this list.
- **`Items`** :span[array of object]{.type-label}
  - **`AllowCrossGroupApproval`** :span[boolean]{.type-label}  
    Whether one person's approval can count toward more than one approval group they belong to.
  - **`AllowSelfApproval`** :span[boolean]{.type-label}  
    Whether deployment creators are allowed to approve their own deployments.
  - **`ApprovalGroups`** :span[array of object]{.type-label}  
    The groups of approvers, each with its own minimum. A change is approved only when every group meets its minimum.
  - **`DeploymentApprovalStrategy`** :span[string]{.type-label}  
    How one change request is reused across deployments for a release. ["PerRelease", "PerDeployment"].
  - **`Description`** :span[string]{.type-label}  
    The description of the approval rule.
  - **`Id`** :span[string]{.type-label}  
    The ID of the approval rule.
  - **`IsDisabled`** :span[boolean]{.type-label}  
    Whether this approval rule is disabled.
  - **`Name`** :span[string]{.type-label}  
    The name of the approval rule. Minimum length 1.
  - **`Scopes`** :span[array of object]{.type-label}  
    The scopes this approval rule applies to.
  - **`SpaceId`** :span[string]{.type-label}  
    The ID of the space containing the approval rule.
  - **`TenantApprovalStrategy`** :span[string]{.type-label}  
    Whether tenanted deployments need approving once per release, or once per tenant. ["PerRelease", "PerTenant"].
- **`ItemsPerPage`** :span[integer]{.type-label}
- **`LastPageNumber`** :span[integer]{.type-label}
- **`NumberOfPages`** :span[integer]{.type-label}
- **`TotalResults`** :span[integer]{.type-label}

:::api-example{label="Response"}
```json
{
  "ItemType": "ApprovalRuleV2",
  "Items": [
    {
      "AllowCrossGroupApproval": false,
      "AllowSelfApproval": false,
      "ApprovalGroups": [
        {}
      ],
      "DeploymentApprovalStrategy": "string",
      "Description": "string",
      "Id": "string",
      "IsDisabled": false,
      "Name": "string",
      "Scopes": [
        {}
      ],
      "SpaceId": "Spaces-1",
      "TenantApprovalStrategy": "string"
    }
  ],
  "ItemsPerPage": 30,
  "LastPageNumber": 1,
  "NumberOfPages": 2,
  "TotalResults": 42
}
```
:::

## Creates a new approval rule in the specified Octopus Deploy space

:endpoint{method="POST" path="/api/\{spaceId\}/approvalrules/v2"}

Also reachable at `/api/spaces/{spaceIdentifier}/approvalrules/v2`.

**Path Parameters**

- **`spaceId`** :span[string]{.type-label} *(required)*  
  The ID of the space to create the approval rule in.

**Request Body**

- **`AllowCrossGroupApproval`** :span[boolean]{.type-label}  
  Whether one person's approval can count toward more than one approval group they belong to.
- **`AllowSelfApproval`** :span[boolean]{.type-label}  
  Whether deployment creators are allowed to approve their own deployments.
- **`ApprovalGroups`** :span[array of object]{.type-label} *(required)*  
  The groups of approvers, each with its own minimum. A change is approved only when every group meets its minimum.
  - **`ApprovingTeamIds`** :span[array of string]{.type-label} *(required)*  
    The teams who are authorized to approve on behalf of the group.
  - **`ApprovingUserIds`** :span[array of string]{.type-label} *(required)*  
    The users who are authorized to approve on behalf of the group.
  - **`Id`** :span[string]{.type-label}
  - **`MinimumApproversRequired`** :span[integer]{.type-label} *(required)*  
    A number of minimum approvers required from this group to authorize the deployment. Minimum `1`. Maximum `100`.
  - **`Name`** :span[string]{.type-label} *(required)*  
    Minimum length 1.
- **`DeploymentApprovalStrategy`** :span[string]{.type-label}  
  How one change request is reused across deployments for a release. ["PerRelease", "PerDeployment"].
- **`Description`** :span[string]{.type-label}  
  The description of the approval rule.
- **`IsDisabled`** :span[boolean]{.type-label}  
  Whether this approval rule is disabled.
- **`Name`** :span[string]{.type-label} *(required)*  
  The name of the approval rule. Minimum length 1. Maximum length 200.
- **`Scopes`** :span[array of object]{.type-label}  
  The scopes this approval rule applies to.
  - **`EnvironmentIds`** :span[array of string]{.type-label}
  - **`EnvironmentTags`** :span[array of string]{.type-label}
  - **`Id`** :span[string]{.type-label}
  - **`Name`** :span[string]{.type-label} *(required)*  
    Minimum length 1.
  - **`TenantIds`** :span[array of string]{.type-label}
  - **`TenantTags`** :span[array of string]{.type-label}
  - **`Type`** :span[string]{.type-label} *(required)*
- **`SpaceId`** :span[string]{.type-label} *(required)*  
  The ID of the space to create the approval rule in.
- **`TenantApprovalStrategy`** :span[string]{.type-label}  
  Whether tenanted deployments need approving once per release, or once per tenant. ["PerRelease", "PerTenant"].

:::api-example{label="Request"}
```json
{
  "AllowCrossGroupApproval": false,
  "AllowSelfApproval": false,
  "ApprovalGroups": [
    {
      "ApprovingTeamIds": [
        "Teams-1",
        "..."
      ],
      "ApprovingUserIds": [
        "Users-1",
        "..."
      ],
      "Id": "string",
      "MinimumApproversRequired": 0,
      "Name": "string"
    }
  ],
  "DeploymentApprovalStrategy": "string",
  "Description": "string",
  "IsDisabled": false,
  "Name": "string",
  "Scopes": [
    {
      "EnvironmentIds": [
        "Environments-1",
        "..."
      ],
      "EnvironmentTags": [
        "string"
      ],
      "Id": "string",
      "Name": "string",
      "TenantIds": [
        "Tenants-1",
        "..."
      ],
      "TenantTags": [
        "string"
      ],
      "Type": "string"
    }
  ],
  "SpaceId": "Spaces-1",
  "TenantApprovalStrategy": "string"
}
```
:::

**Response**

`201` — Created

- **`AllowCrossGroupApproval`** :span[boolean]{.type-label}  
  Whether one person's approval can count toward more than one approval group they belong to.
- **`AllowSelfApproval`** :span[boolean]{.type-label}  
  Whether deployment creators are allowed to approve their own deployments.
- **`ApprovalGroups`** :span[array of object]{.type-label}  
  The groups of approvers, each with its own minimum. A change is approved only when every group meets its minimum.
  - **`ApprovingTeamIds`** :span[array of string]{.type-label}  
    The teams who are authorized to approve on behalf of the group.
  - **`ApprovingUserIds`** :span[array of string]{.type-label}  
    The users who are authorized to approve on behalf of the group.
  - **`Id`** :span[string]{.type-label}
  - **`MinimumApproversRequired`** :span[integer]{.type-label}  
    A number of minimum approvers required from this group to authorize the deployment. Minimum `1`. Maximum `100`.
  - **`Name`** :span[string]{.type-label}  
    Minimum length 1.
- **`DeploymentApprovalStrategy`** :span[string]{.type-label}  
  How one change request is reused across deployments for a release. ["PerRelease", "PerDeployment"].
- **`Description`** :span[string]{.type-label}  
  The description of the approval rule.
- **`Id`** :span[string]{.type-label}  
  The ID of the approval rule.
- **`IsDisabled`** :span[boolean]{.type-label}  
  Whether this approval rule is disabled.
- **`Name`** :span[string]{.type-label}  
  The name of the approval rule. Minimum length 1.
- **`Scopes`** :span[array of object]{.type-label}  
  The scopes this approval rule applies to.
  - **`EnvironmentIds`** :span[array of string]{.type-label}
  - **`EnvironmentTags`** :span[array of string]{.type-label}
  - **`Id`** :span[string]{.type-label}
  - **`Name`** :span[string]{.type-label}  
    Minimum length 1.
  - **`TenantIds`** :span[array of string]{.type-label}
  - **`TenantTags`** :span[array of string]{.type-label}
  - **`Type`** :span[string]{.type-label}
- **`SpaceId`** :span[string]{.type-label}  
  The ID of the space containing the approval rule.
- **`TenantApprovalStrategy`** :span[string]{.type-label}  
  Whether tenanted deployments need approving once per release, or once per tenant. ["PerRelease", "PerTenant"].

:::api-example{label="Response"}
```json
{
  "AllowCrossGroupApproval": false,
  "AllowSelfApproval": false,
  "ApprovalGroups": [
    {
      "ApprovingTeamIds": [
        "Teams-1",
        "..."
      ],
      "ApprovingUserIds": [
        "Users-1",
        "..."
      ],
      "Id": "string",
      "MinimumApproversRequired": 0,
      "Name": "string"
    }
  ],
  "DeploymentApprovalStrategy": "string",
  "Description": "string",
  "Id": "string",
  "IsDisabled": false,
  "Name": "string",
  "Scopes": [
    {
      "EnvironmentIds": [
        "Environments-1",
        "..."
      ],
      "EnvironmentTags": [
        "string"
      ],
      "Id": "string",
      "Name": "string",
      "TenantIds": [
        "Tenants-1",
        "..."
      ],
      "TenantTags": [
        "string"
      ],
      "Type": "string"
    }
  ],
  "SpaceId": "Spaces-1",
  "TenantApprovalStrategy": "string"
}
```
:::

## Gets an ApprovalRuleResource by ID

:endpoint{method="GET" path="/api/\{spaceId\}/approvalrules/\{id\}"}

Also reachable at `/api/spaces/{spaceIdentifier}/approvalrules/{id}`.

Gets an ApprovalRule by ID.

**Path Parameters**

- **`id`** :span[string]{.type-label} *(required)*  
  The ID of the approval rule.
- **`spaceId`** :span[string]{.type-label} *(required)*  
  The ID of the space containing the resource(s).

**Response**

`200` — Success

- **`AllowSelfApproval`** :span[boolean]{.type-label}
- **`ApprovingTeamIds`** :span[array of string]{.type-label}
- **`ApprovingUserIds`** :span[array of string]{.type-label}
- **`DeploymentApprovalStrategy`** :span[string]{.type-label}
- **`Description`** :span[string]{.type-label}
- **`Id`** :span[string]{.type-label}
- **`IdScopes`** :span[array of object]{.type-label}
  - **`EnvironmentIds`** :span[array of string]{.type-label}  
    IDs of Environments to include in the scope.
  - **`Id`** :span[string]{.type-label}
  - **`ProjectId`** :span[string]{.type-label}  
    ID of Project to include in the scope.
- **`IsDisabled`** :span[boolean]{.type-label}
- **`MinimumApproversRequired`** :span[integer]{.type-label}
- **`Name`** :span[string]{.type-label}  
  Minimum length 1.
- **`ScopingStrategy`** :span[string]{.type-label}
- **`SpaceId`** :span[string]{.type-label}
- **`TagScopes`** :span[array of object]{.type-label}
  - **`EnvironmentTags`** :span[array of string]{.type-label}  
    Canonical IDs or Names of Environment tags to include in the scope.
  - **`Id`** :span[string]{.type-label}
  - **`ProjectTags`** :span[array of string]{.type-label}  
    Canonical IDs or Names of Project tags to include in the scope.
- **`TenantApprovalStrategy`** :span[string]{.type-label}

:::api-example{label="Response"}
```json
{
  "AllowSelfApproval": false,
  "ApprovingTeamIds": [
    "Teams-1",
    "..."
  ],
  "ApprovingUserIds": [
    "Users-1",
    "..."
  ],
  "DeploymentApprovalStrategy": "string",
  "Description": "string",
  "Id": "string",
  "IdScopes": [
    {
      "EnvironmentIds": [
        "Environments-1",
        "..."
      ],
      "Id": "string",
      "ProjectId": "Projects-1"
    }
  ],
  "IsDisabled": false,
  "MinimumApproversRequired": 0,
  "Name": "string",
  "ScopingStrategy": "string",
  "SpaceId": "Spaces-1",
  "TagScopes": [
    {
      "EnvironmentTags": [
        "string"
      ],
      "Id": "string",
      "ProjectTags": [
        "string"
      ]
    }
  ],
  "TenantApprovalStrategy": "string"
}
```
:::

## Modifies an existing approval rule in the specified Octopus Deploy space

:endpoint{method="PUT" path="/api/\{spaceId\}/approvalrules/\{id\}"}

Also reachable at `/api/spaces/{spaceIdentifier}/approvalrules/{id}`.

**Path Parameters**

- **`id`** :span[string]{.type-label} *(required)*
- **`spaceId`** :span[string]{.type-label} *(required)*

**Request Body**

- **`AllowSelfApproval`** :span[boolean]{.type-label}  
  Whether deployment creators are allowed to approve their own deployments.
- **`ApprovingTeamIds`** :span[array of string]{.type-label}  
  A list of team ids who are authorized to approve deployments.
- **`ApprovingUserIds`** :span[array of string]{.type-label}  
  A list of user ids who are authorized to approve deployments.
- **`DeploymentApprovalStrategy`** :span[string]{.type-label}  
  How one change request is reused across deployments for a release. ["PerRelease", "PerDeployment"].
- **`Description`** :span[string]{.type-label}
- **`Id`** :span[string]{.type-label} *(required)*
- **`IdScopes`** :span[array of object]{.type-label}  
  A list of project and environment ids this approval rule will apply to.
  - **`EnvironmentIds`** :span[array of string]{.type-label} *(required)*  
    IDs of Environments to include in the scope.
  - **`Id`** :span[string]{.type-label}
  - **`ProjectId`** :span[string]{.type-label} *(required)*  
    ID of Project to include in the scope.
- **`IsDisabled`** :span[boolean]{.type-label}  
  Whether this approval rule is disabled.
- **`MinimumApproversRequired`** :span[integer]{.type-label}  
  Set a number of minimum approvers required to authorize the deployment. Minimum `1`. Maximum `100`.
- **`Name`** :span[string]{.type-label} *(required)*  
  Minimum length 1. Maximum length 200.
- **`ScopingStrategy`** :span[string]{.type-label}  
  How to scope this approval rule. ["Tag", "Id"].
- **`SpaceId`** :span[string]{.type-label} *(required)*
- **`TagScopes`** :span[array of object]{.type-label}  
  A list of project and environment tags this approval rule will apply to.
  - **`EnvironmentTags`** :span[array of string]{.type-label} *(required)*  
    Canonical IDs or Names of Environment tags to include in the scope.
  - **`Id`** :span[string]{.type-label}
  - **`ProjectTags`** :span[array of string]{.type-label} *(required)*  
    Canonical IDs or Names of Project tags to include in the scope.
- **`TenantApprovalStrategy`** :span[string]{.type-label}  
  How one change request is reused across tenants for a release. ["PerRelease", "PerTenant"].

:::api-example{label="Request"}
```json
{
  "AllowSelfApproval": false,
  "ApprovingTeamIds": [
    "Teams-1",
    "..."
  ],
  "ApprovingUserIds": [
    "Users-1",
    "..."
  ],
  "DeploymentApprovalStrategy": "string",
  "Description": "string",
  "Id": "string",
  "IdScopes": [
    {
      "EnvironmentIds": [
        "Environments-1",
        "..."
      ],
      "Id": "string",
      "ProjectId": "Projects-1"
    }
  ],
  "IsDisabled": false,
  "MinimumApproversRequired": 0,
  "Name": "string",
  "ScopingStrategy": "string",
  "SpaceId": "Spaces-1",
  "TagScopes": [
    {
      "EnvironmentTags": [
        "string"
      ],
      "Id": "string",
      "ProjectTags": [
        "string"
      ]
    }
  ],
  "TenantApprovalStrategy": "string"
}
```
:::

**Response**

`200` — Success

- **`AllowSelfApproval`** :span[boolean]{.type-label}
- **`ApprovingTeamIds`** :span[array of string]{.type-label}
- **`ApprovingUserIds`** :span[array of string]{.type-label}
- **`DeploymentApprovalStrategy`** :span[string]{.type-label}
- **`Description`** :span[string]{.type-label}
- **`Id`** :span[string]{.type-label}
- **`IdScopes`** :span[array of object]{.type-label}
  - **`EnvironmentIds`** :span[array of string]{.type-label}  
    IDs of Environments to include in the scope.
  - **`Id`** :span[string]{.type-label}
  - **`ProjectId`** :span[string]{.type-label}  
    ID of Project to include in the scope.
- **`IsDisabled`** :span[boolean]{.type-label}
- **`MinimumApproversRequired`** :span[integer]{.type-label}
- **`Name`** :span[string]{.type-label}  
  Minimum length 1.
- **`ScopingStrategy`** :span[string]{.type-label}
- **`SpaceId`** :span[string]{.type-label}
- **`TagScopes`** :span[array of object]{.type-label}
  - **`EnvironmentTags`** :span[array of string]{.type-label}  
    Canonical IDs or Names of Environment tags to include in the scope.
  - **`Id`** :span[string]{.type-label}
  - **`ProjectTags`** :span[array of string]{.type-label}  
    Canonical IDs or Names of Project tags to include in the scope.
- **`TenantApprovalStrategy`** :span[string]{.type-label}

:::api-example{label="Response"}
```json
{
  "AllowSelfApproval": false,
  "ApprovingTeamIds": [
    "Teams-1",
    "..."
  ],
  "ApprovingUserIds": [
    "Users-1",
    "..."
  ],
  "DeploymentApprovalStrategy": "string",
  "Description": "string",
  "Id": "string",
  "IdScopes": [
    {
      "EnvironmentIds": [
        "Environments-1",
        "..."
      ],
      "Id": "string",
      "ProjectId": "Projects-1"
    }
  ],
  "IsDisabled": false,
  "MinimumApproversRequired": 0,
  "Name": "string",
  "ScopingStrategy": "string",
  "SpaceId": "Spaces-1",
  "TagScopes": [
    {
      "EnvironmentTags": [
        "string"
      ],
      "Id": "string",
      "ProjectTags": [
        "string"
      ]
    }
  ],
  "TenantApprovalStrategy": "string"
}
```
:::

## Deletes an existing ApprovalRule

:endpoint{method="DELETE" path="/api/\{spaceId\}/approvalrules/\{id\}"}

Also reachable at `/api/spaces/{spaceIdentifier}/approvalrules/{id}`.

**Path Parameters**

- **`id`** :span[string]{.type-label} *(required)*  
  The id of the ApprovalRule.
- **`spaceId`** :span[string]{.type-label} *(required)*  
  The id of the space for the ApprovalRule.

**Response**

`200` — Response to deleting a ApprovalRule

:::api-example{label="Response"}
```json
{}
```
:::

## Gets an approval rule by ID, with its scopes

:endpoint{method="GET" path="/api/\{spaceId\}/approvalrules/\{id\}/v2"}

Also reachable at `/api/spaces/{spaceIdentifier}/approvalrules/{id}/v2`.

**Path Parameters**

- **`id`** :span[string]{.type-label} *(required)*  
  The ID of the approval rule.
- **`spaceId`** :span[string]{.type-label} *(required)*  
  The ID of the space containing the resource(s).

**Response**

`200` — An approval rule, with its scopes expressed as keyed collections of values

- **`AllowCrossGroupApproval`** :span[boolean]{.type-label}  
  Whether one person's approval can count toward more than one approval group they belong to.
- **`AllowSelfApproval`** :span[boolean]{.type-label}  
  Whether deployment creators are allowed to approve their own deployments.
- **`ApprovalGroups`** :span[array of object]{.type-label}  
  The groups of approvers, each with its own minimum. A change is approved only when every group meets its minimum.
  - **`ApprovingTeamIds`** :span[array of string]{.type-label}  
    The teams who are authorized to approve on behalf of the group.
  - **`ApprovingUserIds`** :span[array of string]{.type-label}  
    The users who are authorized to approve on behalf of the group.
  - **`Id`** :span[string]{.type-label}
  - **`MinimumApproversRequired`** :span[integer]{.type-label}  
    A number of minimum approvers required from this group to authorize the deployment. Minimum `1`. Maximum `100`.
  - **`Name`** :span[string]{.type-label}  
    Minimum length 1.
- **`DeploymentApprovalStrategy`** :span[string]{.type-label}  
  How one change request is reused across deployments for a release. ["PerRelease", "PerDeployment"].
- **`Description`** :span[string]{.type-label}  
  The description of the approval rule.
- **`Id`** :span[string]{.type-label}  
  The ID of the approval rule.
- **`IsDisabled`** :span[boolean]{.type-label}  
  Whether this approval rule is disabled.
- **`Name`** :span[string]{.type-label}  
  The name of the approval rule. Minimum length 1.
- **`Scopes`** :span[array of object]{.type-label}  
  The scopes this approval rule applies to.
  - **`EnvironmentIds`** :span[array of string]{.type-label}
  - **`EnvironmentTags`** :span[array of string]{.type-label}
  - **`Id`** :span[string]{.type-label}
  - **`Name`** :span[string]{.type-label}  
    Minimum length 1.
  - **`TenantIds`** :span[array of string]{.type-label}
  - **`TenantTags`** :span[array of string]{.type-label}
  - **`Type`** :span[string]{.type-label}
- **`SpaceId`** :span[string]{.type-label}  
  The ID of the space containing the approval rule.
- **`TenantApprovalStrategy`** :span[string]{.type-label}  
  Whether tenanted deployments need approving once per release, or once per tenant. ["PerRelease", "PerTenant"].

:::api-example{label="Response"}
```json
{
  "AllowCrossGroupApproval": false,
  "AllowSelfApproval": false,
  "ApprovalGroups": [
    {
      "ApprovingTeamIds": [
        "Teams-1",
        "..."
      ],
      "ApprovingUserIds": [
        "Users-1",
        "..."
      ],
      "Id": "string",
      "MinimumApproversRequired": 0,
      "Name": "string"
    }
  ],
  "DeploymentApprovalStrategy": "string",
  "Description": "string",
  "Id": "string",
  "IsDisabled": false,
  "Name": "string",
  "Scopes": [
    {
      "EnvironmentIds": [
        "Environments-1",
        "..."
      ],
      "EnvironmentTags": [
        "string"
      ],
      "Id": "string",
      "Name": "string",
      "TenantIds": [
        "Tenants-1",
        "..."
      ],
      "TenantTags": [
        "string"
      ],
      "Type": "string"
    }
  ],
  "SpaceId": "Spaces-1",
  "TenantApprovalStrategy": "string"
}
```
:::

## Modifies an existing approval rule in the specified Octopus Deploy space

:endpoint{method="PUT" path="/api/\{spaceId\}/approvalrules/\{id\}/v2"}

Also reachable at `/api/spaces/{spaceIdentifier}/approvalrules/{id}/v2`.

**Path Parameters**

- **`id`** :span[string]{.type-label} *(required)*  
  The ID of the approval rule to modify.
- **`spaceId`** :span[string]{.type-label} *(required)*  
  The ID of the space containing the approval rule.

**Request Body**

- **`AllowCrossGroupApproval`** :span[boolean]{.type-label}  
  Whether one person's approval can count toward more than one approval group they belong to.
- **`AllowSelfApproval`** :span[boolean]{.type-label}  
  Whether deployment creators are allowed to approve their own deployments.
- **`ApprovalGroups`** :span[array of object]{.type-label}  
  The groups of approvers, each with its own minimum. Groups with an Id replace the existing group; groups without one are added. Leave out to keep the current groups.
  - **`ApprovingTeamIds`** :span[array of string]{.type-label} *(required)*  
    The teams who are authorized to approve on behalf of the group.
  - **`ApprovingUserIds`** :span[array of string]{.type-label} *(required)*  
    The users who are authorized to approve on behalf of the group.
  - **`Id`** :span[string]{.type-label}
  - **`MinimumApproversRequired`** :span[integer]{.type-label} *(required)*  
    A number of minimum approvers required from this group to authorize the deployment. Minimum `1`. Maximum `100`.
  - **`Name`** :span[string]{.type-label} *(required)*  
    Minimum length 1.
- **`DeploymentApprovalStrategy`** :span[string]{.type-label}  
  How one change request is reused across deployments for a release. ["PerRelease", "PerDeployment"].
- **`Description`** :span[string]{.type-label}  
  The description of the approval rule.
- **`Id`** :span[string]{.type-label} *(required)*  
  The ID of the approval rule to modify.
- **`IsDisabled`** :span[boolean]{.type-label}  
  Whether this approval rule is disabled.
- **`Name`** :span[string]{.type-label} *(required)*  
  The name of the approval rule. Minimum length 1. Maximum length 200.
- **`Scopes`** :span[array of object]{.type-label}  
  The scopes this approval rule applies to. Replaces any existing scopes.
  - **`EnvironmentIds`** :span[array of string]{.type-label}
  - **`EnvironmentTags`** :span[array of string]{.type-label}
  - **`Id`** :span[string]{.type-label}
  - **`Name`** :span[string]{.type-label} *(required)*  
    Minimum length 1.
  - **`TenantIds`** :span[array of string]{.type-label}
  - **`TenantTags`** :span[array of string]{.type-label}
  - **`Type`** :span[string]{.type-label} *(required)*
- **`SpaceId`** :span[string]{.type-label} *(required)*  
  The ID of the space containing the approval rule.
- **`TenantApprovalStrategy`** :span[string]{.type-label}  
  Whether tenanted deployments need approving once per release, or once per tenant. ["PerRelease", "PerTenant"].

:::api-example{label="Request"}
```json
{
  "AllowCrossGroupApproval": false,
  "AllowSelfApproval": false,
  "ApprovalGroups": [
    {
      "ApprovingTeamIds": [
        "Teams-1",
        "..."
      ],
      "ApprovingUserIds": [
        "Users-1",
        "..."
      ],
      "Id": "string",
      "MinimumApproversRequired": 0,
      "Name": "string"
    }
  ],
  "DeploymentApprovalStrategy": "string",
  "Description": "string",
  "Id": "string",
  "IsDisabled": false,
  "Name": "string",
  "Scopes": [
    {
      "EnvironmentIds": [
        "Environments-1",
        "..."
      ],
      "EnvironmentTags": [
        "string"
      ],
      "Id": "string",
      "Name": "string",
      "TenantIds": [
        "Tenants-1",
        "..."
      ],
      "TenantTags": [
        "string"
      ],
      "Type": "string"
    }
  ],
  "SpaceId": "Spaces-1",
  "TenantApprovalStrategy": "string"
}
```
:::

**Response**

`200` — An approval rule, with its scopes expressed as keyed collections of values

- **`AllowCrossGroupApproval`** :span[boolean]{.type-label}  
  Whether one person's approval can count toward more than one approval group they belong to.
- **`AllowSelfApproval`** :span[boolean]{.type-label}  
  Whether deployment creators are allowed to approve their own deployments.
- **`ApprovalGroups`** :span[array of object]{.type-label}  
  The groups of approvers, each with its own minimum. A change is approved only when every group meets its minimum.
  - **`ApprovingTeamIds`** :span[array of string]{.type-label}  
    The teams who are authorized to approve on behalf of the group.
  - **`ApprovingUserIds`** :span[array of string]{.type-label}  
    The users who are authorized to approve on behalf of the group.
  - **`Id`** :span[string]{.type-label}
  - **`MinimumApproversRequired`** :span[integer]{.type-label}  
    A number of minimum approvers required from this group to authorize the deployment. Minimum `1`. Maximum `100`.
  - **`Name`** :span[string]{.type-label}  
    Minimum length 1.
- **`DeploymentApprovalStrategy`** :span[string]{.type-label}  
  How one change request is reused across deployments for a release. ["PerRelease", "PerDeployment"].
- **`Description`** :span[string]{.type-label}  
  The description of the approval rule.
- **`Id`** :span[string]{.type-label}  
  The ID of the approval rule.
- **`IsDisabled`** :span[boolean]{.type-label}  
  Whether this approval rule is disabled.
- **`Name`** :span[string]{.type-label}  
  The name of the approval rule. Minimum length 1.
- **`Scopes`** :span[array of object]{.type-label}  
  The scopes this approval rule applies to.
  - **`EnvironmentIds`** :span[array of string]{.type-label}
  - **`EnvironmentTags`** :span[array of string]{.type-label}
  - **`Id`** :span[string]{.type-label}
  - **`Name`** :span[string]{.type-label}  
    Minimum length 1.
  - **`TenantIds`** :span[array of string]{.type-label}
  - **`TenantTags`** :span[array of string]{.type-label}
  - **`Type`** :span[string]{.type-label}
- **`SpaceId`** :span[string]{.type-label}  
  The ID of the space containing the approval rule.
- **`TenantApprovalStrategy`** :span[string]{.type-label}  
  Whether tenanted deployments need approving once per release, or once per tenant. ["PerRelease", "PerTenant"].

:::api-example{label="Response"}
```json
{
  "AllowCrossGroupApproval": false,
  "AllowSelfApproval": false,
  "ApprovalGroups": [
    {
      "ApprovingTeamIds": [
        "Teams-1",
        "..."
      ],
      "ApprovingUserIds": [
        "Users-1",
        "..."
      ],
      "Id": "string",
      "MinimumApproversRequired": 0,
      "Name": "string"
    }
  ],
  "DeploymentApprovalStrategy": "string",
  "Description": "string",
  "Id": "string",
  "IsDisabled": false,
  "Name": "string",
  "Scopes": [
    {
      "EnvironmentIds": [
        "Environments-1",
        "..."
      ],
      "EnvironmentTags": [
        "string"
      ],
      "Id": "string",
      "Name": "string",
      "TenantIds": [
        "Tenants-1",
        "..."
      ],
      "TenantTags": [
        "string"
      ],
      "Type": "string"
    }
  ],
  "SpaceId": "Spaces-1",
  "TenantApprovalStrategy": "string"
}
```
:::
