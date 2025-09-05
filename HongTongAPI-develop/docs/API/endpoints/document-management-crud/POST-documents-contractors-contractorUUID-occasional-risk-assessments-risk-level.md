# POST /v1/documents/contractors/:contractorUUID/occasional-risk-assessments/risk-level

Creates an occasional risk assessment document using **risk level methodology** for construction site safety compliance. This endpoint enables comprehensive safety risk evaluation based on categorical risk levels (HIGH/MEDIUM/LOW) rather than frequency-based calculations.

## 🚨 HIGH PRIORITY SAFETY COMPLIANCE ENDPOINT

This endpoint is critical for Korean construction safety regulations and immediate hazard response workflows. It enables rapid risk assessment when new hazards are identified or working conditions change.

## Endpoint Overview

- **URL**: `/v1/documents/contractors/:contractorUUID/occasional-risk-assessments/risk-level`
- **Method**: `POST`
- **Content-Type**: `application/json`
- **Controller**: `DocumentsContractorsController.createContractorOccasionalRiskLevelAssessmentDocument`
- **Service Method**: `DocumentsService.createOccasionalRiskAssessmentDocument`

## Risk Level vs Risk Frequency Methodology

### Risk Level Approach (This Endpoint)
- **Assessment Method**: Categorical risk classification (HIGH/MEDIUM/LOW)
- **Evaluation Basis**: Qualitative risk assessment based on expert judgment
- **Risk Field**: Single `riskLevel` enum value per risk factor
- **Use Cases**: 
  - Immediate hazard identification
  - Qualitative safety assessments
  - Rapid risk categorization
  - Emergency response situations
- **Korean Safety Standard**: Aligns with categorical risk assessment requirements
- **Decision Speed**: Faster assessment process for urgent safety situations

### Risk Frequency Approach (Alternative Endpoint)
- **Assessment Method**: Quantitative calculation (frequency × priority)
- **Evaluation Basis**: Mathematical risk scoring using probability and impact
- **Risk Fields**: Separate `riskFrequency` and `riskPriority` values with calculation
- **Use Cases**:
  - Detailed quantitative analysis
  - Long-term risk trending
  - Statistical risk modeling
  - Comprehensive safety planning
- **Korean Safety Standard**: Aligns with detailed risk calculation requirements
- **Decision Speed**: More thorough but time-intensive assessment

## Authentication & Authorization

### Required Guards
```typescript
@UseGuards(
  HealthStatusCheckGuard,    // System health verification
  JWTUserGuard,              // JWT token authentication  
  EmergencySirenGuard,       // Emergency status verification
  RoleGuard                  // Role-based access control
)
```

### Required Roles & Permissions
Users must have one of these roles for the specified contractor:
- `OWNER` - Full contractor access and management rights
- `CO_OWNER` - Co-ownership permissions with full document creation
- `MANAGER` - Management-level access with safety documentation rights

### Authorization Header
```http
Authorization: Bearer <JWT_TOKEN>
```

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | ✅ Yes | UUID of the contractor creating the occasional risk assessment |

**Parameter Validation**: 
- Must be valid UUID v4 format
- User must have appropriate role permissions for this contractor
- Contractor must exist and be active in the system

## Request Body Schema

### Main Request Body: `CreateContractorOccasionalRiskLevelAssessmentDocumentBodyDto`

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `tongPlaceUUID` | string (UUID) | ✅ Yes | Construction site identifier | Valid UUID v4 |
| `partnerCompanyUUID` | string (UUID) | ❌ Optional | Partner company UUID (for partner company assessments) | Valid UUID v4 |
| `approveLineUUID` | string (UUID) | ✅ Yes | Approval workflow identifier | Valid UUID v4, must exist |
| `startDate` | string (ISO Date) | ✅ Yes | Assessment validity period start | ISO 8601 format |
| `endDate` | string (ISO Date) | ✅ Yes | Assessment validity period end | ISO 8601, must be after startDate |
| `timeZone` | string | ❌ Optional | Timezone for date interpretation | IANA timezone identifier |
| `riskMode` | enum | ✅ Yes | Risk assessment methodology | Must be `RiskLevel` |
| `constructionTypes` | array | ✅ Yes | Construction work types with risk assessments | Min 1 item, max per system constraints |
| `isUseOptionalInformationInput` | boolean | ✅ Yes | Whether to include optional information | true/false |
| `optionalInformation` | object | ❌ Optional | Additional assessment information | Required if isUseOptionalInformationInput is true |

### Construction Type Structure: `CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `majorCategory` | object | ✅ Yes | Primary construction work category |

### Major Category Structure: `CreateOccasionalRiskLevelAssessmentMajorCategoryItemDto`

| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `uuid` | string (UUID) | ❌ Optional | Category UUID (if updating existing) | Valid UUID v4 |
| `text` | string | ✅ Yes | Category description | Max length per system constants |
| `subCategories` | array | ✅ Yes | Sub-category risk assessments | Min 1 item |

### Sub-Category Structure: `CreateOccasionalRiskLevelAssessmentSubCategoryItemDto`

| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `uuid` | string (UUID) | ❌ Optional | Sub-category UUID | Valid UUID v4 |
| `text` | string | ✅ Yes | Sub-category description | Max length per system constants |
| `takeActionDate` | string (ISO Date) | ✅ Yes | Date when action was/will be taken | ISO 8601 format |
| `takeActor` | object | ✅ Yes | Person responsible for taking action | See TakeActor structure |
| `takeActionChecker` | object | ✅ Yes | Person who verifies action completion | See TakeActor structure |
| `reviewItems` | array | ❌ Optional | Review comments and feedback | See ReviewItem structure |
| `riskFactorCategories` | array | ✅ Yes | Risk factors with level assessment | Min 1 item |

### Risk Factor Category Structure: `CreateOccasionalRiskLevelAssessmentRiskFactorCategoryItemDto`

| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `uuid` | string (UUID) | ❌ Optional | Risk factor UUID | Valid UUID v4 |
| `text` | string | ✅ Yes | Risk factor description | Max length per system constants |
| `riskLevel` | enum | ✅ Yes | **Risk level classification** | `HIGH`, `MEDIUM`, `LOW` |
| `riskCounterMeasureCategory` | object | ✅ Yes | Counter-measure details | See CounterMeasure structure |
| `isAcceptable` | boolean | ✅ Yes | Whether risk is acceptable after measures | true/false |
| `acceptAssignTeams` | array | ❌ Optional | Teams assigned if risk is acceptable | Required if isAcceptable is true |

### Take Actor Structure: `CreateOccasionalRiskAssessmentTakeActorItemDto`

| Field | Type | Required | Description | Server-Set |
|-------|------|----------|-------------|-----------|
| `uuid` | string (UUID) | ❌ Optional | User UUID | ✅ Set by server |
| `permissionProfileUUID` | string (UUID) | ❌ Optional | Permission profile UUID | ✅ Set by server |
| `profileType` | enum | ❌ Optional | Profile type | ✅ Set by server |
| `name` | string | ❌ Optional | Actor name | ✅ Set by server |
| `contractorName` | string | ❌ Optional | Contractor name | ✅ Set by server |
| `affiliatedCompany` | string | ❌ Optional | Company affiliation | ✅ Set by server |
| `jobTitle` | string | ❌ Optional | Job position/title | ✅ Set by server |

**Note**: Take Actor fields are automatically populated by the server based on the authenticated user's permission profile.

### Review Item Structure: `CreateOccasionalRiskAssessmentReviewItemDto`

| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `text` | string | ✅ Yes | Review comment text | Max length per review constants |
| `uuid` | string (UUID) | ❌ Optional | Reviewer UUID | ✅ Set by server |
| `permissionProfileUUID` | string (UUID) | ❌ Optional | Reviewer permission profile | ✅ Set by server |
| `profileType` | string | ❌ Optional | Reviewer profile type | ✅ Set by server |
| `name` | string | ❌ Optional | Reviewer name | ✅ Set by server |
| `contractorName` | string | ❌ Optional | Reviewer contractor name | ✅ Set by server |
| `affiliatedCompany` | string | ❌ Optional | Reviewer company | ✅ Set by server |
| `jobTitle` | string | ❌ Optional | Reviewer job title | ✅ Set by server |

## Risk Level Classification Guide

### HIGH Risk Level
- **Definition**: Risks that could result in fatality, permanent disability, or major structural damage
- **Response Required**: Immediate action required, work may need to stop
- **Examples**: 
  - Heavy machinery without safety guards
  - Work at dangerous heights without protection
  - Electrical hazards in wet conditions
- **Korean Safety Standard**: Category 1 hazards requiring immediate mitigation

### MEDIUM Risk Level
- **Definition**: Risks that could result in injury requiring medical attention or significant property damage
- **Response Required**: Action required within defined timeframe
- **Examples**:
  - Manual handling of heavy objects
  - Work in confined spaces with adequate ventilation
  - Use of power tools without proper training
- **Korean Safety Standard**: Category 2 hazards requiring planned mitigation

### LOW Risk Level
- **Definition**: Minor risks that could result in first aid treatment or minor property damage
- **Response Required**: Monitor and implement basic precautions
- **Examples**:
  - Paper cuts from documentation
  - Minor slips on dry surfaces
  - Eye strain from computer work
- **Korean Safety Standard**: Category 3 hazards requiring awareness and basic controls

## Example Request

```json
{
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440001",
  "partnerCompanyUUID": "550e8400-e29b-41d4-a716-446655440002",
  "approveLineUUID": "550e8400-e29b-41d4-a716-446655440003",
  "startDate": "2024-03-01T00:00:00.000Z",
  "endDate": "2024-03-31T23:59:59.000Z",
  "timeZone": "Asia/Seoul",
  "riskMode": "RiskLevel",
  "constructionTypes": [
    {
      "majorCategory": {
        "uuid": "550e8400-e29b-41d4-a716-446655440010",
        "text": "신규 중장비 운용 작업",
        "subCategories": [
          {
            "uuid": "550e8400-e29b-41d4-a716-446655440011",
            "text": "타워크레인 설치 및 운용",
            "takeActionDate": "2024-03-01T09:00:00.000Z",
            "takeActor": {
              "uuid": "550e8400-e29b-41d4-a716-446655440020",
              "name": "김기사",
              "jobTitle": "크레인 오퍼레이터"
            },
            "takeActionChecker": {
              "uuid": "550e8400-e29b-41d4-a716-446655440021", 
              "name": "박안전",
              "jobTitle": "안전관리자"
            },
            "reviewItems": [
              {
                "text": "신규 크레인 도입으로 인한 작업반경 및 안전거리 재검토 필요. 주변 건물과의 이격거리 확인 완료."
              }
            ],
            "riskFactorCategories": [
              {
                "uuid": "550e8400-e29b-41d4-a716-446655440030",
                "text": "중량물 낙하로 인한 인명피해 위험",
                "riskLevel": "HIGH",
                "riskCounterMeasureCategory": {
                  "uuid": "550e8400-e29b-41d4-a716-446655440031",
                  "text": "작업반경 통제구역 설정 및 신호수 배치, 안전모 착용 의무화"
                },
                "isAcceptable": false,
                "acceptAssignTeams": []
              },
              {
                "uuid": "550e8400-e29b-41d4-a716-446655440032",
                "text": "전력선 접촉으로 인한 감전 위험", 
                "riskLevel": "MEDIUM",
                "riskCounterMeasureCategory": {
                  "uuid": "550e8400-e29b-41d4-a716-446655440033",
                  "text": "전력선과 최소 3m 이격거리 유지 및 절연복 착용"
                },
                "isAcceptable": true,
                "acceptAssignTeams": [
                  {
                    "uuid": "550e8400-e29b-41d4-a716-446655440040",
                    "name": "전기안전팀"
                  }
                ]
              },
              {
                "uuid": "550e8400-e29b-41d4-a716-446655440034",
                "text": "작업자 미끄러짐 위험",
                "riskLevel": "LOW", 
                "riskCounterMeasureCategory": {
                  "uuid": "550e8400-e29b-41d4-a716-446655440035",
                  "text": "미끄럼방지 신발 착용 및 작업통로 청소"
                },
                "isAcceptable": true,
                "acceptAssignTeams": [
                  {
                    "uuid": "550e8400-e29b-41d4-a716-446655440041",
                    "name": "현장관리팀"
                  }
                ]
              }
            ]
          }
        ]
      }
    }
  ],
  "isUseOptionalInformationInput": true,
  "optionalInformation": {
    "weather": "맑음, 바람 약함",
    "temperature": "15°C",
    "additionalNotes": "새로운 크레인 기종으로 인한 특별 안전교육 실시 완료",
    "emergencyContacts": [
      {
        "name": "응급상황 연락처",
        "phone": "119"
      }
    ]
  }
}
```

## Response Schema

### Success Response (200 OK)

```json
{
  "occasionalAssessmentDocument": {
    "_id": "65f1a2b3c4d5e6f7a8b9c0d1",
    "uuid": "550e8400-e29b-41d4-a716-446655440100",
    "isSingleTongPlaceDocument": false,
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "name": "대한건설주식회사",
      "contractorCoordinated": [127.0276, 37.4979],
      "businessRegisterNumber": "123-45-67890"
    },
    "partnerCompany": {
      "uuid": "550e8400-e29b-41d4-a716-446655440002", 
      "name": "협력건설회사",
      "businessRegisterNumber": "098-76-54321"
    },
    "tongPlace": {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "name": "서울역 복합개발사업 현장",
      "tongPlaceCoordinated": [126.9784, 37.5547],
      "address": "서울특별시 중구 봉래동2가 122",
      "timeZoneLocale": "Asia/Seoul"
    },
    "authorName": "김작성자",
    "kind": "occasional-risk-assessment-documents",
    "approvalLine": {
      "uuid": "550e8400-e29b-41d4-a716-446655440003",
      "name": "시공사 수시위험성평가 승인라인",
      "approvalItemList": [
        {
          "uuid": "550e8400-e29b-41d4-a716-446655440004",
          "sequenceNo": 1,
          "name": "박안전관리자",
          "approvalState": false,
          "approvalItemPosition": "안전관리자",
          "workersRepresentationStatus": true,
          "profileUUID": "550e8400-e29b-41d4-a716-446655440005"
        },
        {
          "uuid": "550e8400-e29b-41d4-a716-446655440006", 
          "sequenceNo": 2,
          "name": "이현장소장",
          "approvalState": false,
          "approvalItemPosition": "현장소장",
          "workersRepresentationStatus": false,
          "profileUUID": "550e8400-e29b-41d4-a716-446655440007"
        }
      ]
    },
    "riskLevelMode": "RiskLevel",
    "constructionTypes": [
      {
        "_id": "65f1a2b3c4d5e6f7a8b9c0d2",
        "majorCategory": {
          "uuid": "550e8400-e29b-41d4-a716-446655440010",
          "text": "신규 중장비 운용 작업",
          "subRiskCategories": [
            {
              "uuid": "550e8400-e29b-41d4-a716-446655440011",
              "text": "타워크레인 설치 및 운용", 
              "takeActionDate": "2024-03-01T09:00:00.000Z",
              "takeActor": {
                "uuid": "550e8400-e29b-41d4-a716-446655440020",
                "permissionProfileUUID": "550e8400-e29b-41d4-a716-446655440022",
                "profileType": "ContractorPermissionProfile",
                "name": "김기사",
                "contractorName": "대한건설주식회사", 
                "affiliatedCompany": "대한건설주식회사",
                "jobTitle": "크레인 오퍼레이터"
              },
              "takeActionChecker": {
                "uuid": "550e8400-e29b-41d4-a716-446655440021",
                "permissionProfileUUID": "550e8400-e29b-41d4-a716-446655440023",
                "profileType": "ContractorPermissionProfile", 
                "name": "박안전",
                "contractorName": "대한건설주식회사",
                "affiliatedCompany": "대한건설주식회사",
                "jobTitle": "안전관리자"
              },
              "reviewItems": [
                {
                  "uuid": "550e8400-e29b-41d4-a716-446655440024",
                  "text": "신규 크레인 도입으로 인한 작업반경 및 안전거리 재검토 필요. 주변 건물과의 이격거리 확인 완료.",
                  "permissionProfileUUID": "550e8400-e29b-41d4-a716-446655440025",
                  "profileType": "ContractorPermissionProfile",
                  "name": "김작성자",
                  "contractorName": "대한건설주식회사",
                  "affiliatedCompany": "대한건설주식회사", 
                  "jobTitle": "현장관리자"
                }
              ],
              "riskFactorCategories": [
                {
                  "uuid": "550e8400-e29b-41d4-a716-446655440030",
                  "text": "중량물 낙하로 인한 인명피해 위험",
                  "riskLevel": "HIGH",
                  "counterMeasureCategory": {
                    "uuid": "550e8400-e29b-41d4-a716-446655440031",
                    "text": "작업반경 통제구역 설정 및 신호수 배치, 안전모 착용 의무화"
                  },
                  "isAcceptable": false,
                  "acceptAssignTeams": []
                },
                {
                  "uuid": "550e8400-e29b-41d4-a716-446655440032",
                  "text": "전력선 접촉으로 인한 감전 위험",
                  "riskLevel": "MEDIUM", 
                  "counterMeasureCategory": {
                    "uuid": "550e8400-e29b-41d4-a716-446655440033",
                    "text": "전력선과 최소 3m 이격거리 유지 및 절연복 착용"
                  },
                  "isAcceptable": true,
                  "acceptAssignTeams": [
                    {
                      "uuid": "550e8400-e29b-41d4-a716-446655440040",
                      "name": "전기안전팀"
                    }
                  ]
                },
                {
                  "uuid": "550e8400-e29b-41d4-a716-446655440034",
                  "text": "작업자 미끄러짐 위험",
                  "riskLevel": "LOW",
                  "counterMeasureCategory": {
                    "uuid": "550e8400-e29b-41d4-a716-446655440035", 
                    "text": "미끄럼방지 신발 착용 및 작업통로 청소"
                  },
                  "isAcceptable": true,
                  "acceptAssignTeams": [
                    {
                      "uuid": "550e8400-e29b-41d4-a716-446655440041",
                      "name": "현장관리팀"
                    }
                  ]
                }
              ]
            }
          ]
        },
        "kind": "occasional-risk-level-construction-type-items",
        "createdAt": "2024-03-01T00:00:00.000Z",
        "updatedAt": "2024-03-01T00:00:00.000Z"
      }
    ],
    "optionalInformation": {
      "weather": "맑음, 바람 약함",
      "temperature": "15°C", 
      "additionalNotes": "새로운 크레인 기종으로 인한 특별 안전교육 실시 완료",
      "emergencyContacts": [
        {
          "name": "응급상황 연락처",
          "phone": "119"
        }
      ]
    },
    "startedAt": "2024-03-01T00:00:00.000Z",
    "endedAt": "2024-03-31T23:59:59.000Z",
    "isSingleTongPlaceDocument": false,
    "isApproved": false,
    "documentConfirmData": {
      "confirmCount": 0,
      "unConfirmCount": 47
    },
    "createdAt": "2024-03-01T00:00:00.000Z",
    "updatedAt": "2024-03-01T00:00:00.000Z"
  },
  "approvalLine": {
    "uuid": "550e8400-e29b-41d4-a716-446655440003",
    "name": "시공사 수시위험성평가 승인라인",
    "approvalItemList": [
      {
        "uuid": "550e8400-e29b-41d4-a716-446655440004",
        "sequenceNo": 1,
        "name": "박안전관리자", 
        "approvalState": false,
        "approvalItemPosition": "안전관리자",
        "workersRepresentationStatus": true
      }
    ]
  },
  "riskAssessmentUnConfirmedList": [
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440050",
      "name": "김근로자",
      "profileType": "ContractorPermissionProfile",
      "jobTitle": "철근공",
      "confirmStatus": false
    }
  ]
}
```

## Error Responses

### 400 Bad Request - Validation Errors
```json
{
  "statusCode": 400,
  "message": [
    "riskMode must be RiskLevel for this endpoint",
    "constructionTypes must contain at least 1 item", 
    "riskLevel must be one of: HIGH, MEDIUM, LOW",
    "takeActor is required for occasional assessments",
    "takeActionChecker is required for occasional assessments"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized - Authentication Required
```json
{
  "statusCode": 401,
  "message": "JWT token is missing or invalid",
  "error": "Unauthorized"
}
```

### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "User does not have required role (OWNER, CO_OWNER, or MANAGER) for this contractor",
  "error": "Forbidden"
}
```

### 404 Not Found - Resource Missing
```json
{
  "statusCode": 404,
  "message": "Contractor with UUID 550e8400-e29b-41d4-a716-446655440001 not found",
  "error": "Not Found"
}
```

### 409 Conflict - Duplicate Assessment
```json
{
  "statusCode": 409,
  "message": "Occasional risk level assessment for this contractor, site, and time period already exists",
  "error": "Conflict"
}
```

### 408 Request Timeout - Long Processing
```json
{
  "statusCode": 408,
  "message": "Risk assessment processing exceeded maximum allowed time",
  "error": "Request Timeout"
}
```

### 429 Too Many Requests - Rate Limiting
```json
{
  "statusCode": 429,
  "message": "Too many risk assessment creation requests. Please wait before trying again.",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error - System Error
```json
{
  "statusCode": 500,
  "message": "An internal server error occurred while processing the risk assessment",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable - Temporary Outage
```json
{
  "statusCode": 503,
  "message": "Risk assessment service is temporarily unavailable due to maintenance",
  "error": "Service Unavailable"
}
```

## Business Logic & Workflow

### Occasional Assessment Triggers
Occasional risk assessments are required when:

1. **Equipment Changes**
   - New machinery introduction
   - Equipment modifications or upgrades
   - Change in equipment operating procedures

2. **Process Modifications**
   - New construction methods
   - Changes to work procedures
   - Material handling process changes

3. **Incident Response**
   - Following workplace accidents
   - Near-miss incident analysis
   - Safety violation discoveries

4. **Environmental Changes**
   - Seasonal weather impacts
   - Site condition changes
   - Neighboring work interference

5. **Personnel Changes**
   - New contractor workers
   - Role or responsibility changes
   - Training status updates

6. **Regulatory Updates**
   - New safety regulations
   - Industry standard changes
   - Government safety directives

### Risk Level Assessment Methodology

#### Step 1: Risk Identification
- Systematically identify all potential hazards
- Consider direct and indirect risks
- Evaluate cumulative risk effects
- Document risk contexts and conditions

#### Step 2: Risk Level Categorization
- **HIGH**: Immediate danger to life, limb, or major property
- **MEDIUM**: Potential for significant injury or damage
- **LOW**: Minor risks with minimal impact potential

#### Step 3: Counter-measure Development
- Define specific mitigation actions
- Assign responsibility for implementation
- Set completion deadlines
- Establish verification procedures

#### Step 4: Acceptability Assessment
- Evaluate if risks are acceptable post-mitigation
- Consider residual risk levels
- Factor in regulatory compliance requirements
- Assess business operation impact

#### Step 5: Team Assignment & Monitoring
- Assign monitoring teams for acceptable risks
- Establish ongoing surveillance procedures
- Define escalation triggers
- Create performance metrics

### Worker Confirmation System

#### Confirmation Requirements
- All affected workers must acknowledge new risks
- Understanding verification through digital confirmation
- Training completion before work authorization
- Periodic re-confirmation for extended assessments

#### Tracking & Compliance
- Real-time confirmation status monitoring
- Automatic reminder notifications
- Compliance reporting for regulatory audits
- Non-compliance escalation procedures

### Approval Workflow Integration

#### Multi-Stage Approval Process
1. **Technical Review**: Subject matter expert evaluation
2. **Safety Management**: Safety manager approval
3. **Operations Management**: Site manager sign-off
4. **Regulatory Compliance**: Compliance officer verification

#### Stakeholder Participation
- Affected team representatives input
- Union or worker committee consultation
- Client or project owner notification
- Regulatory authority communication (if required)

## Korean Construction Safety Regulation Compliance

### Relevant Korean Safety Standards
- **산업안전보건법 (Industrial Safety and Health Act)**
- **건설기준코드 (Construction Standard Code)**
- **위험성평가에 관한 지침 (Risk Assessment Guidelines)**

### Regulatory Requirements Met
1. **Systematic Risk Identification**: Comprehensive hazard cataloging
2. **Risk Level Classification**: Standard categorical assessment
3. **Mitigation Planning**: Detailed counter-measure documentation
4. **Worker Participation**: Mandatory worker acknowledgment
5. **Management Approval**: Multi-level approval verification
6. **Documentation Standards**: Complete audit trail maintenance

### Compliance Verification Features
- Automated regulatory compliance checking
- Standard-compliant document formatting
- Audit trail generation for inspections
- Regulatory reporting data preparation

## Integration Points

### Construction Safety Ecosystem
- **Emergency Response**: Links to emergency siren activation
- **Incident Management**: Triggers from accident reporting
- **Training Management**: Integrates with safety education systems
- **Equipment Management**: Connects to equipment change notifications

### Document Management Integration
- **Version Control**: Automatic document versioning
- **Archive Management**: Long-term document storage
- **Search & Retrieval**: Indexed document search capabilities
- **Compliance Reporting**: Automated report generation

### Notification & Communication
- **Immediate Alerts**: High-risk findings trigger instant notifications
- **Assignment Notifications**: Automatic responsibility assignments
- **Confirmation Reminders**: Worker acknowledgment reminders
- **Status Updates**: Progress notifications to stakeholders

### Mobile App Integration
- **Field Assessment**: Mobile risk assessment capabilities
- **Photo Documentation**: Hazard photo integration
- **Digital Signatures**: Mobile approval and confirmation
- **Offline Capability**: Assessment creation without network

## Performance & Scalability Considerations

### Real-time Processing Requirements
- Urgent safety situations require immediate processing
- Priority queuing for high-risk assessments
- Emergency bypass for critical safety scenarios
- Rapid notification delivery systems

### High-volume Scenarios
- Multiple concurrent assessments per site
- Large-scale worker confirmation processing
- Bulk notification delivery optimization
- Database performance optimization for high-volume queries

### Data Consistency & Reliability
- Transaction-based assessment creation
- Automatic retry mechanisms for failures
- Data backup and recovery procedures
- Cross-system data synchronization

### Monitoring & Analytics
- Assessment processing time monitoring
- Worker confirmation rate tracking
- Risk trend analysis across projects
- Regulatory compliance metric tracking

## Security Considerations

### Data Protection
- Personal information encryption
- Risk assessment data confidentiality
- Secure document storage
- Access audit trail maintenance

### Authentication Security
- JWT token validation
- Role-based access verification
- Permission profile security
- Session management security

### API Security
- Request rate limiting
- Input validation and sanitization
- SQL injection prevention
- Cross-site scripting (XSS) protection

## Implementation Best Practices

### Frontend Development Guidelines
1. **User Experience**: Intuitive risk level selection interface
2. **Validation Feedback**: Clear validation error messaging
3. **Progress Tracking**: Assessment creation progress indication
4. **Mobile Responsiveness**: Touch-friendly mobile interface design

### Backend Integration Patterns
1. **Error Handling**: Comprehensive error response handling
2. **Retry Logic**: Automatic retry for transient failures
3. **Logging**: Detailed assessment creation logging
4. **Monitoring**: Performance and availability monitoring

### Testing Strategies
1. **Unit Testing**: Individual component validation
2. **Integration Testing**: End-to-end workflow verification
3. **Load Testing**: High-volume scenario testing
4. **Security Testing**: Vulnerability assessment

## Related Endpoints

### Risk Assessment Management
- `POST /v1/documents/contractors/:contractorUUID/occasional-risk-assessments/risk-frequency` - Frequency-based risk assessment
- `GET /v1/documents/all-risk-assessment-documents/:tongPlaceUUID` - List all assessments
- `PATCH /v1/documents/contractors/:contractorUUID/risk-assessments/:documentId/approval-state` - Update approval status

### Worker Confirmation
- `PATCH /v1/documents/all-risk-assessment-documents/:tongPlaceUUID/confirm-list/:documentId` - Worker confirmation updates
- `GET /v1/documents/all-risk-assessment-documents/:tongPlaceUUID/detail/:documentId/confirm-list` - Confirmation status

### Construction Site Management
- `GET /v1/tong-places/:tongPlaceUUID/permission-profiles/me` - Site permissions
- `GET /v1/contractors/:contractorUUID/permission-profiles/me` - Contractor permissions

---

**Note**: This endpoint is critical for construction site safety compliance and should be implemented with high priority for regulatory adherence and worker safety protection.