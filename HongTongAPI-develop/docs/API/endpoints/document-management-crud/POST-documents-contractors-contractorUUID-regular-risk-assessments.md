# POST /v1/documents/contractors/:contractorUUID/regular-risk-assessments

## Overview

Create regular risk assessments for contractors - a critical safety compliance endpoint for managing routine, ongoing risk assessments that are required by Korean construction safety regulations on a regular, recurring basis.

**Category:** Document Management - Safety & Compliance  
**Priority:** HIGH (Safety Critical)  
**Authentication:** JWT Required  
**Authorization:** Role-based access (Owner, Co-Owner, Manager)

## Korean Construction Safety Context

Regular risk assessments (정기 위험성 평가) are mandatory recurring safety evaluations required by Korean construction safety regulations. Unlike occasional risk assessments (수시 위험성 평가) which are triggered by specific incidents or changes, regular assessments are conducted on scheduled intervals to ensure ongoing compliance with safety standards.

### Assessment Type Distinctions

| Assessment Type | Korean Term | Purpose | Frequency | Trigger |
|----------------|-------------|---------|-----------|---------|
| **First** (최초) | 최초 위험성 평가 | Initial comprehensive safety evaluation | Once per project start | Project initiation |
| **Regular** (정기) | 정기 위험성 평가 | Routine scheduled safety compliance | Periodic (monthly/quarterly) | Scheduled intervals |
| **Occasional** (수시) | 수시 위험성 평가 | Event-triggered safety response | As needed | Incidents, changes, violations |

## Endpoint Information

- **URL:** `/v1/documents/contractors/:contractorUUID/regular-risk-assessments`
- **Method:** POST
- **Content-Type:** `application/json`
- **Summary:** 시공사 정기 위험성 평가 문서 생성 API (Create contractor regular risk assessment document)

## Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT authentication validation
- `EmergencySirenGuard` - Emergency state compliance check
- `RoleGuard` - Role-based authorization

### Authorized Roles
- `OWNER` - Full access to create regular assessments
- `CO_OWNER` - Full access to create regular assessments  
- `MANAGER` - Full access to create regular assessments

## Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | UUID of the contractor for whom the regular risk assessment is being created |

### Request Body

The request uses `CreateContractorFirstRiskAssessmentDocumentBodyDto` which extends `CreateRiskAssessmentBodyBaseDto`:

#### Base Fields (CreateRiskAssessmentBodyBaseDto)

```json
{
  "tongPlaceUUID": "string",
  "approveLineUUID": "string", 
  "type": "DOCUMENT_API_PATH_ENUM",
  "startDate": "2024-01-01T00:00:00.000Z",
  "endDate": "2024-12-31T23:59:59.000Z",
  "timeZone": "Asia/Seoul"
}
```

#### Extended Fields (CreateContractorFirstRiskAssessmentDocumentBodyDto)

```json
{
  "partnerCompanyUUID": "string",
  "riskMode": "RiskLevel | Frequency",
  "constructionTypes": [
    {
      "majorCategory": {
        "uuid": "string",
        "text": "string",
        "subCategories": [
          {
            "uuid": "string", 
            "text": "string",
            "riskFactorCategories": [
              {
                "uuid": "string",
                "text": "string",
                "riskLevel": "HIGH | MIDDLE | LOW"
              }
            ]
          }
        ]
      }
    }
  ]
}
```

#### Field Descriptions

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `tongPlaceUUID` | UUID v4 | Yes | UUID of the construction site (현장) |
| `approveLineUUID` | UUID v4 | Yes | UUID of the approval workflow line for document authorization |
| `type` | DOCUMENT_API_PATH_ENUM | Yes | Document type classification for API routing context |
| `startDate` | ISO Date String | Yes | Work period start date for the assessment coverage |
| `endDate` | ISO Date String | Yes | Work period end date for the assessment coverage |
| `timeZone` | TIME_ZONE enum | Optional | IANA timezone identifier (defaults to site timezone) |
| `partnerCompanyUUID` | UUID v4 | Optional | Partner company UUID if assessment involves subcontractor |
| `riskMode` | RiskLevelMode | Yes | Assessment evaluation mode: `RiskLevel` (상중하) or `Frequency` (빈도강도) |
| `constructionTypes` | Array | Yes | Construction work categories with risk factor analysis |

#### Risk Assessment Modes

```typescript
enum RiskLevelMode {
  Frequency = 0,  // 빈도강도 - Frequency/intensity based risk evaluation
  RiskLevel = 1   // 상중하 - High/Medium/Low risk level evaluation  
}

enum RiskLevel {
  HIGH = 0,    // 상 - High risk
  MIDDLE = 1,  // 중 - Medium risk  
  LOW = 2      // 하 - Low risk
}
```

## Construction Types Structure

The `constructionTypes` array contains hierarchical risk categorization:

### Major Category (대분류)
- Contains overall construction work classification
- Has multiple sub-categories for detailed breakdown

### Sub Categories (소분류)  
- Specific work type classifications within major category
- Contains risk factor analyses for each work type

### Risk Factor Categories (위험요인)
- Individual risk elements identified for each work type
- Each has associated risk level assessment
- Includes counter-measures for risk mitigation

## Request Example

```json
{
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "approveLineUUID": "987fcdeb-51a2-43d1-b234-567890123456", 
  "type": "REGULAR_RISK_ASSESSMENT",
  "startDate": "2024-01-01T00:00:00.000Z",
  "endDate": "2024-01-31T23:59:59.000Z",
  "timeZone": "Asia/Seoul",
  "partnerCompanyUUID": "456e7890-e12b-34d5-c678-901234567890",
  "riskMode": "RiskLevel",
  "constructionTypes": [
    {
      "majorCategory": {
        "uuid": "111e2222-e33b-44d5-c666-777888999000",
        "text": "고소작업 (High-altitude work)",
        "subCategories": [
          {
            "uuid": "222e3333-e44b-55d6-c777-888999000111",
            "text": "건물 외벽 청소 (Building exterior cleaning)",
            "riskFactorCategories": [
              {
                "uuid": "333e4444-e55b-66d7-c888-999000111222",
                "text": "추락 위험 (Fall risk)",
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

## Response

### Success Response (201 Created)

The API returns `CreateRegularRiskAssessmentDocumentSuccessResponse` which extends `FirstAssessmentDocumentBaseResponse`:

```json
{
  "regularRiskAssessmentDocument": {
    "_id": "507f1f77bcf86cd799439011",
    "isSingleTongPlaceDocument": false,
    "contractor": {
      "uuid": "contractor-uuid",
      "name": "삼성건설",
      "contractorCoordinated": [126.9778, 37.5665]
    },
    "partnerCompany": {
      "uuid": "partner-company-uuid", 
      "name": "협력업체명",
      "partnerCompanyCoordinated": [126.9778, 37.5665]
    },
    "tongPlace": {
      "uuid": "tong-place-uuid",
      "name": "서울역 재개발 현장",
      "tongPlaceCoordinated": [126.9778, 37.5665]
    },
    "kind": "RegularRiskAssessmentDocument",
    "startedAt": "2024-01-01T00:00:00.000Z",
    "endedAt": "2024-01-31T23:59:59.000Z", 
    "isApproved": false,
    "approvalLine": {
      "uuid": "approval-line-uuid",
      "name": "정기 위험성평가 승인라인",
      "approvalItemList": [
        {
          "uuid": "approval-item-uuid",
          "ownerUUID": "user-uuid",
          "sequenceNo": 1,
          "name": "김철수",
          "approvalState": false,
          "approvalItemPosition": "현장소장",
          "workersRepresentationStatus": false,
          "profileUUID": "profile-uuid",
          "signImageURL": "https://s3.amazonaws.com/sign-image.png"
        }
      ]
    },
    "constructionTypes": [
      {
        "majorCategory": {
          "uuid": "major-category-uuid",
          "text": "고소작업",
          "subRiskCategories": [
            {
              "uuid": "sub-category-uuid",
              "text": "건물 외벽 청소",
              "riskFactorCategories": [
                {
                  "uuid": "risk-factor-uuid", 
                  "text": "추락 위험",
                  "counterMeasureCategory": {
                    "uuid": "counter-measure-uuid",
                    "text": "안전벨트 착용 및 안전망 설치"
                  }
                }
              ]
            }
          ]
        },
        "constructionStartDate": "2024-01-01T00:00:00.000Z",
        "constructionEndDate": "2024-01-31T23:59:59.000Z"
      }
    ],
    "riskLevelMode": "RiskLevel",
    "createdAt": "2024-01-01T09:00:00.000Z",
    "updatedAt": "2024-01-01T09:00:00.000Z"
  },
  "approvalLine": {
    "uuid": "approval-line-uuid",
    "name": "정기 위험성평가 승인라인"
  },
  "riskAssessmentUnConfirmedList": [
    {
      "userUUID": "user-uuid-1",
      "name": "김철수",
      "profileType": "CONTRACTOR",
      "confirmed": false
    }
  ]
}
```

### Response Fields Description

| Field | Type | Description |
|-------|------|-------------|
| `regularRiskAssessmentDocument` | Object | Complete regular risk assessment document data |
| `_id` | MongoDB ObjectId | Document identifier in MongoDB |
| `isSingleTongPlaceDocument` | boolean | Whether this is a single-site specific document |
| `contractor` | Object | Contractor organization details (if applicable) |
| `partnerCompany` | Object | Partner company details (if assessment involves subcontractor) |
| `tongPlace` | Object | Construction site details where assessment applies |
| `kind` | string | Document type: "RegularRiskAssessmentDocument" |
| `startedAt` / `endedAt` | ISO Date | Assessment coverage period |
| `isApproved` | boolean | Overall approval status (false until all approvals complete) |
| `approvalLine` | Object | Approval workflow configuration |
| `constructionTypes` | Array | Detailed risk categorization and assessment data |
| `riskLevelMode` | RiskLevelMode | Assessment evaluation methodology used |
| `riskAssessmentUnConfirmedList` | Array | List of workers who haven't confirmed receipt |

## Business Logic Flow

### 1. Resource Validation
- Validates contractor exists and is accessible
- Validates construction site (tongPlace) exists
- Validates approval line configuration
- Validates partner company (if provided)

### 2. Document Creation  
- Creates new regular risk assessment document in MongoDB
- Associates with contractor, site, and approval workflow
- Transforms construction types data into document schema
- Sets document type and assessment period

### 3. Confirmation List Initialization
- Identifies workers requiring document confirmation
- Creates unconfirmed list based on attendance history
- Differentiates between contractor vs partner company workers
- Sets up tracking for compliance verification

### 4. Approval Workflow Activation
- Links document to configured approval line
- Notifies designated approvers via FCM push notifications
- Sets initial approval state to pending
- Tracks approval sequence and hierarchy

## Korean Construction Safety Compliance

### Regulatory Requirements
- **산업안전보건법** (Occupational Safety and Health Act) compliance
- **건설업 산업안전보건관리비 계상 및 사용기준** (Construction Industry Safety Management Cost Standards)
- Regular assessment frequency mandated by Korean safety regulations
- Documentation retention requirements for government inspections

### Assessment Scheduling
- **Monthly Regular Assessments**: Required for major construction projects
- **Quarterly Comprehensive Reviews**: Full site safety evaluation cycles  
- **Annual Compliance Audits**: Regulatory compliance verification
- **Seasonal Adjustments**: Weather and seasonal risk factor updates

### Key Safety Categories (Korean Construction Context)
1. **고소작업** (High-altitude work) - Fall protection, scaffolding safety
2. **굴착작업** (Excavation work) - Cave-in prevention, underground utilities
3. **중장비작업** (Heavy equipment operation) - Equipment safety, operator certification
4. **전기작업** (Electrical work) - Electrical safety, lockout/tagout procedures
5. **화재예방** (Fire prevention) - Hot work permits, fire safety systems

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "riskMode",
      "message": "riskMode must be a valid enum value"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access",
  "description": "Valid JWT token required"
}
```

### 403 Forbidden  
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions",
  "description": "User role does not have permission to create regular risk assessments"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Resource not found",
  "details": {
    "contractorUUID": "Contractor not found or inaccessible"
  }
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "description": "Emergency siren active or system maintenance"
}
```

## Integration Points

### Pre-Integration Requirements
1. **Contractor Management**: Contractor entity must exist and be accessible
2. **Site Management**: Construction site (tongPlace) must be configured 
3. **Approval Workflows**: Approval line must be established with designated approvers
4. **User Authentication**: JWT token with appropriate role permissions
5. **Risk Categories**: Risk categorization templates should be pre-configured

### Post-Creation Workflows  
1. **FCM Notifications**: Automatic push notifications to approval workflow participants
2. **Worker Confirmations**: Tracking system for worker acknowledgment of safety requirements
3. **Compliance Monitoring**: Integration with regulatory reporting systems
4. **Analytics Integration**: Document creation feeds into safety compliance analytics
5. **Audit Trail**: All document modifications logged for regulatory compliance

### Related Endpoints
- `GET /v1/documents/all-risk-assessment-documents/:tongPlaceUUID` - List all assessments
- `PATCH /v1/documents/contractors/:contractorUUID/risk-assessments/:documentId/approval-state` - Manage approvals
- `POST /v1/documents/contractors/:contractorUUID/occasional-risk-assessments/*` - Create occasional assessments
- `GET /v1/documents/contractors/:contractorUUID/risk-categories/*` - Manage risk categories

## Implementation Notes

### Regular vs First vs Occasional Assessment Differences

| Aspect | First Assessment | Regular Assessment | Occasional Assessment |
|--------|------------------|--------------------|--------------------|
| **Trigger** | Project initiation | Scheduled intervals | Incidents/changes |
| **Scope** | Comprehensive baseline | Routine compliance | Event-specific |
| **Documentation** | Full risk inventory | Updated assessments | Targeted analysis |
| **Approval** | Extended process | Standard workflow | Expedited review |
| **Frequency** | Once per project | Monthly/Quarterly | As needed |

### Performance Considerations
- Document creation involves cross-database transactions (MySQL + MongoDB)
- Large construction type arrays may impact response times
- FCM notification processing happens asynchronously
- Consider pagination for sites with many workers requiring confirmation

### Data Retention
- Regular assessment documents must be retained per Korean regulations
- Audit trails maintained for government inspection requirements  
- Historical assessments support trend analysis and compliance reporting
- Document versions tracked for regulatory change management

## Usage Examples

### Basic Regular Assessment Creation
```bash
curl -X POST \
  'https://api.hongtong.co.kr/v1/documents/contractors/123e4567-e89b-12d3-a456-426614174000/regular-risk-assessments' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <jwt-token>' \
  -d '{
    "tongPlaceUUID": "construction-site-uuid",
    "approveLineUUID": "approval-line-uuid", 
    "type": "REGULAR_RISK_ASSESSMENT",
    "startDate": "2024-02-01T00:00:00.000Z",
    "endDate": "2024-02-29T23:59:59.000Z",
    "riskMode": "RiskLevel",
    "constructionTypes": [...]
  }'
```

### Monthly Compliance Assessment
```bash
# Create monthly regular assessment for compliance cycle
curl -X POST \
  'https://api.hongtong.co.kr/v1/documents/contractors/{contractorUUID}/regular-risk-assessments' \
  -H 'Authorization: Bearer <jwt-token>' \
  -d '{
    "tongPlaceUUID": "site-uuid",
    "approveLineUUID": "monthly-approval-line-uuid",
    "startDate": "2024-03-01T00:00:00.000Z", 
    "endDate": "2024-03-31T23:59:59.000Z",
    "riskMode": "Frequency",
    "constructionTypes": [
      {
        "majorCategory": {
          "text": "정기 안전점검",
          "subCategories": [...]
        }
      }
    ]
  }'
```

This endpoint is fundamental to Korean construction safety compliance, enabling systematic, recurring safety evaluations that meet regulatory requirements while providing comprehensive risk management for construction operations.