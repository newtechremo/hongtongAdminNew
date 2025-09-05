# PATCH /v1/consortiums/:consortiumUUID - Update Consortium Information

## Overview
**Endpoint:** `PATCH /v1/consortiums/:consortiumUUID`  
**Description:** Updates consortium information including member details, project assignments, and organizational structure  
**Version:** v1  
**Last Updated:** 2025-08-28

## Authentication & Authorization
- **Authentication Required:** Yes
- **Authorization:** JWT User Token with consortium management permissions
- **Guard:** Context-dependent (JWTUserGuard, JWTBackOfficeAdminGuard)
- **Access Control:** CONSORTIUM_MANAGER or LEAD_COMPANY role required

## Request Parameters

### Path Parameters
| Parameter      | Type   | Required | Description                    |
|----------------|--------|----------|--------------------------------|
| consortiumUUID | string | Yes      | UUID of the consortium to update |

### Request Body
```json
{
  "name": "한강 건설 컨소시엄",
  "leadCompany": {
    "uuid": "456e7890-e89b-12d3-a456-426614174001",
    "contribution": {
      "percentage": 65,
      "amount": 13000000000
    }
  },
  "memberCompanies": [
    {
      "uuid": "789e0123-e89b-12d3-a456-426614174002",
      "role": "PARTNER_CONTRACTOR",
      "contribution": {
        "percentage": 25,
        "amount": 5000000000
      },
      "specializations": ["토목공사", "교량건설", "환경공학"]
    },
    {
      "uuid": "012e3456-e89b-12d3-a456-426614174003",
      "role": "SPECIALIZED_CONTRACTOR",
      "contribution": {
        "percentage": 10,
        "amount": 2000000000
      },
      "specializations": ["기계설비", "전기공사"]
    }
  ],
  "contactInformation": {
    "primaryContact": {
      "name": "박현장",
      "position": "프로젝트 총괄 매니저",
      "phone": "+82-2-1234-5679",
      "email": "project.manager@consortium.co.kr"
    },
    "address": {
      "street": "서울특별시 강남구 테헤란로 456",
      "city": "서울",
      "postalCode": "06143"
    }
  },
  "status": "ACTIVE"
}
```

### Example Request
```http
PATCH /v1/consortiums/123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer <user_jwt_token>
Content-Type: application/json

{
  "name": "한강 건설 컨소시엄",
  "leadCompany": {
    "uuid": "456e7890-e89b-12d3-a456-426614174001",
    "contribution": {
      "percentage": 65,
      "amount": 13000000000
    }
  }
}
```

## Response Format

### Success Response (200)
```json
{
  "consortium": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "name": "한강 건설 컨소시엄",
    "businessNumber": "123-45-67890",
    "establishedDate": "2024-01-15T00:00:00Z",
    "leadCompany": {
      "uuid": "456e7890-e89b-12d3-a456-426614174001",
      "name": "대한건설 주식회사",
      "role": "LEAD_CONTRACTOR",
      "contribution": {
        "percentage": 65,
        "amount": 13000000000,
        "currency": "KRW"
      }
    },
    "memberCompanies": [
      {
        "uuid": "789e0123-e89b-12d3-a456-426614174002",
        "name": "동부건설 주식회사",
        "role": "PARTNER_CONTRACTOR",
        "joinDate": "2024-01-20T00:00:00Z",
        "contribution": {
          "percentage": 25,
          "amount": 5000000000,
          "currency": "KRW"
        },
        "specializations": ["토목공사", "교량건설", "환경공학"]
      },
      {
        "uuid": "012e3456-e89b-12d3-a456-426614174003",
        "name": "서울기계설비",
        "role": "SPECIALIZED_CONTRACTOR",
        "joinDate": "2024-01-25T00:00:00Z",
        "contribution": {
          "percentage": 10,
          "amount": 2000000000,
          "currency": "KRW"
        },
        "specializations": ["기계설비", "전기공사"]
      }
    ],
    "contactInformation": {
      "primaryContact": {
        "name": "박현장",
        "position": "프로젝트 총괄 매니저",
        "phone": "+82-2-1234-5679",
        "email": "project.manager@consortium.co.kr"
      },
      "address": {
        "street": "서울특별시 강남구 테헤란로 456",
        "city": "서울",
        "postalCode": "06143",
        "country": "대한민국"
      }
    },
    "status": "ACTIVE",
    "updatedAt": "2024-08-28T15:30:00Z"
  },
  "changes": {
    "modifiedFields": [
      "leadCompany.contribution.percentage",
      "leadCompany.contribution.amount",
      "contactInformation.primaryContact.name",
      "contactInformation.address.street"
    ],
    "previousValues": {
      "leadCompany.contribution.percentage": 60,
      "leadCompany.contribution.amount": 12000000000
    },
    "updatedBy": {
      "userUUID": "user-123e4567-e89b-12d3-a456-426614174000",
      "userName": "김관리자",
      "timestamp": "2024-08-28T15:30:00Z"
    }
  }
}
```

### Error Responses

#### 400 Bad Request - Validation Error
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "details": {
    "errors": [
      {
        "field": "memberCompanies[0].contribution.percentage",
        "message": "Total contribution percentage must equal 100%"
      },
      {
        "field": "contactInformation.primaryContact.email",
        "message": "Invalid email format"
      }
    ],
    "totalPercentage": 105
  }
}
```

#### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to modify consortium",
  "error": "Forbidden",
  "details": {
    "requiredRole": "CONSORTIUM_MANAGER",
    "userRole": "MEMBER",
    "consortiumUUID": "123e4567-e89b-12d3-a456-426614174000"
  }
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Consortium with UUID 123e4567-e89b-12d3-a456-426614174000 not found",
  "error": "Not Found"
}
```

#### 409 Conflict - Business Rule Violation
```json
{
  "statusCode": 409,
  "message": "Cannot modify consortium with active projects in critical phase",
  "error": "Conflict",
  "details": {
    "activeProjects": 1,
    "criticalPhaseProjects": ["한강교 재건축 프로젝트"],
    "requiredApproval": "PROJECT_STAKEHOLDER_APPROVAL"
  }
}
```

## Request Body Schema

### Partial Update Support
This endpoint supports partial updates. Only provided fields will be updated.

### Field Specifications

#### Basic Information
| Field | Type   | Required | Description                |
|-------|--------|----------|----------------------------|
| name  | string | No       | Consortium display name    |
| status| string | No       | ACTIVE, INACTIVE, DISSOLVED |

#### Lead Company Updates
```json
{
  "leadCompany": {
    "uuid": "string",           // Optional: Change lead company
    "contribution": {
      "percentage": "number",   // 0-100
      "amount": "number"        // KRW amount
    }
  }
}
```

#### Member Company Updates
```json
{
  "memberCompanies": [
    {
      "uuid": "string",         // Required: Company UUID
      "role": "string",         // PARTNER_CONTRACTOR, SPECIALIZED_CONTRACTOR
      "contribution": {
        "percentage": "number", // 0-100
        "amount": "number"      // KRW amount
      },
      "specializations": ["string"] // Array of specialization areas
    }
  ]
}
```

## Business Logic & Features

### Contribution Validation
- **Percentage Total:** All member contributions must sum to 100%
- **Amount Consistency:** Contribution amounts must align with project contracts
- **Role Restrictions:** Lead company must maintain majority contribution
- **Specialization Mapping:** Specializations must align with company capabilities

### Change Management
- **Audit Trail:** All changes logged with user attribution and timestamps
- **Impact Assessment:** Validates impact on active projects before applying changes
- **Notification System:** Notifies affected stakeholders of consortium changes
- **Rollback Support:** Maintains change history for potential rollbacks

### Business Rules
- **Active Project Protection:** Restricts changes during critical project phases
- **Stakeholder Approval:** Major changes may require stakeholder approval
- **Legal Compliance:** Ensures changes comply with consortium agreements
- **Financial Validation:** Validates financial changes against project budgets

## Korean Construction Industry Context

### Regulatory Compliance
- **Construction Industry Law:** Ensures updates comply with Korean construction regulations
- **Joint Venture Requirements:** Adheres to Korean joint venture modification procedures
- **Public Works Standards:** Maintains compliance with public construction project requirements
- **Business Registration:** Updates may trigger business registration modifications

### Industry Practices
- **Consortium Governance:** Supports Korean construction consortium management practices
- **Stakeholder Management:** Handles complex stakeholder relationships in large projects
- **Financial Transparency:** Maintains transparency required by Korean construction industry
- **Risk Distribution:** Manages risk distribution among consortium members

## Implementation Notes

### Validation Pipeline
- **Field Validation:** Individual field format and range validation
- **Business Rule Validation:** Cross-field and business logic validation
- **Dependency Checking:** Validates against related entities (projects, companies)
- **Permission Verification:** Ensures user has necessary permissions for changes

### Transaction Management
- **Atomic Updates:** All changes applied atomically or rolled back
- **Concurrent Access:** Handles concurrent modification attempts
- **Data Consistency:** Maintains referential integrity across related entities
- **Event Triggering:** Triggers relevant business events upon successful update

## Usage Examples

### Update Lead Company Contribution
```javascript
const updateData = {
  leadCompany: {
    contribution: {
      percentage: 65,
      amount: 13000000000
    }
  }
};

const response = await fetch(
  '/v1/consortiums/123e4567-e89b-12d3-a456-426614174000',
  {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updateData)
  }
);
```

### Add New Member Company
```javascript
const updateData = {
  memberCompanies: [
    {
      uuid: "new-company-uuid",
      role: "SPECIALIZED_CONTRACTOR",
      contribution: {
        percentage: 5,
        amount: 1000000000
      },
      specializations: ["환경공학", "지질조사"]
    }
  ]
};
```

### Update Contact Information
```javascript
const updateData = {
  contactInformation: {
    primaryContact: {
      name: "이새로운",
      position: "프로젝트 디렉터",
      phone: "+82-2-9876-5432",
      email: "new.director@consortium.co.kr"
    }
  }
};
```

## Related APIs
- `GET /v1/consortiums/:consortiumUUID` - Get consortium details
- `POST /v1/consortiums` - Create new consortium
- `DELETE /v1/consortiums/:consortiumUUID` - Dissolve consortium
- `GET /v1/consortiums/:consortiumUUID/audit-log` - View change history

## Important Considerations

⚠️ **Impact Assessment:** Changes to consortium structure may affect active projects and require stakeholder notification.

⚠️ **Legal Implications:** Significant changes may require amendments to consortium agreements and regulatory filings.

⚠️ **Financial Reconciliation:** Contribution changes may trigger financial reconciliation processes with project budgets.

💡 **Change Approval:** Major structural changes may require approval from all consortium members or project stakeholders.