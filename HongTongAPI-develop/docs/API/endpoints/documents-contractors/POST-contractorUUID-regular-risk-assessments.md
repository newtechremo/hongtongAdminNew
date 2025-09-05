# Create Regular Risk Assessment Document

Creates a regular (periodic) risk assessment document for ongoing safety monitoring. Regular risk assessments are mandatory periodic evaluations to ensure continued safety compliance throughout the construction project lifecycle.

## Endpoint Details

- **URL**: `/v1/documents/contractors/:contractorUUID/regular-risk-assessments`
- **Method**: `POST`
- **Content Type**: `application/json`

## Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token authentication
- `EmergencySirenGuard` - Emergency status check
- `RoleGuard` - Role-based access control

### Required Roles
User must have one of these roles for the specified contractor:
- `OWNER` - Full contractor access
- `CO_OWNER` - Co-ownership permissions  
- `MANAGER` - Management-level access

### Authorization Header
```
Authorization: Bearer <JWT_TOKEN>
```

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID) | Yes | UUID of the contractor for whom the regular risk assessment is being created |

## Request Body

### Schema: `CreateContractorFirstRiskAssessmentDocumentBodyDto`

The regular risk assessment uses the same structure as the first risk assessment but with `type` set to regular assessment mode.

| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the construction site | Valid UUID v4 |
| `partnerCompanyUUID` | string (UUID) | No | UUID of partner company (if applicable) | Valid UUID v4 |
| `approveLineUUID` | string (UUID) | Yes | UUID of the approval workflow | Valid UUID v4 |
| `type` | string (enum) | Yes | Document API path type | Must be `REGULAR_RISK_ASSESSMENT` |
| `startDate` | string (ISO Date) | Yes | Assessment period start date | ISO 8601 format |
| `endDate` | string (ISO Date) | Yes | Assessment period end date | ISO 8601 format |
| `timeZone` | string (enum) | No | Client timezone identifier | IANA timezone |
| `riskMode` | string (enum) | Yes | Risk assessment mode | `RiskLevel` or `Frequency` |
| `constructionTypes` | array | Yes | Updated construction work categories | Array of construction type objects |

### Key Differences from First Risk Assessment

1. **Type Field**: Must be set to `REGULAR_RISK_ASSESSMENT`
2. **Baseline Reference**: Should reference existing first risk assessment
3. **Change Documentation**: Focus on changes since last assessment
4. **Compliance Period**: Tied to regulatory review cycles

### Construction Type Updates
Regular assessments allow for:
- **New Risk Categories**: Addition of newly identified risks
- **Risk Level Changes**: Updates to existing risk levels based on experience
- **Counter-measure Refinements**: Improved safety measures based on lessons learned
- **Schedule Adjustments**: Modified construction timelines

## Example Request

```json
{
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440001",
  "approveLineUUID": "550e8400-e29b-41d4-a716-446655440002",
  "type": "REGULAR_RISK_ASSESSMENT",
  "startDate": "2024-02-15T00:00:00.000Z",
  "endDate": "2024-05-15T23:59:59.000Z",
  "timeZone": "Asia/Seoul",
  "riskMode": "RiskLevel",
  "constructionTypes": [
    {
      "majorCategory": {
        "uuid": "550e8400-e29b-41d4-a716-446655440007",
        "text": "토공사",
        "subCategories": [
          {
            "uuid": "550e8400-e29b-41d4-a716-446655440008",
            "text": "굴착작업",
            "riskFactorCategories": [
              {
                "uuid": "550e8400-e29b-41d4-a716-446655440009",
                "text": "토사붕괴 위험",
                "riskCounterMeasureCategory": {
                  "uuid": "550e8400-e29b-41d4-a716-44665544000a",
                  "text": "개선된 안전시설 설치 및 일일점검"
                },
                "constructionStartDate": "2024-02-15T00:00:00.000Z",
                "constructionEndDate": "2024-03-15T23:59:59.000Z",
                "riskLevel": "MEDIUM"
              },
              {
                "text": "지하매설물 파손위험",
                "riskCounterMeasureCategory": {
                  "text": "사전 지하매설물 탐사 및 표시"
                },
                "constructionStartDate": "2024-02-15T00:00:00.000Z",
                "constructionEndDate": "2024-03-15T23:59:59.000Z",
                "riskLevel": "HIGH"
              }
            ]
          }
        ]
      }
    },
    {
      "majorCategory": {
        "text": "철근콘크리트공사",
        "subCategories": [
          {
            "text": "거푸집작업",
            "riskFactorCategories": [
              {
                "text": "추락위험",
                "riskCounterMeasureCategory": {
                  "text": "안전대 착용 및 안전난간 설치"
                },
                "constructionStartDate": "2024-03-01T00:00:00.000Z",
                "constructionEndDate": "2024-04-30T23:59:59.000Z",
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

### Success Response (200 OK)

#### Schema: `CreateRegularRiskAssessmentDocumentSuccessResponse`

The response structure is identical to the first risk assessment response, with the following key differences:

| Field | Type | Description |
|-------|------|-------------|
| `kind` | string | Will be `regular-risk-assessment-documents` |
| `_id` | string | New MongoDB document ID for this assessment |
| `createdAt` | string | Creation timestamp for this regular assessment |

### Example Success Response

```json
{
  "firstAssessmentDocument": {
    "_id": "65a1b2c3d4e5f6789abcdef2",
    "uuid": "550e8400-e29b-41d4-a716-446655440011",
    "isSingleTongPlaceDocument": false,
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "name": "대한건설",
      "contractorCoordinated": [127.0276, 37.4979]
    },
    "tongPlace": {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "name": "서울역 재개발현장",
      "tongPlaceCoordinated": [126.9784, 37.5547]
    },
    "kind": "regular-risk-assessment-documents",
    "startedAt": "2024-02-15T00:00:00.000Z",
    "endedAt": "2024-05-15T23:59:59.000Z",
    "isApproved": false,
    "approvalLine": {
      "uuid": "550e8400-e29b-41d4-a716-446655440002",
      "name": "시공사 안전관리 승인라인",
      "approvalItemList": [
        {
          "uuid": "550e8400-e29b-41d4-a716-446655440004",
          "ownerUUID": "550e8400-e29b-41d4-a716-446655440005",
          "sequenceNo": 1,
          "name": "김안전",
          "approvalState": false,
          "approvalItemPosition": "안전관리자",
          "workersRepresentationStatus": true,
          "profileUUID": "550e8400-e29b-41d4-a716-446655440006",
          "signImageURL": "https://example.s3.amazonaws.com/signatures/kim.png"
        }
      ]
    },
    "constructionTypes": [
      {
        "_id": "65a1b2c3d4e5f6789abcdef3",
        "majorCategory": {
          "uuid": "550e8400-e29b-41d4-a716-446655440007",
          "text": "토공사",
          "subRiskCategories": [
            {
              "uuid": "550e8400-e29b-41d4-a716-446655440008",
              "text": "굴착작업",
              "riskFactorCategories": [
                {
                  "uuid": "550e8400-e29b-41d4-a716-446655440009",
                  "text": "토사붕괴 위험",
                  "counterMeasureCategory": {
                    "uuid": "550e8400-e29b-41d4-a716-44665544000a",
                    "text": "개선된 안전시설 설치 및 일일점검"
                  }
                },
                {
                  "uuid": "550e8400-e29b-41d4-a716-44665544000b",
                  "text": "지하매설물 파손위험",
                  "counterMeasureCategory": {
                    "uuid": "550e8400-e29b-41d4-a716-44665544000c",
                    "text": "사전 지하매설물 탐사 및 표시"
                  }
                }
              ]
            }
          ]
        },
        "constructionStartDate": "2024-02-15T00:00:00.000Z",
        "constructionEndDate": "2024-03-15T23:59:59.000Z"
      },
      {
        "_id": "65a1b2c3d4e5f6789abcdef4",
        "majorCategory": {
          "uuid": "550e8400-e29b-41d4-a716-44665544000d",
          "text": "철근콘크리트공사",
          "subRiskCategories": [
            {
              "uuid": "550e8400-e29b-41d4-a716-44665544000e",
              "text": "거푸집작업",
              "riskFactorCategories": [
                {
                  "uuid": "550e8400-e29b-41d4-a716-44665544000f",
                  "text": "추락위험",
                  "counterMeasureCategory": {
                    "uuid": "550e8400-e29b-41d4-a716-446655440010",
                    "text": "안전대 착용 및 안전난간 설치"
                  }
                }
              ]
            }
          ]
        },
        "constructionStartDate": "2024-03-01T00:00:00.000Z",
        "constructionEndDate": "2024-04-30T23:59:59.000Z"
      }
    ],
    "riskLevelMode": "RiskLevel",
    "createdAt": "2024-02-10T12:00:00.000Z",
    "updatedAt": "2024-02-10T12:00:00.000Z"
  }
}
```

## Error Responses

Error responses follow the same structure as the first risk assessment endpoint:

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": [
    "type must be REGULAR_RISK_ASSESSMENT",
    "Regular risk assessment requires existing first assessment"
  ],
  "error": "Bad Request"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Regular risk assessment for this period already exists.",
  "error": "Conflict"
}
```

## Business Logic

### Regular Assessment Requirements
1. **First Assessment Dependency**: A first risk assessment must exist before creating regular assessments
2. **Periodic Schedule**: Regular assessments typically follow mandated review cycles (e.g., quarterly, bi-annually)
3. **Continuity Validation**: System checks for assessment continuity and gaps in coverage
4. **Change Documentation**: Tracks changes from previous assessments

### Risk Evolution Tracking
- **Risk Level Changes**: Documents how risk levels have evolved based on actual site experience
- **New Risk Identification**: Captures risks discovered during ongoing work
- **Counter-measure Effectiveness**: Evaluates and updates safety measures based on performance
- **Lessons Learned Integration**: Incorporates knowledge from incidents or near-misses

### Compliance Scheduling
- **Regulatory Cycles**: Aligns with Korean construction safety law requirements
- **Project Milestones**: Can be triggered by major project phase changes
- **Incident Response**: May be required following safety incidents
- **Authority Requests**: Can be mandated by safety inspectors

### Version Control
- **Assessment Chain**: Links to previous assessments for change tracking
- **Approval History**: Maintains complete approval audit trail
- **Document Relationships**: References related safety documents and incidents

## Integration Points

### Relationship Management
- **Previous Assessments**: Links to and references earlier risk assessments
- **Incident Reports**: Correlates with any safety incidents since last assessment
- **Training Records**: May reference updated safety training based on new risks
- **Equipment Updates**: Documents changes in machinery or safety equipment

### Compliance Reporting
- **Regulatory Submissions**: Generates reports for safety authority submissions
- **Audit Preparation**: Provides documentation for safety audits
- **Insurance Requirements**: Supports insurance compliance documentation
- **Continuous Improvement**: Tracks safety performance trends over time

### Workflow Integration
- **Approval Escalation**: May require additional approvers for significant risk changes
- **Training Triggers**: Can automatically trigger additional safety training
- **Equipment Procurement**: May initiate safety equipment update requests
- **Notification Cascades**: Alerts relevant parties to risk assessment updates

## Performance Considerations

### Data Volume Management
- Regular assessments can generate significant document volumes over project lifecycles
- Efficient querying and indexing for assessment history retrieval
- Archive strategies for completed project assessments

### Processing Optimization
- **Change Detection**: Optimized algorithms to identify and highlight changes from previous assessments
- **Template Reuse**: Efficient copying and updating of assessment structures
- **Bulk Operations**: Support for updating multiple risk factors simultaneously

This endpoint ensures continuous safety oversight throughout construction projects, providing the systematic risk reassessment required for regulatory compliance and optimal safety management.