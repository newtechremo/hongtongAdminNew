# POST /documents/partner-companies/{partnerCompanyUUID}/risk-assessments

**Create partner company risk assessments** - Creates partner company safety risk assessment documents for construction compliance tracking.

## Endpoint Information
- **Method:** POST
- **Path:** `/documents/partner-companies/{partnerCompanyUUID}/risk-assessments`
- **Controller:** `DocumentsPartnerCompaniesController.createPartnerCompanyRegularRiskAssessmentDocument`
- **Business Context:** Partner company risk assessment documentation for multi-organization construction safety management

## Korean Construction Safety Compliance
This API is **mandatory** for compliance with 중대재해처벌법 (Serious Accidents Punishment Act) in multi-contractor environments:
- Partner company safety responsibility documentation
- Subcontractor risk assessment requirements
- Joint construction site safety coordination
- Legal liability distribution among organizations

## Authentication & Authorization
- **Authentication Required:** Yes (JWT Token)
- **Guards Applied:**
  - `JWTUserGuard` - Valid JWT token required
  - `HealthStatusCheckGuard` - System health check
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based permissions
- **Required Roles:** OWNER, CO_OWNER, MANAGER (for partner company)
- **Resource Access:** Partner company document creation permissions

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| partnerCompanyUUID | string (UUID) | Yes | Partner company unique identifier for document ownership |

### Request Body
```typescript
interface CreatePartnerCompanyRiskAssessmentRequest {
  tongPlaceUUID: string;           // Construction site UUID
  contractorUUID?: string;         // Main contractor UUID (site owner)
  approveLineUUID: string;         // Approval workflow line UUID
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
  coordinationAgreement?: {        // Partner coordination details
    mainContractorAgreement: boolean;
    safetyResponsibilityMatrix: string;
    emergencyContactProcedures: string;
  };
}
```

### Request Body Validation
- **tongPlaceUUID:** Valid UUID format, must exist and allow partner company access
- **contractorUUID:** Valid UUID format, must be main contractor for the site
- **approveLineUUID:** Valid UUID format, must exist for partner company
- **type:** Must be valid DOCUMENT_API_PATH_ENUM value
- **startDate/endDate:** Valid ISO date strings, logical date range
- **riskMode:** Must be valid RiskLevelMode enum value
- **constructionTypes:** Array with minimum 1 item, maximum 50 items
- **coordinationAgreement:** Required for multi-contractor sites

## Response Specification

### Success Response (201 Created)
```json
{
  "statusCode": 201,
  "message": "협력사 위험성 평가 문서 생성 성공",
  "data": {
    "regularRiskAssessmentDocument": {
      "_id": "64f5b2a1234567890abcdef1",
      "documentType": "REGULAR_RISK_ASSESSMENT",
      "authorName": "이협력",
      "jobTitle": "협력사 안전관리자",
      "tongPlace": {
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "name": "서울 아파트 건설현장",
        "address": "서울시 강남구..."
      },
      "partnerCompany": {
        "uuid": "550e8400-e29b-41d4-a716-446655440001",
        "companyName": "협력건설",
        "businessRegisterNumber": "987-65-43210",
        "specialtyField": "전기설비",
        "partnershipType": "SUBCONTRACTOR"
      },
      "contractor": {
        "uuid": "550e8400-e29b-41d4-a716-446655440002",
        "companyName": "대한건설",
        "businessRegisterNumber": "123-45-67890"
      },
      "approvalLine": {
        "uuid": "550e8400-e29b-41d4-a716-446655440003",
        "name": "협력사 위험성평가 결재라인",
        "approvalItems": [...]
      },
      "constructionTypes": [
        {
          "majorCategory": {
            "text": "전기설비공사",
            "subCategories": [
              {
                "text": "고압전기설치",
                "riskFactorCategories": [
                  {
                    "text": "감전위험",
                    "constructionStartDate": "2024-08-28T09:00:00Z",
                    "constructionEndDate": "2024-08-30T18:00:00Z",
                    "riskLevel": "HIGH",
                    "riskCounterMeasureCategory": {
                      "text": "절연장비 사용 및 전기안전수칙 준수"
                    }
                  }
                ]
              }
            ]
          }
        }
      ],
      "coordinationAgreement": {
        "mainContractorAgreement": true,
        "safetyResponsibilityMatrix": "협력사: 전기안전 책임, 원청: 전체 안전감독",
        "emergencyContactProcedures": "응급상황시 원청 안전관리자 우선 연락"
      },
      "startedAt": "2024-08-28T09:00:00Z",
      "endedAt": "2024-08-30T18:00:00Z",
      "createdAt": "2024-08-28T08:30:00Z",
      "updatedAt": "2024-08-28T08:30:00Z",
      "approvalState": "PENDING",
      "riskMode": "RISK_LEVEL",
      "integrationStatus": {
        "mainContractorNotified": true,
        "safetyPlanIntegrated": false,
        "emergencyProceduresSynced": true
      }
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
    "field": "coordinationAgreement",
    "reason": "다중 시공사 현장에서는 협조체계 합의가 필요합니다"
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
  "message": "해당 협력사에 대한 권한이 없습니다",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "지정된 협력사 또는 현장을 찾을 수 없습니다",
  "error": "Not Found"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "해당 기간에 이미 협력사 위험성 평가 문서가 존재합니다",
  "error": "Conflict"
}
```

## Business Logic Flow

### Multi-Organization Document Creation
1. **Partner Company Validation:** Verify partner company exists and has site access
2. **Main Contractor Coordination:** Check agreement with main contractor
3. **Work Area Coordination:** Validate non-overlapping work areas with other partners
4. **Safety Integration:** Integrate with main contractor's safety management system
5. **Approval Workflow Setup:** Configure partner company specific approval process
6. **Notification Dispatch:** Notify main contractor and relevant parties
7. **Document Persistence:** Save with multi-organization relationships

### Partner Company Types
- **SUBCONTRACTOR:** Specialized work under main contractor supervision
- **JOINT_VENTURE:** Equal partnership in construction project
- **SPECIALTY_CONTRACTOR:** Independent contractor for specific trades
- **SUPPLIER_CONTRACTOR:** Equipment/material supplier with installation services

## Multi-Contractor Safety Coordination

### Safety Responsibility Matrix
| Aspect | Main Contractor | Partner Company | Joint Responsibility |
|--------|----------------|-----------------|---------------------|
| Overall Site Safety | ✅ Primary | ❌ | ❌ |
| Trade-Specific Safety | ❌ | ✅ Primary | ❌ |
| Emergency Response | ❌ | ❌ | ✅ Joint |
| Safety Training | ❌ | ✅ Own Workers | ✅ Coordination |
| Incident Reporting | ❌ | ❌ | ✅ Both Report |

### Coordination Requirements
- **Safety Plan Integration:** Partner plans must align with main contractor
- **Communication Protocols:** Established reporting and coordination procedures  
- **Emergency Procedures:** Unified emergency response and evacuation plans
- **Equipment Coordination:** Shared equipment safety standards and procedures

## Specialized Risk Categories

### Electrical Work (전기공사)
- **High Voltage Installation:** Electrocution prevention measures
- **Power Line Work:** Overhead line safety protocols
- **Emergency Shutoff:** Quick power isolation procedures

### Mechanical Systems (기계설비)
- **Heavy Equipment Operation:** Crane and machinery safety
- **Pressure Systems:** Steam and compressed air safety
- **Rotating Equipment:** Motor and pump installation safety

### Structural Steel (철골공사)
- **High-Rise Assembly:** Fall protection systems
- **Heavy Lifting:** Rigging and crane operation safety
- **Welding Operations:** Fire prevention and ventilation

## Integration Points

### Related Endpoints
- `POST /documents/contractors/{contractorUUID}/risk-assessments` - Main contractor risk assessment
- `GET /documents/all-risk-assessment-documents/{tongPlaceUUID}` - Site-wide risk assessments
- `POST /partner-companies/{partnerCompanyUUID}/coordination-agreements` - Safety coordination agreements
- `PATCH /documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{documentId}/approval-state` - Update approval

### Database Relations
- **MongoDB Collections:** RegularRiskAssessmentDocument, PartnerCoordinationAgreement
- **MySQL Tables:** partner_companies, contractors, tong_places, approval_lines
- **Integration Tables:** site_partner_relationships, safety_coordination_matrix

### External Integrations
- **Main Contractor Systems:** Safety plan synchronization
- **Emergency Services:** Unified emergency response protocols
- **Regulatory Reporting:** Multi-contractor compliance reporting

## Usage Example

### cURL Request
```bash
curl -X POST \
  'https://api.hyeonjang-tong.com/documents/partner-companies/550e8400-e29b-41d4-a716-446655440001/risk-assessments' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
    "contractorUUID": "550e8400-e29b-41d4-a716-446655440002",
    "approveLineUUID": "550e8400-e29b-41d4-a716-446655440003",
    "type": "REGULAR_RISK_ASSESSMENT",
    "startDate": "2024-08-28T09:00:00Z",
    "endDate": "2024-08-30T18:00:00Z",
    "riskMode": "RISK_LEVEL",
    "constructionTypes": [
      {
        "majorCategory": {
          "text": "전기설비공사",
          "subCategories": [
            {
              "text": "고압전기설치",
              "riskFactorCategories": [
                {
                  "text": "감전위험",
                  "constructionStartDate": "2024-08-28T09:00:00Z",
                  "constructionEndDate": "2024-08-30T18:00:00Z",
                  "riskLevel": "HIGH",
                  "riskCounterMeasureCategory": {
                    "text": "절연장비 사용 및 전기안전수칙 준수"
                  }
                }
              ]
            }
          ]
        }
      }
    ],
    "coordinationAgreement": {
      "mainContractorAgreement": true,
      "safetyResponsibilityMatrix": "협력사: 전기안전 책임, 원청: 전체 안전감독",
      "emergencyContactProcedures": "응급상황시 원청 안전관리자 우선 연락"
    }
  }'
```

### JavaScript/TypeScript
```typescript
const createPartnerRiskAssessment = async (
  partnerCompanyUUID: string,
  assessmentData: CreatePartnerCompanyRiskAssessmentRequest
) => {
  const response = await fetch(
    `/documents/partner-companies/${partnerCompanyUUID}/risk-assessments`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(assessmentData)
    }
  );

  if (!response.ok) {
    throw new Error(`Risk assessment creation failed: ${response.statusText}`);
  }

  return await response.json();
};

// Usage example
try {
  const result = await createPartnerRiskAssessment(
    '550e8400-e29b-41d4-a716-446655440001',
    {
      tongPlaceUUID: '550e8400-e29b-41d4-a716-446655440000',
      contractorUUID: '550e8400-e29b-41d4-a716-446655440002',
      approveLineUUID: '550e8400-e29b-41d4-a716-446655440003',
      type: 'REGULAR_RISK_ASSESSMENT',
      startDate: '2024-08-28T09:00:00Z',
      endDate: '2024-08-30T18:00:00Z',
      riskMode: 'RISK_LEVEL',
      constructionTypes: [...],
      coordinationAgreement: {
        mainContractorAgreement: true,
        safetyResponsibilityMatrix: '협력사: 전기안전 책임, 원청: 전체 안전감독',
        emergencyContactProcedures: '응급상황시 원청 안전관리자 우선 연락'
      }
    }
  );
  
  console.log('Partner risk assessment created:', result.data.regularRiskAssessmentDocument._id);
} catch (error) {
  console.error('Creation failed:', error);
}
```

## Legal Compliance Requirements

### Korean Construction Law Requirements
- **건설기술 진흥법:** Technical standards for construction safety
- **중대재해처벌법:** Serious accident punishment and prevention
- **산업안전보건법:** Occupational safety and health standards
- **건설업법:** Construction industry licensing and safety requirements

### Multi-Contractor Liability
- Joint and several liability for safety violations
- Clear documentation of responsibility distribution
- Coordinated emergency response procedures
- Unified safety training and certification requirements

### Documentation Standards
- Risk assessments must be site-specific and trade-specific
- Regular updates required when work conditions change
- Integration with main contractor safety management system
- Comprehensive audit trail for regulatory inspections

---

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Document Status:** Active