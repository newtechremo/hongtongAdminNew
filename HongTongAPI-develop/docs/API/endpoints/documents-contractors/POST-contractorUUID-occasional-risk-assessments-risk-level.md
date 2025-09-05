# Create Occasional Risk Level Assessment Document

Creates an occasional risk assessment document using risk level methodology (High/Medium/Low). Occasional assessments are triggered by significant changes in work conditions, new hazards, incidents, or safety concerns that require immediate risk evaluation outside of regular assessment cycles.

## Endpoint Details

- **URL**: `/v1/documents/contractors/:contractorUUID/occasional-risk-assessments/risk-level`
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
| `contractorUUID` | string (UUID) | Yes | UUID of the contractor for whom the occasional risk assessment is being created |

## Request Body

### Schema: `CreateOccasionalRiskLevelAssessmentBodyDto`

| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the construction site | Valid UUID v4 |
| `partnerCompanyUUID` | string (UUID) | No | UUID of partner company (if applicable) | Valid UUID v4 |
| `approveLineUUID` | string (UUID) | Yes | UUID of the approval workflow | Valid UUID v4 |
| `type` | string (enum) | Yes | Document API path type | Must be `OCCASIONAL_RISK_LEVEL_ASSESSMENT` |
| `startDate` | string (ISO Date) | Yes | Assessment period start date | ISO 8601 format |
| `endDate` | string (ISO Date) | Yes | Assessment period end date | ISO 8601 format |
| `timeZone` | string (enum) | No | Client timezone identifier | IANA timezone |
| `riskMode` | string (enum) | Yes | Risk assessment mode | Must be `RiskLevel` |
| `constructionTypes` | array | Yes | Construction work categories with risk level assessments | Array of construction type objects |

### Occasional Risk Level Construction Type Structure

Each construction type includes enhanced risk level tracking:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `majorCategory` | object | Yes | Primary work category with enhanced tracking |
| `constructionStartDate` | string (ISO Date) | Yes | Construction work start date |
| `constructionEndDate` | string (ISO Date) | Yes | Construction work end date |

### Major Category Structure (Risk Level)
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `uuid` | string (UUID) | No | Category UUID (if existing) |
| `text` | string | Yes | Category description |
| `subRiskCategories` | array | Yes | Sub-categories with enhanced risk tracking |

### Sub-category Structure (Risk Level)
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `uuid` | string (UUID) | No | Sub-category UUID |
| `text` | string | Yes | Sub-category description |
| `takeActionDate` | string (ISO Date) | Yes | Date action was taken |
| `takeActor` | object | Yes | Person responsible for action |
| `takeActionChecker` | object | Yes | Person who verified action |
| `reviewItems` | array | No | Review comments and feedback |
| `riskFactorCategories` | array | Yes | Risk factors with level assessment |

### Risk Factor Structure (Risk Level)
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `uuid` | string (UUID) | No | Risk factor UUID |
| `text` | string | Yes | Risk factor description |
| `riskLevel` | string (enum) | Yes | Risk level: `HIGH`, `MEDIUM`, `LOW` |
| `riskCounterMeasureCategory` | object | Yes | Counter-measure details |
| `isAcceptable` | boolean | Yes | Whether risk is acceptable |
| `acceptAssignTeams` | array | No | Teams assigned to accept risk (if acceptable) |

### Take Actor Structure
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `uuid` | string (UUID) | Yes | User UUID |
| `permissionProfileUUID` | string (UUID) | Yes | Permission profile UUID |
| `profileType` | string (enum) | Yes | Profile type: contractor, partner company, or site |
| `name` | string | Yes | Actor name |
| `contractorName` | string | No | Contractor name (if different from main contractor) |
| `affiliatedCompany` | string | Yes | Company affiliation |
| `jobTitle` | string | Yes | Job position/title |

### Review Item Structure
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `text` | string | Yes | Review comment text |
| `uuid` | string (UUID) | Yes | Reviewer user UUID |
| `permissionProfileUUID` | string (UUID) | Yes | Reviewer permission profile UUID |
| `name` | string | Yes | Reviewer name |
| `jobTitle` | string | Yes | Reviewer job title |

## Example Request

```json
{
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440001",
  "approveLineUUID": "550e8400-e29b-41d4-a716-446655440002",
  "type": "OCCASIONAL_RISK_LEVEL_ASSESSMENT",
  "startDate": "2024-03-01T00:00:00.000Z",
  "endDate": "2024-03-31T23:59:59.000Z",
  "timeZone": "Asia/Seoul",
  "riskMode": "RiskLevel",
  "constructionTypes": [
    {
      "majorCategory": {
        "text": "신규 중장비 운용",
        "subRiskCategories": [
          {
            "text": "크레인 작업",
            "takeActionDate": "2024-03-01T00:00:00.000Z",
            "takeActor": {
              "uuid": "550e8400-e29b-41d4-a716-446655440020",
              "permissionProfileUUID": "550e8400-e29b-41d4-a716-446655440021",
              "profileType": "CONTRACTOR",
              "name": "이기사",
              "affiliatedCompany": "대한건설",
              "jobTitle": "크레인 오퍼레이터"
            },
            "takeActionChecker": {
              "uuid": "550e8400-e29b-41d4-a716-446655440022",
              "permissionProfileUUID": "550e8400-e29b-41d4-a716-446655440023",
              "profileType": "CONTRACTOR",
              "name": "김안전",
              "affiliatedCompany": "대한건설",
              "jobTitle": "안전관리자"
            },
            "reviewItems": [
              {
                "text": "신규 크레인 도입으로 인한 위험성 재평가 필요",
                "uuid": "550e8400-e29b-41d4-a716-446655440024",
                "permissionProfileUUID": "550e8400-e29b-41d4-a716-446655440025",
                "name": "박검토자",
                "jobTitle": "현장소장"
              }
            ],
            "riskFactorCategories": [
              {
                "text": "중량물 낙하 위험",
                "riskLevel": "HIGH",
                "riskCounterMeasureCategory": {
                  "text": "신호수 배치 및 작업반경 통제"
                },
                "isAcceptable": false,
                "acceptAssignTeams": []
              },
              {
                "text": "전선 접촉 위험",
                "riskLevel": "MEDIUM",
                "riskCounterMeasureCategory": {
                  "text": "전력선 이격거리 확보 및 감시"
                },
                "isAcceptable": true,
                "acceptAssignTeams": [
                  {
                    "uuid": "550e8400-e29b-41d4-a716-446655440026",
                    "teamUUID": "550e8400-e29b-41d4-a716-446655440027",
                    "name": "전기팀"
                  }
                ]
              }
            ]
          }
        ]
      },
      "constructionStartDate": "2024-03-01T00:00:00.000Z",
      "constructionEndDate": "2024-03-31T23:59:59.000Z"
    }
  ]
}
```

## Response

### Success Response (200 OK)

#### Schema: `CreateOccasionalLevelAssessmentDocumentSuccessResponse`

| Field | Type | Description |
|-------|------|-------------|
| `_id` | string | MongoDB document ID |
| `uuid` | string | Document UUID |
| `isSingleTongPlaceDocument` | boolean | Whether this is a single site document |
| `contractor` | object | Contractor information |
| `partnerCompany` | object | Partner company information (if applicable) |
| `tongPlace` | object | Construction site information |
| `kind` | string | Document type: `occasional-risk-assessment-documents` |
| `startedAt` | string (ISO Date) | Assessment period start |
| `endedAt` | string (ISO Date) | Assessment period end |
| `isApproved` | boolean | Overall approval status |
| `approvalLine` | object | Approval workflow details |
| `constructionTypes` | array | Construction types with risk level assessments |
| `riskLevelMode` | string | Always `RiskLevel` for this endpoint |
| `documentConfirmData` | object | Confirmation status data |
| `createdAt` | string (ISO Date) | Document creation timestamp |
| `updatedAt` | string (ISO Date) | Last modification timestamp |

### Document Confirm Data Structure
| Field | Type | Description |
|-------|------|-------------|
| `confirmCount` | number | Number of workers who have confirmed understanding |
| `unConfirmCount` | number | Number of workers who have not yet confirmed |

### Example Success Response

```json
{
  "firstAssessmentDocument": {
    "_id": "65a1b2c3d4e5f6789abcdef5",
    "uuid": "550e8400-e29b-41d4-a716-446655440030",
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
    "kind": "occasional-risk-assessment-documents",
    "startedAt": "2024-03-01T00:00:00.000Z",
    "endedAt": "2024-03-31T23:59:59.000Z",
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
        "_id": "65a1b2c3d4e5f6789abcdef6",
        "majorCategory": {
          "uuid": "550e8400-e29b-41d4-a716-446655440031",
          "text": "신규 중장비 운용",
          "subRiskCategories": [
            {
              "uuid": "550e8400-e29b-41d4-a716-446655440032",
              "text": "크레인 작업",
              "takeActionDate": "2024-03-01T00:00:00.000Z",
              "takeActor": {
                "uuid": "550e8400-e29b-41d4-a716-446655440020",
                "permissionProfileUUID": "550e8400-e29b-41d4-a716-446655440021",
                "profileType": "CONTRACTOR",
                "name": "이기사",
                "affiliatedCompany": "대한건설",
                "jobTitle": "크레인 오퍼레이터"
              },
              "takeActionChecker": {
                "uuid": "550e8400-e29b-41d4-a716-446655440022",
                "permissionProfileUUID": "550e8400-e29b-41d4-a716-446655440023",
                "profileType": "CONTRACTOR",
                "name": "김안전",
                "affiliatedCompany": "대한건설",
                "jobTitle": "안전관리자"
              },
              "reviewItems": [
                {
                  "uuid": "550e8400-e29b-41d4-a716-446655440033",
                  "text": "신규 크레인 도입으로 인한 위험성 재평가 필요",
                  "permissionProfileUUID": "550e8400-e29b-41d4-a716-446655440025",
                  "name": "박검토자",
                  "jobTitle": "현장소장"
                }
              ],
              "riskFactorCategories": [
                {
                  "uuid": "550e8400-e29b-41d4-a716-446655440034",
                  "text": "중량물 낙하 위험",
                  "riskLevel": "HIGH",
                  "counterMeasureCategory": {
                    "uuid": "550e8400-e29b-41d4-a716-446655440035",
                    "text": "신호수 배치 및 작업반경 통제"
                  },
                  "isAcceptable": false,
                  "acceptAssignTeams": []
                },
                {
                  "uuid": "550e8400-e29b-41d4-a716-446655440036",
                  "text": "전선 접촉 위험",
                  "riskLevel": "MEDIUM",
                  "counterMeasureCategory": {
                    "uuid": "550e8400-e29b-41d4-a716-446655440037",
                    "text": "전력선 이격거리 확보 및 감시"
                  },
                  "isAcceptable": true,
                  "acceptAssignTeams": [
                    {
                      "uuid": "550e8400-e29b-41d4-a716-446655440026",
                      "teamUUID": "550e8400-e29b-41d4-a716-446655440027",
                      "name": "전기팀"
                    }
                  ]
                }
              ]
            }
          ]
        },
        "constructionStartDate": "2024-03-01T00:00:00.000Z",
        "constructionEndDate": "2024-03-31T23:59:59.000Z",
        "kind": "occasional-risk-level-construction-type-items"
      }
    ],
    "riskLevelMode": "RiskLevel",
    "documentConfirmData": {
      "confirmCount": 0,
      "unConfirmCount": 25
    },
    "createdAt": "2024-02-28T12:00:00.000Z",
    "updatedAt": "2024-02-28T12:00:00.000Z"
  }
}
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": [
    "riskMode must be RiskLevel for this endpoint",
    "takeActor is required for occasional assessments",
    "takeActionChecker is required for occasional assessments"
  ],
  "error": "Bad Request"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Occasional risk level assessment for this period and scope already exists.",
  "error": "Conflict"
}
```

## Business Logic

### Occasional Assessment Triggers
1. **Equipment Changes**: New machinery or equipment introduction
2. **Process Modifications**: Changes to construction methods or procedures
3. **Incident Response**: Following near-misses or actual incidents
4. **Environmental Changes**: Weather, seasonal, or site condition changes
5. **Personnel Changes**: New workers or role changes requiring risk reassessment
6. **Regulatory Updates**: Changes in safety regulations or standards

### Risk Level Assessment Process
1. **Risk Identification**: Identify specific new or changed risks
2. **Risk Level Determination**: Assess risk as HIGH, MEDIUM, or LOW
3. **Counter-measure Development**: Define specific actions to mitigate risks
4. **Responsibility Assignment**: Assign action takers and verifiers
5. **Acceptability Decision**: Determine if risks are acceptable with measures
6. **Team Assignment**: Assign teams to monitor acceptable risks

### Worker Confirmation System
- **Target Audience**: All affected workers must acknowledge new risks
- **Confirmation Tracking**: System tracks who has and hasn't confirmed
- **Training Requirements**: May trigger additional safety training
- **Compliance Monitoring**: Ensures full workforce awareness before work proceeds

### Review and Approval Process
- **Multi-level Review**: Technical review followed by management approval
- **Expert Input**: Subject matter experts review complex risk assessments
- **Stakeholder Involvement**: Affected teams and partners participate in review
- **Regulatory Compliance**: Ensures alignment with safety regulations

## Integration Points

### Workflow Integration
- **Incident Management**: Can be triggered by incident reporting systems
- **Change Management**: Integrates with project change control processes
- **Training Management**: Triggers safety training for affected personnel
- **Equipment Management**: Links to equipment change notifications

### Notification System
- **Immediate Alerts**: High-risk findings trigger immediate notifications
- **Assignment Notifications**: Action takers and checkers receive assignments
- **Review Requests**: Reviewers notified of pending assessments
- **Confirmation Reminders**: Workers reminded to confirm understanding

### Compliance Tracking
- **Regulatory Alignment**: Ensures occasional assessments meet legal requirements
- **Audit Trails**: Complete documentation for regulatory inspections
- **Performance Metrics**: Tracks frequency and effectiveness of occasional assessments
- **Continuous Improvement**: Feeds lessons learned into future assessments

## Performance Considerations

### Real-time Processing
- Occasional assessments often need rapid processing for urgent safety situations
- Optimized workflows for emergency risk assessment scenarios
- Priority processing for high-risk scenarios

### Scalability
- Support for multiple concurrent occasional assessments
- Efficient handling of large numbers of worker confirmations
- Optimized notification delivery for urgent communications

This endpoint provides the flexibility needed for responsive safety management, ensuring that emerging risks are quickly identified, assessed, and mitigated through proper risk level evaluation and worker engagement.