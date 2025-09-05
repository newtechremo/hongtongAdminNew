# Create Contractor First Risk Assessment Document

**Endpoint:** `POST /v1/documents/contractors/:contractorUUID`

**Description:** Creates a first-time risk assessment document for a contractor. This is the initial risk assessment that must be completed before construction work begins.

---

## Authentication & Authorization

- **Authentication:** JWT Bearer Token required
- **Authorization Roles:** 
  - OWNER (Contractor Owner)
  - CO_OWNER (Contractor Co-Owner)  
  - MANAGER (Contractor Manager)
- **Guards:** HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard

---

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | ✅ | UUID of the contractor for whom the risk assessment document is being created |

### Request Body
| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `tongPlaceUUID` | string (UUID v4) | ✅ | UUID of the construction site/workplace | - |
| `partnerCompanyUUID` | string (UUID v4) | ❌ | UUID of partner company (only set when creating document for partner company) | - |
| `approveLineUUID` | string (UUID v4) | ✅ | UUID of the approval line for document approval workflow | - |
| `type` | enum | ✅ | Document type - must be `first-risk-assessment` | Values from DOCUMENT_API_PATH_ENUM |
| `startDate` | string (ISO Date) | ✅ | Work period start date | ISO 8601 format |
| `endDate` | string (ISO Date) | ✅ | Work period end date | ISO 8601 format |
| `timeZone` | enum | ❌ | Client timezone (IANA TZ identifier) | TIME_ZONE enum values |
| `riskMode` | enum | ✅ | Risk assessment mode | `RiskLevel` or `Frequency` |
| `constructionTypes` | array | ✅ | List of construction work types with risk categories | See Construction Types Structure |

### Construction Types Structure
```typescript
{
  "majorCategory": {
    "uuid": "string", // UUID of major category
    "text": "string", // Major category name
    "subCategories": [
      {
        "uuid": "string", // UUID of sub category  
        "text": "string", // Sub category name
        "riskFactorCategories": [
          {
            "uuid": "string", // UUID of risk factor
            "text": "string", // Risk factor description
            "riskCounterMeasureCategory": {
              "uuid": "string", // UUID of counter measure
              "text": "string"  // Counter measure description
            },
            "constructionStartDate": "2024-01-01T00:00:00.000Z",
            "constructionEndDate": "2024-01-31T23:59:59.000Z", 
            "riskLevel": "HIGH" | "MEDIUM" | "LOW"
          }
        ]
      }
    ]
  }
}
```

### Request Example
```json
{
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "approveLineUUID": "123e4567-e89b-12d3-a456-426614174001", 
  "type": "first-risk-assessment",
  "startDate": "2024-01-01T00:00:00.000Z",
  "endDate": "2024-01-31T23:59:59.000Z",
  "timeZone": "Asia/Seoul",
  "riskMode": "RiskLevel",
  "constructionTypes": [
    {
      "majorCategory": {
        "uuid": "major-cat-uuid-1",
        "text": "Excavation Work",
        "subCategories": [
          {
            "uuid": "sub-cat-uuid-1", 
            "text": "Foundation Excavation",
            "riskFactorCategories": [
              {
                "uuid": "risk-factor-uuid-1",
                "text": "Cave-in risk during deep excavation",
                "riskCounterMeasureCategory": {
                  "uuid": "counter-measure-uuid-1",
                  "text": "Install proper shoring and sloping"
                },
                "constructionStartDate": "2024-01-01T00:00:00.000Z",
                "constructionEndDate": "2024-01-15T23:59:59.000Z",
                "riskLevel": "HIGH"
              }
            ]
          }
        ]
      }
    }
  ]
}
```

---

## Response Specification

### Success Response (200 OK)
```json
{
  "firstAssessmentDocument": {
    "_id": "60d5ec49e8d4f73d8c8b4567",
    "isSingleTongPlaceDocument": false,
    "contractor": {
      "_id": "60d5ec49e8d4f73d8c8b4560",
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "name": "ABC Construction Co.",
      "contractorCoordinated": [126.9780, 37.5665]
    },
    "partnerCompany": {
      "_id": "60d5ec49e8d4f73d8c8b4561", 
      "uuid": "123e4567-e89b-12d3-a456-426614174001",
      "name": "Partner Construction Co.",
      "partnerCompanyCoordinated": [126.9780, 37.5665]
    },
    "tongPlace": {
      "_id": "60d5ec49e8d4f73d8c8b4562",
      "uuid": "123e4567-e89b-12d3-a456-426614174002", 
      "name": "Seoul Construction Site",
      "tongPlaceCoordinated": [126.9780, 37.5665]
    },
    "approvalLine": {
      "_id": "60d5ec49e8d4f73d8c8b4563",
      "uuid": "123e4567-e89b-12d3-a456-426614174003",
      "name": "Construction Approval Line",
      "approvalItemList": [
        {
          "_id": "60d5ec49e8d4f73d8c8b4564",
          "uuid": "123e4567-e89b-12d3-a456-426614174004",
          "ownerUUID": "123e4567-e89b-12d3-a456-426614174005", 
          "sequenceNo": 1,
          "name": "John Doe",
          "approvalState": false,
          "approvalItemPosition": "Site Manager",
          "workersRepresentationStatus": false,
          "profileUUID": "123e4567-e89b-12d3-a456-426614174006",
          "signImageURL": "https://bucket.s3.amazonaws.com/signatures/sign1.png"
        }
      ]
    },
    "kind": "firstriskassessmentdocuments",
    "startedAt": "2024-01-01T00:00:00.000Z",
    "endedAt": "2024-01-31T23:59:59.000Z", 
    "isApproved": false,
    "riskLevelMode": "RiskLevel",
    "constructionTypes": [
      {
        "_id": "60d5ec49e8d4f73d8c8b4565",
        "majorCategory": {
          "_id": "60d5ec49e8d4f73d8c8b4566", 
          "uuid": "major-cat-uuid-1",
          "text": "Excavation Work",
          "subRiskCategories": [
            {
              "_id": "60d5ec49e8d4f73d8c8b4567",
              "uuid": "sub-cat-uuid-1",
              "text": "Foundation Excavation", 
              "riskFactorCategories": [
                {
                  "_id": "60d5ec49e8d4f73d8c8b4568",
                  "uuid": "risk-factor-uuid-1", 
                  "text": "Cave-in risk during deep excavation",
                  "counterMeasureCategory": {
                    "_id": "60d5ec49e8d4f73d8c8b4569",
                    "uuid": "counter-measure-uuid-1",
                    "text": "Install proper shoring and sloping"
                  }
                }
              ]
            }
          ]
        },
        "constructionStartDate": "2024-01-01T00:00:00.000Z",
        "constructionEndDate": "2024-01-15T23:59:59.000Z"
      }
    ],
    "authorName": "Jane Smith",
    "jobTitle": "Safety Manager", 
    "createdAt": "2024-01-01T09:00:00.000Z",
    "updatedAt": "2024-01-01T09:00:00.000Z"
  }
}
```

### Error Responses

#### 400 Bad Request
- Invalid UUID format
- Missing required fields  
- Invalid enum values
- Invalid date format
- Construction types validation errors

#### 401 Unauthorized
- Missing or invalid JWT token
- Token expired

#### 403 Forbidden  
- User lacks required role permissions
- Access denied to contractor resource

#### 409 Conflict
- Document already exists for the specified period
- Resource conflict

#### 408 Request Timeout
- Request processing timeout

#### 429 Too Many Requests
- Rate limit exceeded

#### 500 Internal Server Error
- Database operation failure
- Unexpected server error

#### 503 Service Unavailable
- Temporary service outage

---

## Business Logic

### Document Creation Process
1. **Resource Validation**: Validates contractor, tongPlace, approvalLine, and optionally partnerCompany exist
2. **Permission Validation**: Ensures user has appropriate role permissions for the contractor
3. **Data Transformation**: Converts dates to tongPlace timezone using `dateTransformToTongPlaceTimeZoneStartOf`
4. **Document Creation**: Creates FirstRiskAssessmentDocument with provided risk categories and construction types
5. **FCM Notification**: Sends push notifications to approvers in the approval line
6. **Transaction Management**: Uses database transaction to ensure data consistency

### Risk Assessment Structure
- **Major Categories**: Top-level work classifications (e.g., "Excavation", "Concrete Work")
- **Sub Categories**: Specific work types within major categories  
- **Risk Factors**: Identified hazards and risks for each work type
- **Counter Measures**: Mitigation strategies for each risk factor
- **Risk Levels**: Assessment of risk severity (HIGH/MEDIUM/LOW or frequency-intensity scores)

### Approval Workflow
- Document requires approval from designated personnel in the approval line
- Approvers receive FCM notifications when document is created
- Document `isApproved` status reflects whether all approvers have signed off
- Sequential approval process based on `sequenceNo` in approval items

---

## Notes

- This endpoint supports both contractor-only documents and contractor-partner company collaborative documents
- The `authorName` is automatically extracted from the JWT token user profile
- Date timezone handling ensures consistency across different client timezones
- Construction types must follow hierarchical structure: Major → Sub → Risk Factor → Counter Measure
- FCM notifications are sent asynchronously after successful document creation
- This is a transactional operation - either all data is saved or none (rollback on error)

---

## Related Operations

- `POST /v1/documents/contractors/:contractorUUID/regular-risk-assessments` - Create regular risk assessment
- `POST /v1/documents/contractors/:contractorUUID/occasional-risk-assessments/risk-level` - Create occasional risk assessment  
- `GET /v1/documents/all-risk-assessment-documents/:tongPlaceUUID` - List all risk assessment documents
- `PATCH /v1/documents/contractors/:contractorUUID/risk-assessments/:documentId` - Update document
- `DELETE /v1/documents/contractors/:contractorUUID/risk-assessments/:documentId` - Delete document