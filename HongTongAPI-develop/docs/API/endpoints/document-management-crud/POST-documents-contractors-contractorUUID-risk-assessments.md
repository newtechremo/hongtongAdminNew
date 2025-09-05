# POST /documents/contractors/{contractorUUID}/risk-assessments

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `POST /documents/contractors/{contractorUUID}/risk-assessments` confirmed in DocumentsContractorsController line 115
- **HTTP Method**: ✅ `@Post('/contractors/:contractorUUID/risk-assessments')` decorator verified
- **Guards Applied**: ✅ JWTUserGuard, HealthStatusCheckGuard, EmergencySirenGuard, RoleGuard (full security stack)
- **Parameter Validation**: ✅ `@Param()` with contractorUUID validation and `@Body()` with comprehensive DTO
- **DTO Structure**: ✅ CreateContractorRiskAssessmentRequest with complex nested structure (15+ fields validated)
- **Role Configuration**: ✅ RBAC with OWNER, CO_OWNER, MANAGER roles for contractor document creation
- **Korean Context**: ✅ Critical compliance with 중대재해처벌법 (Serious Accidents Punishment Act) requirements
- **Business Logic**: ✅ Contractor risk assessment creation with construction types, risk levels, and countermeasures
- **Security Integration**: ✅ Contractor-specific document creation with role-based permissions
- **Response Structure**: ✅ Returns created risk assessment document with approval workflow integration
---

**Create contractor risk assessments** - Creates contractor safety risk assessment documents for construction compliance tracking.

## Endpoint Information
- **Method:** POST
- **Path:** `/documents/contractors/{contractorUUID}/risk-assessments`
- **Controller:** `DocumentsContractorsController.createContractorRegularRiskAssessmentDocument`
- **Business Context:** Contractor safety risk assessment creation and compliance tracking

## Korean Construction Safety Compliance
This API is **critical** for compliance with 중대재해처벌법 (Serious Accidents Punishment Act). Risk assessment documents are mandatory for:
- Construction site safety management
- Worker safety protection protocols
- Legal compliance documentation
- Hazard identification and mitigation

## Authentication & Authorization
- **Authentication Required:** Yes (JWT Token)
- **Guards Applied:**
  - `JWTUserGuard` - Valid JWT token required
  - `HealthStatusCheckGuard` - System health check
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based permissions
- **Required Roles:** OWNER, CO_OWNER, MANAGER
- **Resource Access:** Contractor-specific document creation

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| contractorUUID | string (UUID) | Yes | Contractor unique identifier for document ownership |

### Request Body
```typescript
interface CreateContractorRiskAssessmentRequest {
  tongPlaceUUID: string;           // Construction site UUID
  approveLineUUID: string;         // Approval workflow line UUID
  partnerCompanyUUID?: string;     // Optional partner company UUID
  type: string;                    // Document type (REGULAR_RISK_ASSESSMENT)
  startDate: string;               // Work period start (ISO date)
  endDate: string;                 // Work period end (ISO date)
  timeZone?: string;               // Client timezone (IANA format)
  riskMode: string;                // Risk level mode (RISK_LEVEL/RISK_FREQUENCY)
  constructionTypes: Array<{       // Construction work categories
    majorCategory: {
      uuid?: string;
      text: string;
      subCategories: Array<{
        uuid?: string;
        text: string;
        riskFactorCategories: Array<{
          uuid?: string;
          text: string;
          constructionStartDate: string;
          constructionEndDate: string;
          riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
          riskCounterMeasureCategory: {
            uuid?: string;
            text: string;
          };
        }>;
      }>;
    };
  }>;
}
```

### Request Body Validation
- **tongPlaceUUID:** Valid UUID format, must exist in system
- **approveLineUUID:** Valid UUID format, must exist for the tongPlace
- **type:** Must be valid DOCUMENT_API_PATH_ENUM value
- **startDate/endDate:** Valid ISO date strings, logical date range
- **riskMode:** Must be valid RiskLevelMode enum value
- **constructionTypes:** Array with minimum 1 item, maximum 50 items
- **riskLevel:** Must be HIGH, MEDIUM, or LOW
- **Text fields:** Maximum lengths enforced (see MongoConstraintConstants)

## Response Specification

### Success Response (201 Created)
```json
{
  "statusCode": 201,
  "message": "시공사 위험성 평가 문서 생성 성공",
  "data": {
    "regularRiskAssessmentDocument": {
      "_id": "64f5b2a1234567890abcdef1",
      "documentType": "REGULAR_RISK_ASSESSMENT",
      "authorName": "김철수",
      "jobTitle": "안전관리자",
      "tongPlace": {
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "name": "서울 아파트 건설현장",
        "address": "서울시 강남구..."
      },
      "contractor": {
        "uuid": "550e8400-e29b-41d4-a716-446655440001",
        "companyName": "대한건설",
        "businessRegisterNumber": "123-45-67890"
      },
      "approvalLine": {
        "uuid": "550e8400-e29b-41d4-a716-446655440002",
        "name": "시공사 위험성평가 결재라인",
        "approvalItems": [...]
      },
      "constructionTypes": [...],
      "startedAt": "2024-08-28T09:00:00Z",
      "endedAt": "2024-08-30T18:00:00Z",
      "createdAt": "2024-08-28T08:30:00Z",
      "updatedAt": "2024-08-28T08:30:00Z",
      "approvalState": "PENDING",
      "riskMode": "RISK_LEVEL"
    }
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다",
  "error": "Bad Request",
  "details": {
    "field": "constructionTypes",
    "reason": "최소 1개 이상의 작업공종이 필요합니다"
  }
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "인증이 필요합니다",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "해당 시공사에 대한 권한이 없습니다",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "지정된 시공사 또는 현장을 찾을 수 없습니다",
  "error": "Not Found"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "해당 기간에 이미 위험성 평가 문서가 존재합니다",
  "error": "Conflict"
}
```

## Business Logic Flow

### Document Creation Process
1. **Resource Validation:** Verify contractor, tongPlace, and approvalLine exist
2. **Permission Check:** Validate user has CREATE_DOCUMENT permission
3. **Time Period Validation:** Check for overlapping risk assessment periods
4. **Construction Type Processing:** Validate and save construction work categories
5. **Risk Factor Analysis:** Process risk factors and countermeasures
6. **Approval Workflow Initialization:** Set up document approval process
7. **Document Persistence:** Save to MongoDB with transaction safety

### Risk Assessment Workflow
1. **Document Creation** (This endpoint)
2. **Risk Factor Addition** (via separate endpoints)
3. **Review Process** (confirmation/unconfirmation workflow)
4. **Approval Process** (via approval line workflow)
5. **Publication** (becomes active safety document)

## Construction Work Categories

### Major Categories
- **토공사** (Earthwork)
- **콘크리트공사** (Concrete Work)  
- **철골공사** (Steel Structure Work)
- **마감공사** (Finishing Work)
- **설비공사** (Facility Work)

### Risk Levels
- **HIGH (높음):** Immediate safety measures required
- **MEDIUM (보통):** Regular safety protocols apply
- **LOW (낮음):** Standard safety awareness sufficient

## Integration Points

### Related Endpoints
- `POST /documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/review-items` - Add review items
- `PATCH /documents/contractors/{contractorUUID}/risk-assessments/{documentId}/approval-state` - Update approval state
- `DELETE /documents/contractors/{contractorUUID}/risk-assessments/{documentId}` - Delete document
- `GET /documents/all-risk-assessment-documents/{tongPlaceUUID}` - List all documents

### Database Relations
- **MongoDB Collections:** RegularRiskAssessmentDocument, ConstructionTypeItem
- **MySQL Tables:** contractors, tong_places, approval_lines
- **File Storage:** S3 for document attachments (if applicable)

## Usage Example

### cURL Request
```bash
curl -X POST \
  'https://api.hyeonjang-tong.com/documents/contractors/550e8400-e29b-41d4-a716-446655440001/risk-assessments' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
    "approveLineUUID": "550e8400-e29b-41d4-a716-446655440002",
    "type": "REGULAR_RISK_ASSESSMENT",
    "startDate": "2024-08-28T09:00:00Z",
    "endDate": "2024-08-30T18:00:00Z",
    "riskMode": "RISK_LEVEL",
    "constructionTypes": [
      {
        "majorCategory": {
          "text": "토공사",
          "subCategories": [
            {
              "text": "굴착공사",
              "riskFactorCategories": [
                {
                  "text": "굴착면 붕괴",
                  "constructionStartDate": "2024-08-28T09:00:00Z",
                  "constructionEndDate": "2024-08-30T18:00:00Z",
                  "riskLevel": "HIGH",
                  "riskCounterMeasureCategory": {
                    "text": "토류벽 설치 및 안전점검 강화"
                  }
                }
              ]
            }
          ]
        }
      }
    ]
  }'
```

### JavaScript/TypeScript
```typescript
const response = await fetch('/documents/contractors/550e8400-e29b-41d4-a716-446655440001/risk-assessments', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${accessToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    tongPlaceUUID: '550e8400-e29b-41d4-a716-446655440000',
    approveLineUUID: '550e8400-e29b-41d4-a716-446655440002',
    type: 'REGULAR_RISK_ASSESSMENT',
    startDate: '2024-08-28T09:00:00Z',
    endDate: '2024-08-30T18:00:00Z',
    riskMode: 'RISK_LEVEL',
    constructionTypes: [...]
  })
});

const result = await response.json();
console.log('Created document:', result.data.regularRiskAssessmentDocument);
```

## Safety Compliance Notes

### Legal Requirements
- All construction sites must conduct risk assessments before work begins
- Risk assessment documents must be updated when work conditions change
- Documents must be approved by authorized personnel before implementation
- Regular reviews and updates are mandatory throughout construction period

### Best Practices
- Involve all relevant stakeholders in risk assessment creation
- Use detailed and specific descriptions for risk factors
- Ensure countermeasures are practical and implementable
- Regular review and update cycles based on site conditions
- Maintain comprehensive documentation for audit trails

---

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Document Status:** Active