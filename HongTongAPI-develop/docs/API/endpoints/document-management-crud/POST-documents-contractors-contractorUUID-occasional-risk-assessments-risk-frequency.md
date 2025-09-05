# POST /documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-frequency

**Create occasional risk assessment with risk frequency analysis** - Creates contractor occasional safety risk assessment documents using frequency-based methodology for enhanced construction safety compliance tracking.

## Endpoint Information
- **Method:** POST
- **Path:** `/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-frequency`
- **Controller:** `DocumentsContractorsController.createContractorOccasionalRiskFrequencyAssessmentDocument`
- **Business Context:** Contractor occasional safety risk assessment creation with frequency-based analysis methodology
- **Priority Level:** HIGH - Critical safety compliance endpoint

## Korean Construction Safety Compliance

This API is **critical** for compliance with 중대재해처벌법 (Serious Accidents Punishment Act) and Korean construction safety regulations. Occasional risk assessments with frequency analysis are mandatory for:

- **Construction site safety management** with enhanced risk quantification
- **Worker safety protection protocols** using frequency-priority matrix
- **Legal compliance documentation** for regulatory inspections
- **Hazard identification and mitigation** with statistical risk modeling
- **Risk frequency assessment methodology** per Korean industrial safety standards

### Risk Frequency Assessment Methodology

The frequency-based risk assessment uses a quantitative approach to evaluate construction hazards:

- **Risk Priority (강도):** 1-4 scale (SMALL=1, MIDDLE=2, LARGE=3, MAXIMUM=4)
- **Risk Frequency (빈도):** 1-5 scale (LOWEST=1, LOW=2, MIDDLE=3, HIGH=4, HIGHEST=5)
- **Risk Matrix Calculation:** Priority × Frequency = Risk Score
- **Assessment Thresholds:** LOW (≤6), MIDDLE (7-14), HIGH (15-20)
- **Post-Improvement Analysis:** Comparative risk reduction tracking

## Authentication & Authorization

- **Authentication Required:** Yes (JWT Token)
- **Guards Applied:**
  - `JWTUserGuard` - Valid JWT token required
  - `HealthStatusCheckGuard` - System health verification
  - `EmergencySirenGuard` - Emergency state check
  - `RoleGuard` - Role-based access control
- **Required Roles:** OWNER, CO_OWNER, MANAGER
- **Resource Access:** Contractor-specific document creation with permission profile validation

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| contractorUUID | string (UUID) | Yes | Contractor unique identifier for document ownership |

### Request Body
```typescript
interface CreateContractorOccasionalRiskFrequencyAssessmentRequest {
  tongPlaceUUID: string;           // Construction site UUID
  approveLineUUID: string;         // Approval workflow line UUID
  partnerCompanyUUID?: string;     // Optional partner company UUID
  startDate: string;               // Work period start (ISO date)
  endDate: string;                 // Work period end (ISO date)
  riskMode: 'Frequency';           // Risk assessment mode (fixed to Frequency)
  constructionTypes: Array<{       // Construction work categories with frequency analysis
    majorCategory: {
      uuid?: string;               // Major category UUID (optional for new)
      text: string;                // Major category name
      subCategories: Array<{
        uuid?: string;             // Sub category UUID (optional for new)
        text: string;              // Sub category name
        reviewItems?: Array<{      // Review items for assessment tracking
          uuid: string;            // Reviewer user UUID
          permissionProfileUUID: string;
          profileType: string;     // 'ContractorPermissionProfile'
          text: string;            // Review comment text
        }>;
        riskFactorCategories: Array<{
          uuid?: string;           // Risk factor UUID (optional for new)
          text: string;            // Risk factor description
          constructionStartDate: string;  // Risk period start
          constructionEndDate: string;    // Risk period end
          riskLevel: {             // Frequency-based risk assessment
            riskPriority: 1 | 2 | 3 | 4;      // Priority level (SMALL to MAXIMUM)
            riskFrequency: 1 | 2 | 3 | 4 | 5; // Frequency level (LOWEST to HIGHEST)
          };
          postImprovementRating: { // Post-improvement frequency assessment
            riskPriority: 1 | 2 | 3 | 4;      // Improved priority level
            riskFrequency: 1 | 2 | 3 | 4 | 5; // Improved frequency level
          };
          riskCounterMeasureCategory: {
            uuid?: string;         // Counter-measure UUID (optional for new)
            text: string;          // Counter-measure description
          };
        }>;
      }>;
    };
  }>;
  isUseOptionalInformationInput: boolean;  // Enable optional information
  optionalInformation?: {          // Optional safety information
    circuitAcceptablePoints?: Array<{      // Circuit inspection points
      text: string;                        // Inspection point description
    }>;
    aChaAccidents?: Array<{                // Near-miss accident records
      text: string;                        // Accident description
    }>;
  };
}
```

### Request Body Validation

#### Core Parameters
- **tongPlaceUUID:** Valid UUID format, must exist in system
- **approveLineUUID:** Valid UUID format, must exist for the tongPlace
- **startDate/endDate:** Valid ISO date strings, logical date range
- **riskMode:** Must be 'Frequency' for this endpoint
- **constructionTypes:** Array with minimum 1 item, maximum 50 items

#### Risk Frequency Validation
- **riskPriority:** Must be 1-4 (SMALL=1, MIDDLE=2, LARGE=3, MAXIMUM=4)
- **riskFrequency:** Must be 1-5 (LOWEST=1, LOW=2, MIDDLE=3, HIGH=4, HIGHEST=5)
- **Risk calculation:** Both current and post-improvement ratings required
- **Counter-measures:** Required for each risk factor category

#### Optional Information Constraints
- **circuitAcceptablePoints:** Maximum 10 items per document
- **aChaAccidents:** Maximum 20 items per document
- **Text fields:** Maximum lengths enforced (see MongoConstraintConstants)

## Business Logic & Risk Analysis

### Risk Frequency Calculation Matrix

| Priority \ Frequency | LOWEST(1) | LOW(2) | MIDDLE(3) | HIGH(4) | HIGHEST(5) |
|---------------------|-----------|--------|-----------|---------|------------|
| **SMALL(1)**        | 1         | 2      | 3         | 4       | 5          |
| **MIDDLE(2)**       | 2         | 4      | 6         | 8       | 10         |
| **LARGE(3)**        | 3         | 6      | 9         | 12      | 15         |
| **MAXIMUM(4)**      | 4         | 8      | 12        | 16      | 20         |

### Assessment Result Categories
- **LOW Risk (1-6):** Standard safety measures sufficient
- **MIDDLE Risk (7-14):** Enhanced safety protocols required
- **HIGH Risk (15-20):** Immediate intervention and mitigation required

### Assessment Workflow
1. **Document Creation:** Risk factors identified with frequency analysis
2. **Initial Assessment:** Current risk levels calculated using matrix
3. **Counter-Measure Planning:** Mitigation strategies defined
4. **Post-Improvement Rating:** Expected risk reduction calculated
5. **Approval Process:** Multi-stage approval workflow initiated
6. **Compliance Tracking:** Document filed for regulatory compliance

## Response Specification

### Success Response (201 Created)
```json
{
  "statusCode": 201,
  "message": "시공사 수시 위험성 평가 문서(빈도강도) 생성 성공",
  "data": {
    "occasionalAssessmentDocument": {
      "_id": "64f5b2a1234567890abcdef1",
      "kind": "occasionalriskassessmentdocuments",
      "authorName": "김철수",
      "tongPlace": {
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "name": "서울 아파트 건설현장",
        "address": "서울시 강남구 삼성동 123-45"
      },
      "contractor": {
        "uuid": "550e8400-e29b-41d4-a716-446655440001",
        "companyName": "대한건설",
        "businessRegisterNumber": "123-45-67890"
      },
      "partnerCompany": {
        "uuid": "550e8400-e29b-41d4-a716-446655440003",
        "companyName": "안전협력업체"
      },
      "approvalLine": {
        "uuid": "550e8400-e29b-41d4-a716-446655440002",
        "name": "시공사 수시위험성평가 결재라인",
        "approvalItems": [
          {
            "uuid": "550e8400-e29b-41d4-a716-446655440010",
            "order": 1,
            "approvalType": "APPROVAL",
            "roleType": "MANAGER",
            "approvalState": "PENDING"
          }
        ]
      },
      "riskLevelMode": "Frequency",
      "constructionTypes": [
        {
          "majorCategory": {
            "uuid": "550e8400-e29b-41d4-a716-446655440020",
            "text": "철근콘크리트 공사",
            "subRiskCategories": [
              {
                "uuid": "550e8400-e29b-41d4-a716-446655440021",
                "text": "철근 가공 작업",
                "riskFactorCategories": [
                  {
                    "uuid": "550e8400-e29b-41d4-a716-446655440022",
                    "text": "철근 절단 시 날아오는 파편",
                    "constructionStartDate": "2024-08-29T09:00:00Z",
                    "constructionEndDate": "2024-08-30T18:00:00Z",
                    "riskLevel": {
                      "riskPriority": 3,      // LARGE
                      "riskFrequency": 4      // HIGH
                      // Risk Score: 3 × 4 = 12 (MIDDLE Risk)
                    },
                    "postImprovementRating": {
                      "riskPriority": 2,      // MIDDLE
                      "riskFrequency": 2      // LOW
                      // Improved Score: 2 × 2 = 4 (LOW Risk)
                    },
                    "riskCounterMeasureCategory": {
                      "uuid": "550e8400-e29b-41d4-a716-446655440023",
                      "text": "보호장구 착용 의무화 및 차폐막 설치"
                    }
                  }
                ]
              }
            ]
          }
        }
      ],
      "optionalInformation": {
        "circuitAcceptablePoints": [
          {
            "text": "작업 전 보호장구 착용 상태 점검"
          }
        ],
        "aChaAccidents": [
          {
            "text": "철근 절단 작업 중 보안경 미착용으로 인한 눈 부상 위험 발견"
          }
        ]
      },
      "startedAt": "2024-08-29T09:00:00Z",
      "endedAt": "2024-08-30T18:00:00Z",
      "createdAt": "2024-08-28T08:30:00Z",
      "updatedAt": "2024-08-28T08:30:00Z",
      "isSingleTongPlaceDocument": false
    }
  }
}
```

### Error Responses

#### 400 Bad Request - Invalid Risk Frequency Data
```json
{
  "statusCode": 400,
  "message": "잘못된 위험성 평가 데이터입니다",
  "error": "Bad Request",
  "details": {
    "field": "riskLevel.riskFrequency",
    "reason": "빈도 값은 1-5 범위여야 합니다 (1=매우낮음, 5=매우높음)"
  }
}
```

#### 400 Bad Request - Missing Counter-Measures
```json
{
  "statusCode": 400,
  "message": "개선대책이 누락되었습니다",
  "error": "Bad Request",
  "details": {
    "field": "riskCounterMeasureCategory",
    "reason": "모든 위험요인에 대한 개선대책이 필요합니다"
  }
}
```

#### 400 Bad Request - Invalid Construction Types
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

#### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "해당 시공사에 대한 권한이 없습니다",
  "error": "Forbidden",
  "details": {
    "requiredRoles": ["OWNER", "CO_OWNER", "MANAGER"],
    "currentRole": "WORKER"
  }
}
```

#### 404 Not Found - Contractor Not Found
```json
{
  "statusCode": 404,
  "message": "시공사를 찾을 수 없습니다",
  "error": "Not Found",
  "details": {
    "resource": "Contractor",
    "uuid": "invalid-contractor-uuid"
  }
}
```

#### 404 Not Found - TongPlace Not Found
```json
{
  "statusCode": 404,
  "message": "현장 정보를 찾을 수 없습니다",
  "error": "Not Found",
  "details": {
    "resource": "TongPlace",
    "uuid": "invalid-tongplace-uuid"
  }
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "문서 생성 중 오류가 발생했습니다",
  "error": "Internal Server Error"
}
```

## Implementation Examples

### Basic Risk Frequency Assessment Request
```javascript
const createRiskFrequencyAssessment = async () => {
  const response = await fetch('/documents/contractors/550e8400-e29b-41d4-a716-446655440001/occasional-risk-assessments/risk-frequency', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      tongPlaceUUID: '550e8400-e29b-41d4-a716-446655440000',
      approveLineUUID: '550e8400-e29b-41d4-a716-446655440002',
      startDate: '2024-08-29T09:00:00Z',
      endDate: '2024-08-30T18:00:00Z',
      riskMode: 'Frequency',
      constructionTypes: [
        {
          majorCategory: {
            text: '철근콘크리트 공사',
            subCategories: [
              {
                text: '철근 가공 작업',
                riskFactorCategories: [
                  {
                    text: '철근 절단 시 날아오는 파편',
                    constructionStartDate: '2024-08-29T09:00:00Z',
                    constructionEndDate: '2024-08-30T18:00:00Z',
                    riskLevel: {
                      riskPriority: 3,      // LARGE priority
                      riskFrequency: 4      // HIGH frequency → Score: 12 (MIDDLE)
                    },
                    postImprovementRating: {
                      riskPriority: 2,      // MIDDLE priority  
                      riskFrequency: 2      // LOW frequency → Score: 4 (LOW)
                    },
                    riskCounterMeasureCategory: {
                      text: '보호장구 착용 의무화 및 차폐막 설치'
                    }
                  }
                ]
              }
            ]
          }
        }
      ],
      isUseOptionalInformationInput: true,
      optionalInformation: {
        circuitAcceptablePoints: [
          { text: '작업 전 보호장구 착용 상태 점검' }
        ],
        aChaAccidents: [
          { text: '철근 절단 작업 중 보안경 미착용으로 인한 눈 부상 위험 발견' }
        ]
      }
    })
  });

  if (!response.ok) {
    throw new Error('Risk assessment creation failed');
  }

  return await response.json();
};
```

### Advanced Multi-Risk Factor Assessment
```javascript
const createComplexRiskAssessment = async () => {
  const response = await fetch('/documents/contractors/550e8400-e29b-41d4-a716-446655440001/occasional-risk-assessments/risk-frequency', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      tongPlaceUUID: '550e8400-e29b-41d4-a716-446655440000',
      approveLineUUID: '550e8400-e29b-41d4-a716-446655440002',
      partnerCompanyUUID: '550e8400-e29b-41d4-a716-446655440003',
      startDate: '2024-08-29T09:00:00Z',
      endDate: '2024-09-02T18:00:00Z',
      riskMode: 'Frequency',
      constructionTypes: [
        {
          majorCategory: {
            text: '고소작업',
            subCategories: [
              {
                text: '비계 설치 작업',
                riskFactorCategories: [
                  {
                    text: '비계 붕괴로 인한 추락',
                    constructionStartDate: '2024-08-29T09:00:00Z',
                    constructionEndDate: '2024-09-02T18:00:00Z',
                    riskLevel: {
                      riskPriority: 4,      // MAXIMUM priority
                      riskFrequency: 5      // HIGHEST frequency → Score: 20 (HIGH)
                    },
                    postImprovementRating: {
                      riskPriority: 2,      // MIDDLE priority
                      riskFrequency: 1      // LOWEST frequency → Score: 2 (LOW)
                    },
                    riskCounterMeasureCategory: {
                      text: '비계 구조계산서 검토 및 일일점검 실시, 추락방지망 설치'
                    }
                  },
                  {
                    text: '안전대 미착용으로 인한 추락',
                    constructionStartDate: '2024-08-29T09:00:00Z',
                    constructionEndDate: '2024-09-02T18:00:00Z',
                    riskLevel: {
                      riskPriority: 4,      // MAXIMUM priority
                      riskFrequency: 3      // MIDDLE frequency → Score: 12 (MIDDLE)
                    },
                    postImprovementRating: {
                      riskPriority: 1,      // SMALL priority
                      riskFrequency: 1      // LOWEST frequency → Score: 1 (LOW)
                    },
                    riskCounterMeasureCategory: {
                      text: '작업 전 안전대 착용 교육 및 점검, 미착용시 작업 중단'
                    }
                  }
                ]
              }
            ]
          }
        }
      ],
      isUseOptionalInformationInput: true,
      optionalInformation: {
        circuitAcceptablePoints: [
          { text: '비계 설치 상태 일일 점검' },
          { text: '작업자 안전장비 착용 확인' }
        ],
        aChaAccidents: [
          { text: '비계 부재 체결 불량으로 인한 흔들림 발견' },
          { text: '작업자 안전대 걸이 위치 부적절 발견' }
        ]
      }
    })
  });

  return await response.json();
};
```

## Business Rules & Compliance

### Korean Construction Safety Regulations
- **중대재해처벌법 (Serious Accidents Punishment Act)** compliance mandatory
- **산업안전보건법 (Industrial Safety and Health Act)** requirements
- **건설기술진흥법 (Construction Technology Promotion Act)** standards
- **위험성평가 고시 (Risk Assessment Guidelines)** compliance

### Document Retention Requirements
- **Retention Period:** 5 years minimum (법정보존기간)
- **Audit Access:** Must be available for regulatory inspection
- **Digital Archive:** Electronic storage with audit trail
- **Backup Requirements:** Redundant storage for compliance

### Risk Assessment Frequency Requirements
- **Occasional Assessments:** When work conditions change significantly
- **Frequency Triggers:** New hazards, equipment changes, accident occurrence
- **Update Schedule:** Within 7 days of triggering conditions
- **Review Process:** Monthly review of high-risk assessments

## Integration & Workflow

### Approval Workflow Integration
1. **Document Creation** → Initial PENDING state
2. **Manager Review** → APPROVED or REJECTED with comments
3. **Final Approval** → Document becomes active for compliance
4. **Monitoring** → Ongoing compliance tracking and reporting

### Related API Endpoints
- `GET /documents/contractors/{contractorUUID}/risk-assessments` - List all assessments
- `PATCH /documents/contractors/{contractorUUID}/risk-assessments/{documentId}/approval-state` - Update approval
- `GET /documents/all-risk-assessment-documents/{tongPlaceUUID}` - Site-wide view
- `POST /documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-level` - Alternative risk-level assessment

### System Integration Points
- **Notification Service:** FCM notifications for approval workflow
- **File Management:** S3 integration for document attachments
- **Audit Logging:** Complete audit trail for compliance reporting
- **Analytics:** Risk metrics and safety performance dashboards

## Technical Notes

### Performance Considerations
- **Document Size:** Large nested structures require optimized queries
- **Concurrent Access:** Multiple users may create assessments simultaneously
- **Database Performance:** MongoDB aggregation for complex risk calculations
- **Cache Strategy:** Redis caching for frequently accessed approval lines

### Security Implementation
- **Input Validation:** Comprehensive DTO validation with custom decorators
- **Permission Checks:** Multi-layer authorization validation
- **Data Sanitization:** XSS prevention and input cleaning
- **Audit Logging:** Complete action logging for security compliance

### Monitoring & Alerting
- **Health Checks:** System health validation before document creation
- **Error Tracking:** Comprehensive error logging and notification
- **Performance Monitoring:** Response time and success rate tracking
- **Compliance Alerts:** Automated alerts for regulatory deadline compliance

---

**File Path:** `/mnt/d/claude_project/tongpeople/HongTongAPI-develop/docs/API/endpoints/document-management-crud/POST-documents-contractors-contractorUUID-occasional-risk-assessments-risk-frequency.md`

**Last Updated:** 2024-08-29

**API Version:** v1

**Classification:** HIGH PRIORITY - Safety Critical Endpoint