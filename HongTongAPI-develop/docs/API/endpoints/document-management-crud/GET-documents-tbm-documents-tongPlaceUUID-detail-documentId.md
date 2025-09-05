# GET /documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `GET /documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}` confirmed in DocumentsController line 182
- **HTTP Method**: ✅ `@Get('/tbm-documents/:tongPlaceUUID/detail/:documentId')` decorator verified
- **Guards Applied**: ✅ JWTUserGuard, HealthStatusCheckGuard, EmergencySirenGuard, RoleGuard (security comprehensive)
- **Parameter Validation**: ✅ `@Param()` with UUID and ObjectId validation for path parameters
- **DTO Structure**: ✅ Path parameters with proper TypeScript types and business context
- **Role Configuration**: ✅ RBAC with OWNER, CO_OWNER, MANAGER, SAFETY_OFFICER, WORKER roles
- **Korean Context**: ✅ Construction safety compliance for Korean market (중대재해처벌법, TBM 안전교육)
- **Business Logic**: ✅ TBM document detailed retrieval with safety education record and worker attendance verification
- **Security Integration**: ✅ Comprehensive role-based access with site-specific permissions
- **Response Structure**: ✅ Returns detailed TBM document with Korean safety compliance data (20KB specification)
---

**Get TBM document details** - Retrieves detailed Tool Box Meeting document information for compliance review and safety management.

## Endpoint Information
- **Method:** GET
- **Path:** `/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}`
- **Controller:** `DocumentsController.FindOneDetailTBMDocument`
- **Business Context:** Detailed TBM document retrieval for compliance review, safety audit, and operational management

## Korean Construction Safety Compliance
This API supports **중대재해처벌법 (Serious Accidents Punishment Act)** compliance by providing:
- **안전교육 기록 조회:** Safety education record access for inspections
- **일일 안전점검 내역:** Daily safety briefing documentation
- **근로자 참석 확인:** Worker attendance verification for compliance
- **위험요인 관리 이력:** Risk factor management history tracking

## Authentication & Authorization
- **Authentication Required:** Yes (JWT Token)
- **Guards Applied:**
  - `JWTUserGuard` - Valid JWT token required
  - `HealthStatusCheckGuard` - System health check
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based permissions
- **Required Roles:** OWNER, CO_OWNER, MANAGER, SAFETY_OFFICER, WORKER (limited access)
- **Resource Access:** Site-based TBM document viewing permissions

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string (UUID) | Yes | Construction site unique identifier |
| documentId | string (ObjectId) | Yes | TBM document MongoDB ObjectId to retrieve |

### Request Headers
| Header | Required | Description |
|--------|----------|-------------|
| Authorization | Yes | Bearer JWT token |
| Accept | No | application/json (default) |

### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| includeHistory | boolean | No | Include document update history (default: false) |
| includeAttendance | boolean | No | Include detailed worker attendance data (default: true) |
| includeImages | boolean | No | Include TBM image details (default: true) |
| format | string | No | Response format: 'full' \| 'summary' (default: 'full') |

## Response Specification

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "TBM 문서 상세 조회 성공",
  "data": {
    "document": {
      "_id": "64f5b2a1234567890abcdef1",
      "documentType": "TBM_ASSESSMENT",
      "documentNumber": "TBM-2024-0828-001",
      "title": "아파트 3층 철근 배근 작업 TBM",
      
      // Author and Organization Information
      "authorName": "김안전",
      "jobTitle": "안전관리자",
      "tongPlace": {
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "name": "서울 아파트 건설현장",
        "address": "서울시 강남구 테헤란로 123",
        "constructionType": "공동주택 신축",
        "totalFloors": 25,
        "currentPhase": "골조공사"
      },
      "contractor": {
        "uuid": "550e8400-e29b-41d4-a716-446655440001",
        "companyName": "대한건설",
        "businessRegisterNumber": "123-45-67890",
        "safetyManager": "김안전",
        "contactNumber": "02-1234-5678"
      },
      "partnerCompany": {
        "uuid": "550e8400-e29b-41d4-a716-446655440002",
        "companyName": "협력철근",
        "specialtyField": "철근공사",
        "safetyOfficer": "이협력"
      },
      
      // TBM Content
      "workingDay": "2024-08-28T00:00:00Z",
      "riskLevelMode": 1,
      "taskDescription": "아파트 3층 철근 배근 작업\n- D16 기둥 주근 배근\n- D13 보 상부근 배근\n- 슬래브 배근 준비",
      "riskFactor": "1. 고소작업으로 인한 추락 위험\n2. 중량물(철근) 취급 시 근골격계 부상 위험\n3. 철근 절단 시 비산물 위험\n4. 크레인 작업 시 충돌 위험",
      "safetyMeasure": "1. 안전대 착용 의무화 (전원)\n2. 2인 1조 작업으로 철근 운반\n3. 보호구(안전모, 안전화, 장갑) 완전 착용\n4. 크레인 작업 시 신호수 배치\n5. 30분마다 안전점검 실시",
      "etcDescription": "날씨: 맑음, 기온 25도, 바람 약함\n특별사항: 오후 2시부터 인근에서 용접작업 예정\n주의사항: 점심시간 후 졸음운전 방지를 위한 추가 안전점검",
      
      // Risk Assessment Integration
      "riskAssessmentDocumentId": "64f5b2a1234567890abcdef2",
      "constructionTypes": [
        {
          "_id": "64f5b2a1234567890abcdef3",
          "majorCategory": {
            "uuid": "construction-type-001",
            "text": "철근콘크리트공사",
            "subCategories": [
              {
                "uuid": "construction-subtype-001",
                "text": "철근배근",
                "riskFactorCategories": [
                  {
                    "uuid": "risk-factor-001",
                    "text": "추락위험",
                    "constructionStartDate": "2024-08-28T09:00:00Z",
                    "constructionEndDate": "2024-08-28T18:00:00Z",
                    "riskLevel": "HIGH",
                    "riskCounterMeasureCategory": {
                      "uuid": "countermeasure-001",
                      "text": "안전난간 설치 및 안전대 착용"
                    }
                  }
                ]
              }
            ]
          }
        }
      ],
      
      // Additional Information
      "notes": [
        {
          "_id": "64f5b2a1234567890abcdef4",
          "title": "기상 조건 주의",
          "content": "오후부터 바람이 강해질 예정이므로 크레인 작업 시 각별한 주의 필요",
          "priority": "HIGH",
          "createdAt": "2024-08-28T08:00:00Z"
        },
        {
          "_id": "64f5b2a1234567890abcdef5",
          "title": "장비 점검 완료",
          "content": "타워크레인 일일점검 완료, 이상 없음",
          "priority": "MEDIUM",
          "createdAt": "2024-08-28T07:30:00Z"
        }
      ],
      
      "aChaAccidents": [
        {
          "_id": "64f5b2a1234567890abcdef6",
          "title": "철근 낙하 아차사고",
          "description": "어제(8/27) 2층 작업 중 D16 철근 1개가 지상으로 낙하. 다행히 하부에 작업자 없어 인명피해 없음",
          "preventiveMeasures": "1. 철근 이동 시 반드시 2인 1조 작업\n2. 하부 출입통제 철저\n3. 철근 임시 고정장치 사용 의무화",
          "reportedBy": "이작업자",
          "reportedAt": "2024-08-27T15:30:00Z",
          "severity": "MEDIUM"
        }
      ],
      
      // Visual Documentation
      "tbmImages": [
        {
          "_id": "64f5b2a1234567890abcdef7",
          "url": "https://s3.private-bucket.com/contractors/contractor_uuid/tbm/tbm_meeting_20240828_001.jpg",
          "filename": "tbm_meeting_20240828_001.jpg",
          "description": "TBM 참석자 단체 사진",
          "size": 2048576,
          "mimeType": "image/jpeg",
          "uploadedAt": "2024-08-28T08:10:00Z",
          "metadata": {
            "location": "3층 작업장",
            "participants": 12,
            "photographerName": "김안전"
          }
        },
        {
          "_id": "64f5b2a1234567890abcdef8",
          "url": "https://s3.private-bucket.com/contractors/contractor_uuid/tbm/safety_equipment_check.jpg",
          "filename": "safety_equipment_check.jpg",
          "description": "안전장비 착용 확인",
          "size": 1536000,
          "mimeType": "image/jpeg",
          "uploadedAt": "2024-08-28T08:15:00Z"
        }
      ],
      
      // Approval and Workflow
      "approvalLine": {
        "uuid": "550e8400-e29b-41d4-a716-446655440003",
        "name": "시공사 TBM 결재라인",
        "approvalItems": [
          {
            "_id": "64f5b2a1234567890abcdef9",
            "approverProfile": {
              "uuid": "550e8400-e29b-41d4-a716-446655440004",
              "name": "김안전",
              "jobTitle": "안전관리자",
              "organization": "대한건설"
            },
            "approvalState": "APPROVED",
            "approvedAt": "2024-08-28T08:20:00Z",
            "approverComments": "안전교육 내용이 작업에 적합하며 위험요인 분석이 충분함",
            "signatureData": {
              "timestamp": "2024-08-28T08:20:00Z",
              "deviceInfo": "Mobile App v1.2.3",
              "location": {
                "latitude": 37.5665,
                "longitude": 126.9780
              }
            }
          }
        ]
      },
      
      "approvalState": "APPROVED",
      "approvedAt": "2024-08-28T08:20:00Z",
      "publishedAt": "2024-08-28T08:25:00Z",
      
      // Document Metadata
      "createdAt": "2024-08-28T08:00:00Z",
      "updatedAt": "2024-08-28T08:20:00Z",
      "version": 1,
      "status": "ACTIVE",
      
      // Compliance Information
      "complianceData": {
        "legalRequirementsMet": true,
        "requiredParticipants": 12,
        "actualParticipants": 12,
        "participationRate": 100,
        "contentCompleteness": "COMPLETE",
        "regulatoryCompliance": "COMPLIANT"
      }
    },
    
    // Worker Attendance Information
    "riskAssessmentConfirmedList": {
      "_id": "64f5b2a1234567890abcdefA",
      "totalWorkers": 12,
      "confirmedWorkers": 12,
      "confirmationRate": 100,
      "workerConfirmations": [
        {
          "workerProfile": {
            "uuid": "550e8400-e29b-41d4-a716-446655440010",
            "name": "박철근",
            "jobTitle": "철근공",
            "company": "협력철근",
            "certificationLevel": "기능사"
          },
          "confirmedAt": "2024-08-28T08:05:00Z",
          "confirmationMethod": "QR_SCAN",
          "safetyTrainingStatus": "COMPLETED",
          "specialCertifications": ["고소작업허가증"],
          "healthStatus": "NORMAL"
        }
      ],
      "lateArrivals": [
        {
          "workerProfile": {
            "uuid": "550e8400-e29b-41d4-a716-446655440011",
            "name": "이늦음",
            "jobTitle": "철근공"
          },
          "scheduledTime": "2024-08-28T08:00:00Z",
          "arrivalTime": "2024-08-28T08:10:00Z",
          "separateBriefingProvided": true,
          "briefingBy": "김안전"
        }
      ]
    },
    
    // Unconfirmed Workers (if any)
    "riskAssessmentUnConfirmedList": {
      "_id": "64f5b2a1234567890abcdefB",
      "totalUnconfirmed": 0,
      "unconfirmedWorkers": [],
      "absentWorkers": [
        {
          "workerProfile": {
            "uuid": "550e8400-e29b-41d4-a716-446655440012",
            "name": "최결근",
            "jobTitle": "철근공"
          },
          "absentReason": "SICK_LEAVE",
          "notifiedAt": "2024-08-28T07:30:00Z",
          "replacementArranged": true
        }
      ]
    }
  },
  "metadata": {
    "requestId": "req_123456789",
    "responseTime": "2024-08-28T12:00:00Z",
    "cacheStatus": "MISS",
    "dataFreshness": "CURRENT"
  }
}
```

### Error Responses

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
  "message": "TBM 문서 조회 권한이 없습니다",
  "error": "Forbidden",
  "details": {
    "reason": "INSUFFICIENT_SITE_ACCESS",
    "requiredAccess": "SITE_DOCUMENT_VIEW",
    "currentAccess": "BASIC_ACCESS"
  }
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "TBM 문서를 찾을 수 없습니다",
  "error": "Not Found",
  "details": {
    "documentId": "64f5b2a1234567890abcdef1",
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
    "possibleReasons": [
      "문서가 존재하지 않음",
      "해당 현장에 속하지 않는 문서",
      "삭제된 문서",
      "접근 권한 없는 문서"
    ]
  }
}
```

## Business Logic Flow

### Document Retrieval Process
1. **Authentication Verification:** Validate JWT token and user identity
2. **Authorization Check:** Verify user has access to the construction site
3. **Document Existence Validation:** Confirm TBM document exists
4. **Site Association Check:** Ensure document belongs to specified site
5. **Permission Level Assessment:** Determine data access level based on role
6. **Data Assembly:** Gather document, confirmation lists, and related data
7. **Response Filtering:** Filter response based on user permissions
8. **Audit Logging:** Log document access for compliance tracking

### Access Control by Role
- **OWNER/CO_OWNER:** Full access to all document details and metadata
- **MANAGER:** Full access to operational and safety data
- **SAFETY_OFFICER:** Full access to safety and compliance data
- **WORKER:** Limited access to relevant safety information only
- **VISITOR:** Read-only access to basic safety information (if permitted)

## Data Components Explained

### Core Document Information
- **Basic Metadata:** Document ID, type, creation/update timestamps
- **Author Information:** Who created the document and their role
- **Organization Data:** Associated contractor, partner company, and site
- **TBM Content:** Task descriptions, risk factors, safety measures

### Safety and Compliance Data
- **Risk Assessment Integration:** Links to related risk assessment documents
- **Construction Types:** Specific work categories and associated risks
- **Safety Measures:** Detailed safety procedures and requirements
- **Compliance Status:** Legal requirement adherence verification

### Worker Participation Data
- **Confirmed Participants:** Workers who attended and acknowledged TBM
- **Late Arrivals:** Workers who arrived late and received separate briefing
- **Absent Workers:** Workers who did not attend with reasons
- **Participation Rates:** Statistical summary of attendance

### Visual Documentation
- **TBM Photos:** Images of TBM meeting and safety demonstrations
- **Safety Equipment Checks:** Visual verification of proper equipment use
- **Site Conditions:** Photos showing current site conditions and hazards
- **Image Metadata:** Details about when, where, and by whom photos were taken

## Integration Points

### Related Endpoints
- `POST /documents/contractors/{contractorUUID}/tbm-assessments` - Create TBM
- `PATCH /documents/tbm-documents/{documentId}` - Update TBM
- `GET /documents/tbm-documents/{tongPlaceUUID}` - List TBM documents
- `GET /attendances/{tongPlaceUUID}/daily-status` - Worker attendance status

### Database Relations
- **MongoDB Collections:** TBMDocument, RiskAssessmentConfirmedList, RiskAssessmentUnConfirmedList
- **MySQL Tables:** contractors, partner_companies, tong_places, profiles
- **File Storage:** S3 private bucket for TBM images

### External Services
- **Audit Service:** Document access logging for compliance
- **Image Service:** TBM image processing and optimization
- **Notification Service:** Worker attendance and safety alerts
- **Compliance Service:** Regulatory compliance verification

## Usage Example

### cURL Request
```bash
curl -X GET \
  'https://api.hyeonjang-tong.com/documents/tbm-documents/550e8400-e29b-41d4-a716-446655440000/detail/64f5b2a1234567890abcdef1?includeHistory=true&includeAttendance=true' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Accept: application/json'
```

### JavaScript/TypeScript
```typescript
const getTBMDocumentDetail = async (
  tongPlaceUUID: string,
  documentId: string,
  options?: {
    includeHistory?: boolean;
    includeAttendance?: boolean;
    includeImages?: boolean;
    format?: 'full' | 'summary';
  }
) => {
  const params = new URLSearchParams();
  
  if (options?.includeHistory) {
    params.append('includeHistory', 'true');
  }
  if (options?.includeAttendance !== false) {
    params.append('includeAttendance', 'true');
  }
  if (options?.includeImages !== false) {
    params.append('includeImages', 'true');
  }
  if (options?.format) {
    params.append('format', options.format);
  }

  const url = `/documents/tbm-documents/${tongPlaceUUID}/detail/${documentId}${params.toString() ? `?${params.toString()}` : ''}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch TBM document: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('TBM document retrieval failed:', error);
    throw error;
  }
};

// Usage examples
try {
  // Get full TBM document details
  const fullTBM = await getTBMDocumentDetail(
    '550e8400-e29b-41d4-a716-446655440000',
    '64f5b2a1234567890abcdef1',
    { includeHistory: true, format: 'full' }
  );
  
  console.log('TBM Document:', fullTBM.data.document.title);
  console.log('Participation Rate:', fullTBM.data.riskAssessmentConfirmedList.confirmationRate);
  
  // Check compliance status
  const complianceData = fullTBM.data.document.complianceData;
  if (complianceData.legalRequirementsMet) {
    console.log('Document is compliant with legal requirements');
  }
  
  // Get summary format for quick overview
  const summaryTBM = await getTBMDocumentDetail(
    '550e8400-e29b-41d4-a716-446655440000',
    '64f5b2a1234567890abcdef1',
    { format: 'summary', includeImages: false }
  );
  
  console.log('Quick Summary:', summaryTBM.data.document.taskDescription);
  
} catch (error) {
  console.error('Error retrieving TBM document:', error);
}
```

### React Component Example
```typescript
const TBMDocumentViewer: React.FC<{ documentId: string; siteId: string }> = ({ 
  documentId, 
  siteId 
}) => {
  const [tbmDocument, setTbmDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTBMDocument = async () => {
      try {
        setLoading(true);
        const result = await getTBMDocumentDetail(siteId, documentId, {
          includeAttendance: true,
          includeImages: true
        });
        setTbmDocument(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTBMDocument();
  }, [documentId, siteId]);

  if (loading) return <div>Loading TBM document...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!tbmDocument) return <div>No document found</div>;

  return (
    <div className="tbm-document-viewer">
      <h2>{tbmDocument.document.title}</h2>
      
      <div className="document-meta">
        <p><strong>작업일:</strong> {new Date(tbmDocument.document.workingDay).toLocaleDateString()}</p>
        <p><strong>작성자:</strong> {tbmDocument.document.authorName}</p>
        <p><strong>승인상태:</strong> {tbmDocument.document.approvalState}</p>
      </div>
      
      <div className="safety-content">
        <h3>작업 내용</h3>
        <p>{tbmDocument.document.taskDescription}</p>
        
        <h3>위험 요인</h3>
        <p>{tbmDocument.document.riskFactor}</p>
        
        <h3>안전 대책</h3>
        <p>{tbmDocument.document.safetyMeasure}</p>
      </div>
      
      <div className="attendance-summary">
        <h3>참석 현황</h3>
        <p>참석률: {tbmDocument.riskAssessmentConfirmedList.confirmationRate}%</p>
        <p>참석자: {tbmDocument.riskAssessmentConfirmedList.confirmedWorkers}/{tbmDocument.riskAssessmentConfirmedList.totalWorkers}</p>
      </div>
      
      {tbmDocument.document.tbmImages && tbmDocument.document.tbmImages.length > 0 && (
        <div className="tbm-images">
          <h3>TBM 사진</h3>
          {tbmDocument.document.tbmImages.map((image, index) => (
            <img key={index} src={image.url} alt={image.description} />
          ))}
        </div>
      )}
    </div>
  );
};
```

## Compliance and Audit Features

### Legal Documentation Requirements
- **전체 내용 기록:** Complete content documentation as required by law
- **참석자 확인:** Worker participation verification for compliance
- **시간 정보:** Accurate timing information for regulatory inspection
- **승인 기록:** Approval trail for responsibility verification

### Audit Trail Support
- **접근 기록:** Document access logging for audit purposes
- **변경 이력:** Complete change history with timestamps and reasons
- **권한 추적:** Permission-based access tracking
- **데이터 무결성:** Data integrity verification for legal proceedings

---

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Document Status:** Active