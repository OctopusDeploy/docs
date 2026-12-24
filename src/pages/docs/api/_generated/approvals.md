---
layout: src/layouts/Api.astro
pubDate: 2026-12-02
modDate: 2026-12-02
title: Approvals
---

## Get a list of all approvals for a server task approval

:endpoint{method="GET" path="/api/\{spaceId\}/servertaskapprovals/\{serverTaskApprovalId\}/approvals"}

Also reachable at `/api/spaces/{spaceIdentifier}/servertaskapprovals/{serverTaskApprovalId}/approvals`.

**Path Parameters**

- **`serverTaskApprovalId`** :span[string]{.type-label} *(required)*  
  The id of the Server Task Approval.
- **`spaceId`** :span[string]{.type-label} *(required)*  
  The id of the space for the server task approval.

**Response**

`200` — Success

- **`ApprovalGroupId`** :span[string]{.type-label}
- **`ApproverActorType`** :span[enum]{.type-label}  
  Allowed values: `Unknown`, `System`, `User`, `Agent`, `ServiceAccount`.
- **`ApproverDisplayName`** :span[string]{.type-label}
- **`ApproverEmailAddress`** :span[string]{.type-label}
- **`ApproverUsername`** :span[string]{.type-label}
- **`Id`** :span[string]{.type-label}
- **`Name`** :span[string]{.type-label}
- **`Notes`** :span[string]{.type-label}
- **`ServerTaskApprovalId`** :span[string]{.type-label}
- **`SpaceId`** :span[string]{.type-label}
- **`Status`** :span[string]{.type-label}
- **`UserId`** :span[string]{.type-label}

:::api-example{label="Response"}
```json
[
  {
    "ApprovalGroupId": "string",
    "ApproverActorType": "Unknown",
    "ApproverDisplayName": "string",
    "ApproverEmailAddress": "string",
    "ApproverUsername": "string",
    "Id": "string",
    "Name": "string",
    "Notes": "string",
    "ServerTaskApprovalId": "string",
    "SpaceId": "Spaces-1",
    "Status": "string",
    "UserId": "Users-1"
  }
]
```
:::

## Create a new Approval

:endpoint{method="POST" path="/api/\{spaceId\}/servertaskapprovals/\{serverTaskApprovalId\}/approvals"}

Also reachable at `/api/spaces/{spaceIdentifier}/servertaskapprovals/{serverTaskApprovalId}/approvals`.

**Path Parameters**

- **`serverTaskApprovalId`** :span[string]{.type-label} *(required)*  
  The Server Task Approval id.
- **`spaceId`** :span[string]{.type-label} *(required)*  
  The id of the space for the Approval.

**Request Body**

- **`ApprovalGroupId`** :span[string]{.type-label}  
  The approval group this approval counts toward. Needed when you're in more than one of the rule's approval groups and one approval can't count toward several.
- **`Notes`** :span[string]{.type-label} *(required)*  
  A reason for approving or rejecting the deployment. Minimum length 1.
- **`ServerTaskApprovalId`** :span[string]{.type-label} *(required)*  
  The Server Task Approval id.
- **`SpaceId`** :span[string]{.type-label} *(required)*  
  The id of the space for the Approval.
- **`Status`** :span[string]{.type-label} *(required)*  
  Approve or reject the deployment. ["Approved", "Rejected"].

:::api-example{label="Request"}
```json
{
  "ApprovalGroupId": "string",
  "Notes": "string",
  "ServerTaskApprovalId": "string",
  "SpaceId": "Spaces-1",
  "Status": "string"
}
```
:::

**Response**

`201` — Created

- **`ApprovalGroupId`** :span[string]{.type-label}
- **`ApproverActorType`** :span[enum]{.type-label}  
  Allowed values: `Unknown`, `System`, `User`, `Agent`, `ServiceAccount`.
- **`ApproverDisplayName`** :span[string]{.type-label}
- **`ApproverEmailAddress`** :span[string]{.type-label}
- **`ApproverUsername`** :span[string]{.type-label}
- **`Id`** :span[string]{.type-label}
- **`Name`** :span[string]{.type-label}
- **`Notes`** :span[string]{.type-label}
- **`ServerTaskApprovalId`** :span[string]{.type-label}
- **`SpaceId`** :span[string]{.type-label}
- **`Status`** :span[string]{.type-label}
- **`UserId`** :span[string]{.type-label}

:::api-example{label="Response"}
```json
{
  "ApprovalGroupId": "string",
  "ApproverActorType": "Unknown",
  "ApproverDisplayName": "string",
  "ApproverEmailAddress": "string",
  "ApproverUsername": "string",
  "Id": "string",
  "Name": "string",
  "Notes": "string",
  "ServerTaskApprovalId": "string",
  "SpaceId": "Spaces-1",
  "Status": "string",
  "UserId": "Users-1"
}
```
:::

## Get an Approval by id

:endpoint{method="GET" path="/api/\{spaceId\}/servertaskapprovals/\{serverTaskApprovalId\}/approvals/\{id\}"}

Also reachable at `/api/spaces/{spaceIdentifier}/servertaskapprovals/{serverTaskApprovalId}/approvals/{id}`.

**Path Parameters**

- **`id`** :span[string]{.type-label} *(required)*  
  The id of the Approval.
- **`serverTaskApprovalId`** :span[string]{.type-label} *(required)*  
  The id of the Server Task Approval.
- **`spaceId`** :span[string]{.type-label} *(required)*  
  The id of the space for the Approval.

**Response**

`200` — Success

- **`ApprovalGroupId`** :span[string]{.type-label}
- **`ApproverActorType`** :span[enum]{.type-label}  
  Allowed values: `Unknown`, `System`, `User`, `Agent`, `ServiceAccount`.
- **`ApproverDisplayName`** :span[string]{.type-label}
- **`ApproverEmailAddress`** :span[string]{.type-label}
- **`ApproverUsername`** :span[string]{.type-label}
- **`Id`** :span[string]{.type-label}
- **`Name`** :span[string]{.type-label}
- **`Notes`** :span[string]{.type-label}
- **`ServerTaskApprovalId`** :span[string]{.type-label}
- **`SpaceId`** :span[string]{.type-label}
- **`Status`** :span[string]{.type-label}
- **`UserId`** :span[string]{.type-label}

:::api-example{label="Response"}
```json
{
  "ApprovalGroupId": "string",
  "ApproverActorType": "Unknown",
  "ApproverDisplayName": "string",
  "ApproverEmailAddress": "string",
  "ApproverUsername": "string",
  "Id": "string",
  "Name": "string",
  "Notes": "string",
  "ServerTaskApprovalId": "string",
  "SpaceId": "Spaces-1",
  "Status": "string",
  "UserId": "Users-1"
}
```
:::

## Modify an Approval

:endpoint{method="PUT" path="/api/\{spaceId\}/servertaskapprovals/\{serverTaskApprovalId\}/approvals/\{id\}"}

Also reachable at `/api/spaces/{spaceIdentifier}/servertaskapprovals/{serverTaskApprovalId}/approvals/{id}`.

**Path Parameters**

- **`id`** :span[string]{.type-label} *(required)*  
  The id of the Approval.
- **`serverTaskApprovalId`** :span[string]{.type-label} *(required)*  
  The id of the Server Task Approval.
- **`spaceId`** :span[string]{.type-label} *(required)*  
  The id of the space for the Approval.

**Request Body**

- **`ApprovalGroupId`** :span[string]{.type-label}  
  The approval group this approval counts toward. Needed when you're in more than one of the rule's approval groups and one approval can't count toward several.
- **`Id`** :span[string]{.type-label} *(required)*  
  The id of the Approval.
- **`Notes`** :span[string]{.type-label} *(required)*  
  A reason for approving or rejecting the deployment. Minimum length 1.
- **`ServerTaskApprovalId`** :span[string]{.type-label} *(required)*  
  The id of the Server Task Approval.
- **`SpaceId`** :span[string]{.type-label} *(required)*  
  The id of the space for the Approval.
- **`Status`** :span[string]{.type-label} *(required)*  
  Approve or reject the deployment. ["Approved", "Rejected"].

:::api-example{label="Request"}
```json
{
  "ApprovalGroupId": "string",
  "Id": "string",
  "Notes": "string",
  "ServerTaskApprovalId": "string",
  "SpaceId": "Spaces-1",
  "Status": "string"
}
```
:::

**Response**

`200` — Success

- **`ApprovalGroupId`** :span[string]{.type-label}
- **`ApproverActorType`** :span[enum]{.type-label}  
  Allowed values: `Unknown`, `System`, `User`, `Agent`, `ServiceAccount`.
- **`ApproverDisplayName`** :span[string]{.type-label}
- **`ApproverEmailAddress`** :span[string]{.type-label}
- **`ApproverUsername`** :span[string]{.type-label}
- **`Id`** :span[string]{.type-label}
- **`Name`** :span[string]{.type-label}
- **`Notes`** :span[string]{.type-label}
- **`ServerTaskApprovalId`** :span[string]{.type-label}
- **`SpaceId`** :span[string]{.type-label}
- **`Status`** :span[string]{.type-label}
- **`UserId`** :span[string]{.type-label}

:::api-example{label="Response"}
```json
{
  "ApprovalGroupId": "string",
  "ApproverActorType": "Unknown",
  "ApproverDisplayName": "string",
  "ApproverEmailAddress": "string",
  "ApproverUsername": "string",
  "Id": "string",
  "Name": "string",
  "Notes": "string",
  "ServerTaskApprovalId": "string",
  "SpaceId": "Spaces-1",
  "Status": "string",
  "UserId": "Users-1"
}
```
:::
