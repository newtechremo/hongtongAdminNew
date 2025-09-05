# POST /documents/partner-companies/{partnerCompanyUUID}/tbm-assessments

**Create partner TBM documents** - Creates Tool Box Meeting safety documentation for partner companies supporting specialized trade safety requirements.

## Endpoint Information
- **Method:** POST
- **Path:** `/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments`
- **Controller:** `DocumentsPartnerCompaniesController.createPartnerCompanyTBMDocument`
- **Business Context:** Partner company Tool Box Meeting documentation for specialized trade safety management and multi-contractor coordination

## Korean Construction Safety Compliance
This API is **essential** for compliance with 중대재해처벌법 (Serious Accidents Punishment Act) in multi-contractor environments:
- **협력사 안전교육 의무:** Partner company safety education requirements
- **전문 분야 안전관리:** Specialized trade safety management
- **원청-협력사 안전협조:** Main contractor-partner safety coordination
- **일일 안전점검 기록:** Daily safety briefing documentation for specialized work

## Authentication & Authorization
- **Authentication Required:** Yes (JWT Token)
- **Guards Applied:**
  - `JWTUserGuard` - Valid JWT token required
  - `HealthStatusCheckGuard` - System health check
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based permissions
- **Required Roles:** OWNER, CO_OWNER, MANAGER, SAFETY_OFFICER (for partner company)
- **Resource Access:** Partner company TBM document creation with site coordination

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| partnerCompanyUUID | string (UUID) | Yes | Partner company unique identifier for TBM document ownership |

### Request Body (Multipart/Form-Data)
```typescript
interface CreatePartnerCompanyTBMRequest {
  // Basic TBM Information
  tongPlaceUUID: string;              // Construction site UUID
  contractorUUID?: string;            // Main contractor UUID (site owner)
  approveLineUUID: string;            // Partner company approval workflow
  workingDay: string;                 // TBM date (ISO date)
  timeZone?: string;                  // Client timezone (IANA format)
  
  // Risk Assessment Integration
  riskAssessmentDocumentId?: string;  // Reference to partner risk assessment
  riskLevelMode: number;              // TBM risk level mode for specialized work
  
  // Specialized TBM Content
  taskDescription?: string;           // Daily specialized task description
  riskFactor?: string;                // Trade-specific risk factors
  safetyMeasure?: string;             // Specialized safety measures
  etcDescription?: string;            // Additional trade-specific notes
  
  // Trade Specialization Information
  specialtyWork?: {
    tradeType: string;                // Electrical, Mechanical, Steel, etc.
    workArea: string;                 // Specific work location
    equipmentUsed: string[];          // Specialized equipment list
    certificationRequired: string[];  // Required worker certifications
    coordinationNeeded: string[];     // Coordination with other trades
  };
  
  // Construction Types (specialized for partner company)
  constructionTypes?: Array<{
    majorCategory: {
      uuid?: string;
      text: string;                   // e.g., "전기설비공사", "기계설비공사"
      subCategories: Array<{
        uuid?: string;
        text: string;                 // Specific specialty work
        riskFactorCategories: Array<{
          uuid?: string;
          text: string;               // Trade-specific risks
          constructionStartDate: string;
          constructionEndDate: string;
          riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
          riskCounterMeasureCategory: {
            uuid?: string;
            text: string;             // Specialized safety measures
          };
        }>;
      }>;
    };
  }>;
  
  // Multi-Contractor Coordination
  coordinationDetails?: {
    mainContractorNotified: boolean;  // Main contractor notification
    conflictingWorks: string[];       // Works that might conflict
    sharedResources: string[];        // Shared equipment or areas
    emergencyProcedures: string;      // Coordinated emergency procedures
  };
  
  // Specialized Notes and Incidents
  notes?: Array<{
    title: string;
    content: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    category: 'TECHNICAL' | 'SAFETY' | 'COORDINATION';
  }>;
  
  aChaAccidents?: Array<{            // Trade-specific near-miss incidents
    title: string;
    description: string;
    preventiveMeasures: string;
    reportedBy?: string;
    tradeSpecific: boolean;
  }>;
  
  // File Uploads
  tbm_images?: Express.Multer.File[]; // TBM meeting and specialized work photos
}
```

### Request Body Validation
- **tongPlaceUUID:** Must exist and partner company must have site access
- **contractorUUID:** Must be valid main contractor for coordination
- **approveLineUUID:** Must exist for partner company approval workflow
- **workingDay:** Valid ISO date, cannot be future date
- **riskLevelMode:** Must be valid TBMRiskLevelMode enum
- **specialtyWork:** Required for specialized trade work documentation
- **coordinationDetails:** Required for multi-contractor sites
- **File uploads:** Maximum 15 files (vs 10 for regular contractors) for specialized documentation

## Response Specification

### Success Response (201 Created)
```json
{
  "statusCode": 201,
  "message": "협력사 TBM 문서 생성 성공",
  "data": {
    "tbmDocument": {
      "_id": "64f5b2a1234567890abcdef1",
      "documentType": "TBM_ASSESSMENT",
      "documentSubtype": "PARTNER_COMPANY_SPECIALIZED",
      "authorName": "이전기",
      "jobTitle": "전기안전관리자",
      "tongPlace": {
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "name": "서울 아파트 건설현장",
        "address": "서울시 강남구..."
      },
      "partnerCompany": {
        "uuid": "550e8400-e29b-41d4-a716-446655440001",
        "companyName": "한국전기설비",
        "businessRegisterNumber": "987-65-43210",
        "specialtyField": "전기설비공사",
        "certificationLevel": "전문건설업",
        "safetyManager": "이전기"
      },
      "contractor": {
        "uuid": "550e8400-e29b-41d4-a716-446655440002",
        "companyName": "대한건설",
        "coordinationStatus": "ACTIVE",
        "safetyCoordinator": "김원청"
      },
      "approvalLine": {
        "uuid": "550e8400-e29b-41d4-a716-446655440003",
        "name": "협력사 전기공사 TBM 결재라인",
        "approvalItems": [...]
      },
      
      // Specialized Work Information
      "workingDay": "2024-08-28T00:00:00Z",
      "riskLevelMode": 2,
      "taskDescription": "아파트 지하1층 전기실 고압 배전반 설치\n- 22.9kV 고압 스위치기어 설치\n- 변압기 연결 케이블 포설\n- 접지 시스템 구축\n- 절연 검사 및 시운전",
      "riskFactor": "1. 고압전기(22.9kV) 취급 시 감전 위험\n2. 중량 장비(배전반 1.5톤) 이동 시 협착 위험\n3. 케이블 포설 시 화재 위험\n4. 밀폐공간(전기실) 작업 시 질식 위험\n5. 크레인 작업 시 충돌 위험",
      "safetyMeasure": "1. 절연용 보호구 완전 착용 (절연화, 절연장갑, 절연헬멧)\n2. 고압 작업 시 2인 1조 필수, 안전감시자 배치\n3. 소화기 2대 현장 상시 비치\n4. 밀폐공간 출입 전 산소농도 측정\n5. 크레인 작업 시 전용 신호수 배치\n6. Lock Out Tag Out (LOTO) 절차 준수",
      "etcDescription": "날씨: 흐림, 기온 23도, 습도 70%\n특별사항:\n- 오전 10시부터 정전작업 진행 (한전 협조)\n- 지하 작업으로 환기 장비 가동 필수\n- 인근 용접작업과 시간 조정 완료\n주의사항: 전기실 내부 온도 상승으로 열사병 예방 조치 필요",
      
      // Specialized Work Details
      "specialtyWork": {
        "tradeType": "전기설비공사",
        "workArea": "지하1층 전기실, 지하주차장 전기설비실",
        "equipmentUsed": [
          "22.9kV 고압 스위치기어",
          "1000kVA 변압기",
          "고압 케이블 22.9kV",
          "절연 측정기",
          "크레인 (5톤급)"
        ],
        "certificationRequired": [
          "전기기능장",
          "고압전기취급자 특별교육 수료",
          "밀폐공간 작업 허가",
          "크레인 신호수 자격증"
        ],
        "coordinationNeeded": [
          "원청 현장소장 (작업 승인)",
          "설비팀 (급수, 환기 시설)",
          "토목팀 (접지 시설)",
          "한국전력공사 (정전 협조)"
        ]
      },
      
      // Multi-Contractor Coordination
      "coordinationDetails": {
        "mainContractorNotified": true,
        "conflictingWorks": [
          "3층 용접작업 (화재 위험으로 시간 조정 필요)",
          "지하 급수공사 (작업 공간 겹침)"
        ],
        "sharedResources": [
          "타워크레인 (오전 10-12시 사용)",
          "지하주차장 진입로",
          "임시 전력 공급"
        ],
        "emergencyProcedures": "전기사고 시 즉시 전원 차단 후 원청 안전관리자(김원청, 010-1234-5678) 연락\n화재 시 전기실 전용 CO2 소화설비 작동 후 전체 대피"
      },
      
      // Risk Assessment Integration
      "riskAssessmentDocumentId": "64f5b2a1234567890abcdef2",
      "constructionTypes": [
        {
          "majorCategory": {
            "text": "전기설비공사",
            "subCategories": [
              {
                "text": "고압 배전설비",
                "riskFactorCategories": [
                  {
                    "text": "고압감전위험",
                    "riskLevel": "HIGH",
                    "constructionStartDate": "2024-08-28T09:00:00Z",
                    "constructionEndDate": "2024-08-28T17:00:00Z",
                    "riskCounterMeasureCategory": {
                      "text": "절연보호구 완전착용 및 LOTO 절차 준수"
                    }
                  }
                ]
              }
            ]
          }
        }
      ],
      
      // Specialized Notes
      "notes": [
        {
          "title": "한전 정전 협조 확인",
          "content": "10:00-12:00 정전 작업 한전과 협의 완료, 정전 30분 전 현장 전체 공지 예정",
          "priority": "HIGH",
          "category": "COORDINATION"
        },
        {
          "title": "절연 측정 장비 점검 완료",
          "content": "절연 측정기 교정 확인 (유효기간: 2024.12.31), 측정 준비 완료",
          "priority": "MEDIUM",
          "category": "TECHNICAL"
        }
      ],
      
      // Trade-Specific Near-Miss Events
      "aChaAccidents": [
        {
          "title": "케이블 접촉 아차사고",
          "description": "어제 타 현장에서 전력케이블 작업 중 충전부 근접으로 스파크 발생, 인명피해 없음",
          "preventiveMeasures": "1. 충전부 확인 절차 강화\n2. 절연 커버 완전 설치\n3. 작업 전 전원 차단 재확인",
          "reportedBy": "박전기",
          "tradeSpecific": true
        }
      ],
      
      // Visual Documentation
      "tbmImages": [
        {
          "url": "https://s3.private-bucket.com/partner-companies/partner_uuid/tbm/electrical_tbm_meeting.jpg",
          "filename": "electrical_tbm_meeting_20240828.jpg",
          "description": "전기공사 TBM 참석자 및 장비 점검",
          "metadata": {
            "location": "지하1층 전기실",
            "participants": 8,
            "specialEquipment": ["절연측정기", "절연보호구"]
          }
        },
        {
          "url": "https://s3.private-bucket.com/partner-companies/partner_uuid/tbm/safety_equipment_electrical.jpg",
          "filename": "safety_equipment_electrical.jpg",
          "description": "전기작업 전용 안전장비 착용 확인",
          "metadata": {
            "equipmentType": "전기작업용 절연보호구",
            "certificationCheck": true
          }
        }
      ],
      
      "createdAt": "2024-08-28T08:00:00Z",
      "updatedAt": "2024-08-28T08:00:00Z",
      "approvalState": "PENDING",
      "coordinationStatus": {
        "mainContractorNotified": true,
        "conflictResolved": true,
        "resourceAllocationConfirmed": true,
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
  "message": "잘못된 협력사 TBM 요청",
  "error": "Bad Request",
  "details": {
    "field": "specialtyWork",
    "reason": "전문공사 협력사는 전문분야 작업정보가 필수입니다"
  }
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "해당 현장에 대한 협력사 권한이 없습니다",
  "error": "Forbidden",
  "details": {
    "reason": "SITE_ACCESS_NOT_GRANTED",
    "partnershipStatus": "PENDING_APPROVAL",
    "note": "원청사 승인 후 TBM 작성 가능"
  }
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "작업 일정 충돌",
  "error": "Conflict",
  "details": {
    "conflictType": "RESOURCE_CONFLICT",
    "conflictingWork": "원청사 타워크레인 작업",
    "conflictTime": "10:00-12:00",
    "resolution": "원청 현장소장과 작업시간 조정 필요"
  }
}
```

## Business Logic Flow

### Partner Company TBM Creation Process
1. **Partnership Validation:** Verify partner company has active site access
2. **Main Contractor Coordination:** Check coordination status and agreements
3. **Specialty Work Validation:** Validate specialized work requirements
4. **Resource Conflict Check:** Identify and resolve resource conflicts
5. **Certification Verification:** Verify worker certifications for specialized work
6. **Safety Integration:** Integrate with site-wide safety management
7. **Document Generation:** Create specialized TBM document
8. **Coordination Notification:** Notify main contractor and related trades
9. **Approval Workflow:** Initialize partner company approval process

### Specialized Trade Categories

#### Electrical Work (전기설비공사)
- **High Voltage Systems:** 22.9kV distribution equipment installation
- **Power Distribution:** Low voltage panel and wiring installation
- **Emergency Systems:** Fire alarm and emergency lighting systems
- **Special Requirements:** Electrical safety certifications, LOTO procedures

#### Mechanical Systems (기계설비공사)
- **HVAC Installation:** Heating, ventilation, and air conditioning systems
- **Plumbing Systems:** Water supply and drainage systems
- **Fire Protection:** Sprinkler and fire suppression systems
- **Special Requirements:** Pressure vessel certifications, welding qualifications

#### Steel Structure (철골공사)
- **Structural Steel:** Building frame and structural elements
- **Architectural Steel:** Decorative and finishing steel work
- **Reinforcement Steel:** Rebar installation and placement
- **Special Requirements:** Structural welding certifications, rigging qualifications

#### Specialized Systems (특수설비)
- **Elevators:** Elevator installation and testing
- **Security Systems:** Access control and surveillance systems
- **Communication Systems:** Network and telecommunications infrastructure
- **Special Requirements:** Manufacturer certifications, specialized testing equipment

## Multi-Contractor Safety Coordination

### Coordination Requirements
- **Work Schedule Alignment:** Synchronize specialized work with main construction
- **Resource Sharing:** Coordinate use of cranes, power, and access routes
- **Safety Integration:** Align with site-wide emergency procedures
- **Communication Protocols:** Establish clear reporting and coordination procedures

### Emergency Procedures Integration
- **Trade-Specific Emergencies:** Electrical fires, pressure vessel failures, structural collapses
- **Unified Response:** Coordinate with site-wide emergency response plans
- **Communication Chains:** Clear escalation procedures to main contractor
- **Equipment Shutdown:** Coordinated shutdown procedures for specialized equipment

## Integration Points

### Related Endpoints
- `POST /documents/contractors/{contractorUUID}/tbm-assessments` - Main contractor TBM
- `GET /documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}` - View TBM details
- `POST /partner-companies/{partnerCompanyUUID}/coordination-agreements` - Safety coordination
- `GET /sites/{tongPlaceUUID}/resource-schedule` - Resource scheduling coordination

### Database Relations
- **MongoDB Collections:** TBMDocument, PartnerCoordinationDetails, SpecialtyWorkRequirements
- **MySQL Tables:** partner_companies, contractors, tong_places, approval_lines
- **Integration Tables:** site_resource_allocation, trade_coordination_matrix

### External Services
- **Coordination Service:** Multi-contractor work scheduling and resource allocation
- **Certification Service:** Worker certification verification for specialized work
- **Emergency Service:** Unified emergency response coordination
- **Compliance Service:** Trade-specific regulatory compliance verification

## Usage Example

### cURL Request (Multipart Form Data)
```bash
curl -X POST \
  'https://api.hyeonjang-tong.com/documents/partner-companies/550e8400-e29b-41d4-a716-446655440001/tbm-assessments' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'tongPlaceUUID=550e8400-e29b-41d4-a716-446655440000' \
  -F 'contractorUUID=550e8400-e29b-41d4-a716-446655440002' \
  -F 'approveLineUUID=550e8400-e29b-41d4-a716-446655440003' \
  -F 'workingDay=2024-08-28T00:00:00Z' \
  -F 'riskLevelMode=2' \
  -F 'taskDescription=아파트 지하1층 전기실 고압 배전반 설치' \
  -F 'riskFactor=고압전기 취급 시 감전 위험, 중량 장비 이동 시 협착 위험' \
  -F 'safetyMeasure=절연용 보호구 완전 착용, 2인 1조 작업, LOTO 절차 준수' \
  -F 'specialtyWork={"tradeType":"전기설비공사","workArea":"지하1층 전기실","equipmentUsed":["22.9kV 고압 스위치기어"],"certificationRequired":["전기기능장"]}' \
  -F 'coordinationDetails={"mainContractorNotified":true,"sharedResources":["타워크레인"]}' \
  -F 'tbm_images=@electrical_tbm_meeting.jpg'
```

### JavaScript/TypeScript with FormData
```typescript
const createPartnerTBMDocument = async (
  partnerCompanyUUID: string,
  tbmData: CreatePartnerCompanyTBMRequest,
  images?: File[]
) => {
  const formData = new FormData();
  
  // Add basic information
  formData.append('tongPlaceUUID', tbmData.tongPlaceUUID);
  if (tbmData.contractorUUID) {
    formData.append('contractorUUID', tbmData.contractorUUID);
  }
  formData.append('approveLineUUID', tbmData.approveLineUUID);
  formData.append('workingDay', tbmData.workingDay);
  formData.append('riskLevelMode', tbmData.riskLevelMode.toString());
  
  // Add specialized work content
  if (tbmData.taskDescription) {
    formData.append('taskDescription', tbmData.taskDescription);
  }
  if (tbmData.riskFactor) {
    formData.append('riskFactor', tbmData.riskFactor);
  }
  if (tbmData.safetyMeasure) {
    formData.append('safetyMeasure', tbmData.safetyMeasure);
  }
  
  // Add specialized work details
  if (tbmData.specialtyWork) {
    formData.append('specialtyWork', JSON.stringify(tbmData.specialtyWork));
  }
  
  // Add coordination details
  if (tbmData.coordinationDetails) {
    formData.append('coordinationDetails', JSON.stringify(tbmData.coordinationDetails));
  }
  
  // Add complex objects
  if (tbmData.notes) {
    formData.append('notes', JSON.stringify(tbmData.notes));
  }
  if (tbmData.aChaAccidents) {
    formData.append('aChaAccidents', JSON.stringify(tbmData.aChaAccidents));
  }
  
  // Add images
  if (images) {
    images.forEach(image => {
      formData.append('tbm_images', image);
    });
  }
  
  const response = await fetch(
    `/documents/partner-companies/${partnerCompanyUUID}/tbm-assessments`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      },
      body: formData
    }
  );

  if (!response.ok) {
    throw new Error(`Partner TBM creation failed: ${response.statusText}`);
  }

  return await response.json();
};

// Usage example for electrical contractor
try {
  const electricalTBM = await createPartnerTBMDocument(
    '550e8400-e29b-41d4-a716-446655440001',
    {
      tongPlaceUUID: '550e8400-e29b-41d4-a716-446655440000',
      contractorUUID: '550e8400-e29b-41d4-a716-446655440002',
      approveLineUUID: '550e8400-e29b-41d4-a716-446655440003',
      workingDay: '2024-08-28T00:00:00Z',
      riskLevelMode: 2,
      taskDescription: '지하1층 전기실 고압 배전반 설치',
      riskFactor: '고압전기 취급 시 감전 위험',
      safetyMeasure: '절연용 보호구 착용, LOTO 절차 준수',
      specialtyWork: {
        tradeType: '전기설비공사',
        workArea: '지하1층 전기실',
        equipmentUsed: ['22.9kV 고압 스위치기어', '절연측정기'],
        certificationRequired: ['전기기능장', '고압전기취급자 특별교육'],
        coordinationNeeded: ['원청 현장소장', '한국전력공사']
      },
      coordinationDetails: {
        mainContractorNotified: true,
        conflictingWorks: ['3층 용접작업'],
        sharedResources: ['타워크레인'],
        emergencyProcedures: '전기사고 시 즉시 전원 차단 후 원청 안전관리자 연락'
      }
    },
    [electricalTBMPhoto, safetyEquipmentPhoto]
  );
  
  console.log('Partner TBM created:', electricalTBM.data.tbmDocument._id);
  console.log('Coordination status:', electricalTBM.data.tbmDocument.coordinationStatus);
} catch (error) {
  console.error('Partner TBM creation failed:', error);
}
```

## Specialized Safety Requirements by Trade

### Electrical Work Safety Requirements
- **절연보호구:** Insulating protective equipment (helmet, gloves, boots)
- **LOTO 절차:** Lock Out Tag Out procedures for electrical safety
- **전기화재 대응:** Electrical fire response procedures
- **감전사고 응급처치:** Electric shock first aid procedures

### Mechanical Work Safety Requirements
- **압력용기 안전:** Pressure vessel safety procedures
- **용접안전:** Welding safety and fire prevention
- **중량물 취급:** Heavy equipment handling safety
- **밀폐공간 작업:** Confined space entry procedures

### Steel Work Safety Requirements
- **추락방지:** Fall protection for steel work
- **크레인 안전:** Crane operation safety
- **구조용접:** Structural welding safety
- **고소작업:** High-rise work procedures

---

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Document Status:** Active