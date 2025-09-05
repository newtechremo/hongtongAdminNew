# Approval Lines API - Create Approval Line

## API Overview
**Endpoint:** `POST /v1/approval-lines/{tongPlaceUUID}`  
**Purpose:** Creates approval workflows for construction site processes with hierarchical approval sequences  
**Scope:** Construction site workflow automation and approval management system  

## Authentication & Authorization
- **Type:** Bearer Token (JWT)
- **Guards:** HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard
- **Entity:** TongPlace (Construction Site)
- **Roles:** OWNER, CO_OWNER (for contractors), OWNER, CO_OWNER, MANAGER (for TongPlace)
- **Hierarchy Strength:** Contractor (0), PartnerCompany (1), TongPlace (2)

## Request Specification

### HTTP Method & URL
```http
POST /v1/approval-lines/{tongPlaceUUID}
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | Construction site identifier |

### Request Body Schema
```json
{
  "category": "string",
  "name": "string",
  "contractorUUID": "string (optional)",
  "partnerCompanyUUID": "string (optional)",
  "approvalItems": [
    {
      "sequenceNo": number,
      "approvalItemPosition": "string",
      "workersRepresentationStatus": "string",
      "userUUID": "string"
    }
  ]
}
```

### Request Body Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `category` | string | Yes | Approval line category/type |
| `name` | string | Yes | Descriptive name for approval line |
| `contractorUUID` | string (UUID) | No | Contractor UUID (if contractor-specific) |
| `partnerCompanyUUID` | string (UUID) | No | Partner company UUID (if partner-specific) |
| `approvalItems` | array | Yes | Sequential approval steps |

### Approval Item Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `sequenceNo` | number | Yes | Order in approval sequence (1, 2, 3...) |
| `approvalItemPosition` | string | Yes | Role/position of approver |
| `workersRepresentationStatus` | string | Yes | Worker representation level |
| `userUUID` | string (UUID) | Yes | Specific user assigned as approver |

## Response Specification

### Success Response (201 Created)
```json
{
  "uuid": "string",
  "category": "Budget Approval",
  "name": "Equipment Purchase Approval Line",
  "pinState": true,
  "tongPlaceUUID": "string",
  "contractorUUID": "string",
  "partnerCompanyUUID": null,
  "approvalItemList": [
    {
      "uuid": "string",
      "sequenceNo": 1,
      "approvalItemPosition": "Site Manager",
      "workersRepresentationStatus": "Primary Supervisor",
      "userUUID": "string",
      "approvalLineUUID": "string",
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z"
    },
    {
      "uuid": "string",
      "sequenceNo": 2,
      "approvalItemPosition": "Project Director",
      "workersRepresentationStatus": "Executive Authority",
      "userUUID": "string",
      "approvalLineUUID": "string",
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z"
    }
  ],
  "createdAt": "2024-01-01T09:00:00.000Z",
  "updatedAt": "2024-01-01T09:00:00.000Z"
}
```

## Business Logic

### Approval Line Rules
- **Maximum Limit**: Up to 3 approval lines per category
- **Pin State**: First approval line in category automatically pinned (default)
- **Sequential Processing**: Approval items processed in sequence number order
- **User Validation**: All specified users must have valid permissions

### Category Management
- **Unique Categories**: Each category can have multiple approval lines
- **Company Specificity**: Approval lines can be contractor or partner company specific
- **Site Context**: All approval lines bound to specific construction sites

### Pin State Logic
- **Auto-Pin**: First approval line in category automatically set as pinned
- **Manual Pin**: Subsequent lines created as unpinned
- **Pin Management**: Only one pinned line allowed per category

## Usage Examples

### Create Contractor Approval Line
```bash
curl -X POST \
  'https://api.hongtong.com/v1/approval-lines/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "category": "Equipment Approval",
    "name": "Heavy Equipment Purchase Approval",
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "approvalItems": [
      {
        "sequenceNo": 1,
        "approvalItemPosition": "Site Supervisor",
        "workersRepresentationStatus": "Primary Authority",
        "userUUID": "user-uuid-1"
      },
      {
        "sequenceNo": 2,
        "approvalItemPosition": "Project Manager", 
        "workersRepresentationStatus": "Executive Authority",
        "userUUID": "user-uuid-2"
      }
    ]
  }'
```

### Create Partner Company Approval Line
```bash
curl -X POST \
  'https://api.hongtong.com/v1/approval-lines/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "category": "Material Approval",
    "name": "Electrical Materials Approval Line",
    "partnerCompanyUUID": "456e7890-e12b-34c5-a678-901234567def",
    "approvalItems": [
      {
        "sequenceNo": 1,
        "approvalItemPosition": "Lead Electrician",
        "workersRepresentationStatus": "Technical Authority",
        "userUUID": "user-uuid-3"
      },
      {
        "sequenceNo": 2,
        "approvalItemPosition": "Electrical Supervisor",
        "workersRepresentationStatus": "Supervisory Authority", 
        "userUUID": "user-uuid-4"
      },
      {
        "sequenceNo": 3,
        "approvalItemPosition": "Site Manager",
        "workersRepresentationStatus": "Executive Authority",
        "userUUID": "user-uuid-5"
      }
    ]
  }'
```

### JavaScript Implementation
```javascript
async function createApprovalLine(tongPlaceUUID, approvalLineData) {
  try {
    const response = await fetch(
      `/v1/approval-lines/${tongPlaceUUID}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(approvalLineData)
      }
    );
    
    if (response.ok) {
      const result = await response.json();
      console.log(`Created approval line: ${result.name}`);
      return result;
    }
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  } catch (error) {
    console.error('Failed to create approval line:', error);
    throw error;
  }
}

// Usage example
const approvalLineData = {
  category: 'Safety Approval',
  name: 'Safety Equipment Approval Process',
  contractorUUID: contractorUUID,
  approvalItems: [
    {
      sequenceNo: 1,
      approvalItemPosition: 'Safety Officer',
      workersRepresentationStatus: 'Safety Authority',
      userUUID: safetyOfficerUUID
    },
    {
      sequenceNo: 2,
      approvalItemPosition: 'Site Manager',
      workersRepresentationStatus: 'Executive Authority',
      userUUID: siteManagerUUID
    }
  ]
};

await createApprovalLine(tongPlaceUUID, approvalLineData);
```

## Error Responses
- **400 Bad Request**: Invalid approval line data or exceeded maximum count
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Insufficient permissions for approval line creation
- **409 Conflict**: Maximum approval lines per category exceeded

## Business Applications
- **Budget Approvals**: Multi-level approval for expenditure requests
- **Safety Approvals**: Safety equipment and procedure approvals
- **Material Approvals**: Construction material procurement approvals
- **Change Orders**: Project change approval workflows

## Related APIs
- **Get Approval Lines**: `GET /v1/approval-lines/{tongPlaceUUID}`
- **Search Authorized Person**: `GET /v1/approval-lines/search/authorized-person`
- **Update Pin State**: `PATCH /v1/approval-lines/update-pin-state`
- **Delete Approval Line**: `DELETE /v1/approval-lines/contractors/{tongPlaceUUID}/{approvalLineUUID}`