# POST /documents/contractors/{contractorUUID}/tbm-assessments

**Create contractor TBM documents** - Creates Tool Box Meeting safety documentation for contractors to support daily safety briefings and compliance.

## Endpoint Information
- **Method:** POST
- **Path:** `/documents/contractors/{contractorUUID}/tbm-assessments`
- **Controller:** `DocumentsContractorsController.createContractorTBMDocument`
- **Business Context:** Tool Box Meeting safety documentation for contractors supporting daily operational safety requirements

## Korean Construction Safety Compliance
This API is **mandatory** for compliance with 중대재해처벌법 (Serious Accidents Punishment Act) daily safety education requirements:
- **제103조 (안전교육):** Daily safety education before work begins
- **당일 작업 위험요인 설명:** Daily risk factor communication
- **작업 시작 전 안전점검:** Pre-work safety briefings
- **안전교육 기록 관리:** Safety education record maintenance

## Authentication & Authorization
- **Authentication Required:** Yes (JWT Token)
- **Guards Applied:**
  - `JWTUserGuard` - Valid JWT token required
  - `HealthStatusCheckGuard` - System health check
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based permissions
- **Required Roles:** OWNER, CO_OWNER, MANAGER, SAFETY_OFFICER
- **Resource Access:** Contractor TBM document creation permissions

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| contractorUUID | string (UUID) | Yes | Contractor unique identifier for TBM document ownership |

### Request Body (Multipart/Form-Data)
```typescript
interface CreateContractorTBMRequest {
  // Basic TBM Information
  tongPlaceUUID: string;              // Construction site UUID
  approveLineUUID: string;            // Approval workflow line UUID
  partnerCompanyUUID?: string;        // Optional partner company UUID
  workingDay: string;                 // TBM date (ISO date)
  timeZone?: string;                  // Client timezone (IANA format)
  
  // Risk Assessment Integration
  riskAssessmentDocumentId?: string;  // Reference to risk assessment (ObjectId)
  riskLevelMode: number;              // TBM risk level mode (enum)
  
  // TBM Content
  taskDescription?: string;           // Daily task description (max 2000 chars)
  riskFactor?: string;                // Risk factors for the day (max 2000 chars)
  safetyMeasure?: string;             // Safety measures to implement (max 2000 chars)
  etcDescription?: string;            // Additional notes (max 5000 chars)
  
  // Construction Types (if from risk assessment)
  constructionTypes?: Array<{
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
  
  // Notes and Incidents
  notes?: Array<{
    title: string;
    content: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
  }>;
  
  aChaAccidents?: Array<{            // Near-miss incidents
    title: string;
    description: string;
    preventiveMeasures: string;
    reportedBy?: string;
  }>;
  
  // File Uploads
  tbm_images?: Express.Multer.File[]; // TBM meeting photos
}
```

### Request Body Validation
- **tongPlaceUUID:** Valid UUID format, must exist in system
- **approveLineUUID:** Valid UUID format, must exist for contractor
- **workingDay:** Valid ISO date, cannot be future date
- **riskLevelMode:** Must be valid TBMRiskLevelMode enum value
- **taskDescription:** Maximum 2000 characters
- **riskFactor:** Maximum 2000 characters  
- **safetyMeasure:** Maximum 2000 characters
- **etcDescription:** Maximum 5000 characters
- **tbm_images:** Maximum 10 files, 5MB per file

### File Upload Requirements
- **Supported Formats:** JPG, JPEG, PNG, PDF
- **Maximum Files:** 10 files per request
- **File Size Limit:** 5MB per file, 50MB total
- **Storage:** Private S3 bucket with contractor-specific prefix

## Response Specification

### Success Response (201 Created)
```json
{
  "statusCode": 201,
  "message": "시공사 TBM 문서 생성 성공",
  "data": {
    "tbmDocument": {
      "_id": "64f5b2a1234567890abcdef1",
      "documentType": "TBM_ASSESSMENT",
      "authorName": "김안전",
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
        "name": "시공사 TBM 결재라인"
      },
      "workingDay": "2024-08-28T00:00:00Z",
      "riskLevelMode": 1,
      "taskDescription": "아파트 3층 철근 배근 작업",
      "riskFactor": "고소작업으로 인한 추락 위험, 중량물 취급 시 근골격계 부상 위험",
      "safetyMeasure": "안전대 착용 의무화, 2인 1조 작업, 적정 휴식시간 확보",
      "etcDescription": "날씨: 맑음, 기온 25도, 바람 약함. 특별 주의사항: 오후 용접작업 예정으로 화재예방 중점 관리",
      "riskAssessmentDocumentId": "64f5b2a1234567890abcdef2",
      "constructionTypes": [
        {
          "majorCategory": {
            "text": "철근콘크리트공사",
            "subCategories": [
              {
                "text": "철근배근",
                "riskFactorCategories": [
                  {
                    "text": "추락위험",
                    "riskLevel": "HIGH",
                    "constructionStartDate": "2024-08-28T09:00:00Z",
                    "constructionEndDate": "2024-08-28T18:00:00Z",
                    "riskCounterMeasureCategory": {
                      "text": "안전난간 설치 및 안전대 착용"
                    }
                  }
                ]
              }
            ]
          }
        }
      ],
      "notes": [
        {
          "title": "기상 조건 주의",
          "content": "오후부터 바람이 강해질 예정이므로 고소작업 시 각별한 주의 필요",
          "priority": "HIGH"
        }
      ],
      "aChaAccidents": [
        {
          "title": "철근 낙하 아차사고",
          "description": "어제 3층 작업 중 철근 1개가 바닥으로 떨어졌으나 인명피해 없음",
          "preventiveMeasures": "철근 이동 시 2인 1조 작업 및 하부 출입통제 강화",
          "reportedBy": "이작업자"
        }
      ],
      "tbmImages": [
        {
          "url": "https://s3.private-bucket.com/contractors/contractor_uuid/tbm/image1.jpg",
          "filename": "tbm_meeting_20240828_01.jpg",
          "size": 2048576,
          "mimeType": "image/jpeg",
          "uploadedAt": "2024-08-28T08:30:00Z"
        }
      ],
      "createdAt": "2024-08-28T08:30:00Z",
      "updatedAt": "2024-08-28T08:30:00Z",
      "approvalState": "PENDING"
    }
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 TBM 문서 요청",
  "error": "Bad Request",
  "details": {
    "field": "workingDay",
    "reason": "TBM 작성일은 미래 날짜일 수 없습니다"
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
  "message": "TBM 문서 생성 권한이 없습니다",
  "error": "Forbidden"
}
```

#### 413 Payload Too Large
```json
{
  "statusCode": 413,
  "message": "파일 크기가 허용 한도를 초과했습니다",
  "error": "Payload Too Large",
  "details": {
    "maxFileSize": "5MB",
    "maxTotalSize": "50MB",
    "uploadedSize": "52MB"
  }
}
```

## Business Logic Flow

### TBM Document Creation Process
1. **Daily Schedule Validation:** Verify TBM date is valid for work schedule
2. **Risk Assessment Integration:** Load referenced risk assessment if provided
3. **Content Validation:** Validate TBM content completeness and accuracy
4. **File Upload Processing:** Upload and validate TBM images
5. **Worker Attendance Check:** Verify workers are present for TBM
6. **Document Generation:** Create TBM document with all content
7. **Approval Workflow Initialization:** Set up TBM approval process
8. **Notification Dispatch:** Notify workers and supervisors of TBM
9. **Compliance Recording:** Log TBM for regulatory compliance

### TBM Risk Level Modes
- **기본 모드 (Basic):** Standard daily safety briefing
- **위험수준 모드 (Risk Level):** Risk-based TBM with assessment integration
- **빈도강도 모드 (Frequency):** High-frequency work specific TBM
- **위험성평가등록부 (Risk Registry):** Comprehensive risk registry based TBM

## Daily Safety Education Compliance

### Legal Requirements (제103조)
- **매일 실시:** Daily safety education before work starts
- **당일 작업자 대상:** All workers present for the day
- **공사 착수 전:** Before construction work begins
- **기록 관리:** Maintain records for compliance verification

### Required TBM Content
- **당일 작업 내용:** Daily work tasks and procedures
- **위험요인 설명:** Risk factors specific to daily work
- **안전대책 지시:** Specific safety measures and procedures
- **특별 주의사항:** Special precautions and concerns
- **기상 조건:** Weather conditions affecting work safety

### Documentation Standards
- **참석자 확인:** Verify all workers attended TBM
- **사진 기록:** Photo documentation of TBM meeting
- **서명 확인:** Worker acknowledgment of safety briefing
- **내용 상세기록:** Detailed content documentation

## Integration Points

### Related Endpoints
- `GET /documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}` - View TBM document
- `PATCH /documents/tbm-documents/{documentId}` - Update TBM document
- `POST /documents/contractors/{contractorUUID}/risk-assessments` - Create risk assessment
- `GET /attendances/{tongPlaceUUID}/daily-workers` - Get daily worker list

### Database Relations
- **MongoDB Collections:** TBMDocument, RiskAssessmentDocument
- **MySQL Tables:** contractors, tong_places, approval_lines, attendances
- **File Storage:** S3 private bucket for TBM images

### External Services
- **Weather API:** Automatic weather condition integration
- **FCM Service:** Push notifications for TBM attendance
- **QR Code Service:** QR codes for worker TBM acknowledgment
- **Compliance Service:** Legal compliance tracking and reporting

## Usage Example

### cURL Request (Multipart Form Data)
```bash
curl -X POST \
  'https://api.hyeonjang-tong.com/documents/contractors/550e8400-e29b-41d4-a716-446655440001/tbm-assessments' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'tongPlaceUUID=550e8400-e29b-41d4-a716-446655440000' \
  -F 'approveLineUUID=550e8400-e29b-41d4-a716-446655440002' \
  -F 'workingDay=2024-08-28T00:00:00Z' \
  -F 'riskLevelMode=1' \
  -F 'taskDescription=아파트 3층 철근 배근 작업' \
  -F 'riskFactor=고소작업으로 인한 추락 위험, 중량물 취급 시 근골격계 부상 위험' \
  -F 'safetyMeasure=안전대 착용 의무화, 2인 1조 작업, 적정 휴식시간 확보' \
  -F 'etcDescription=날씨: 맑음, 기온 25도, 바람 약함' \
  -F 'tbm_images=@tbm_meeting_photo.jpg'
```

### JavaScript/TypeScript with FormData
```typescript
const createTBMDocument = async (
  contractorUUID: string,
  tbmData: CreateContractorTBMRequest,
  images?: File[]
) => {
  const formData = new FormData();
  
  // Add basic TBM data
  formData.append('tongPlaceUUID', tbmData.tongPlaceUUID);
  formData.append('approveLineUUID', tbmData.approveLineUUID);
  formData.append('workingDay', tbmData.workingDay);
  formData.append('riskLevelMode', tbmData.riskLevelMode.toString());
  
  // Add optional content
  if (tbmData.taskDescription) {
    formData.append('taskDescription', tbmData.taskDescription);
  }
  if (tbmData.riskFactor) {
    formData.append('riskFactor', tbmData.riskFactor);
  }
  if (tbmData.safetyMeasure) {
    formData.append('safetyMeasure', tbmData.safetyMeasure);
  }
  if (tbmData.etcDescription) {
    formData.append('etcDescription', tbmData.etcDescription);
  }
  
  // Add images
  if (images) {
    images.forEach(image => {
      formData.append('tbm_images', image);
    });
  }
  
  // Add complex objects as JSON strings
  if (tbmData.notes) {
    formData.append('notes', JSON.stringify(tbmData.notes));
  }
  if (tbmData.aChaAccidents) {
    formData.append('aChaAccidents', JSON.stringify(tbmData.aChaAccidents));
  }
  
  const response = await fetch(
    `/documents/contractors/${contractorUUID}/tbm-assessments`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`
        // Don't set Content-Type for multipart/form-data - browser will set it
      },
      body: formData
    }
  );

  if (!response.ok) {
    throw new Error(`TBM creation failed: ${response.statusText}`);
  }

  return await response.json();
};

// Usage example
try {
  const tbmResult = await createTBMDocument(
    '550e8400-e29b-41d4-a716-446655440001',
    {
      tongPlaceUUID: '550e8400-e29b-41d4-a716-446655440000',
      approveLineUUID: '550e8400-e29b-41d4-a716-446655440002',
      workingDay: '2024-08-28T00:00:00Z',
      riskLevelMode: 1,
      taskDescription: '아파트 3층 철근 배근 작업',
      riskFactor: '고소작업으로 인한 추락 위험',
      safetyMeasure: '안전대 착용 의무화',
      etcDescription: '날씨: 맑음, 기온 25도'
    },
    [imageFile1, imageFile2]
  );
  
  console.log('TBM document created:', tbmResult.data.tbmDocument._id);
} catch (error) {
  console.error('TBM creation failed:', error);
}
```

## TBM Meeting Best Practices

### Effective TBM Conduct
- **정시 시작:** Start exactly on schedule before work begins
- **전원 참석:** Ensure all workers attend TBM
- **상호 소통:** Encourage worker questions and input
- **시연 포함:** Include safety demonstrations when needed
- **기록 유지:** Maintain detailed records for compliance

### Content Development Guidelines
- **구체적 작업:** Specific daily tasks and procedures
- **실제적 위험:** Real risks workers will face that day
- **실행 가능한 대책:** Practical safety measures
- **현장 조건 반영:** Consider actual site conditions
- **근로자 이해 확인:** Verify worker understanding

### Photo Documentation
- **참석자 확인:** Group photo showing all attendees
- **안전장비 확인:** Photos of proper safety equipment
- **작업 현장:** Photos of work area conditions
- **특별 위험요소:** Photos of specific hazards
- **안전조치 확인:** Photos of implemented safety measures

---

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Document Status:** Active