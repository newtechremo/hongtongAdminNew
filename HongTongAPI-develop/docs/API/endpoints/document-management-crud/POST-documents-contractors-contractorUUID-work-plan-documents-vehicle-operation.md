# POST /documents/contractors/{contractorUUID}/work-plan-documents/vehicle-operation

**Create contractor vehicle work plans** - Creates contractor vehicle operation safety planning documents for specialized vehicle and equipment operations.

## Endpoint Information
- **Method:** POST
- **Path:** `/documents/contractors/{contractorUUID}/work-plan-documents/vehicle-operation`
- **Controller:** `DocumentsContractorsController.createContractorWorkPlanForVehicleOperationDocument`
- **Business Context:** Contractor vehicle operation safety planning for specialized construction vehicle and equipment operations

## Korean Construction Safety Compliance
This API is **essential** for compliance with 중대재해처벌법 (Serious Accidents Punishment Act) vehicle operation safety requirements:
- **차량 운행 안전계획:** Vehicle operation safety planning requirements
- **운전자 자격 관리:** Driver qualification and certification management
- **작업계획서 작성:** Work plan documentation for vehicle operations
- **안전점검표 관리:** Safety checklist management for vehicle operations

## Authentication & Authorization
- **Authentication Required:** Yes (JWT Token)
- **Guards Applied:**
  - `JWTUserGuard` - Valid JWT token required
  - `HealthStatusCheckGuard` - System health check
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based permissions
- **Required Roles:** OWNER, CO_OWNER, MANAGER, EQUIPMENT_MANAGER
- **Resource Access:** Contractor vehicle work plan creation permissions

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| contractorUUID | string (UUID) | Yes | Contractor unique identifier for work plan document ownership |

### Request Body (Multipart/Form-Data)
```typescript
interface CreateContractorVehicleWorkPlanRequest {
  // Basic Work Plan Information
  tongPlaceUUID: string;              // Construction site UUID
  approveLineUUID: string;            // Approval workflow line UUID
  partnerCompanyUUID?: string;        // Optional partner company UUID
  startDate: string;                  // Work plan period start (ISO date)
  endDate: string;                    // Work plan period end (ISO date)
  timeZone?: string;                  // Client timezone (IANA format)
  
  // Work Plan Details
  workingCategory: number;            // Work category type (enum)
  workingName: string;                // Work plan name/title
  workingPlace: string;               // Specific work location
  workerCount: number;                // Number of workers involved
  
  // Vehicle Operation Personnel
  operators: Array<{                 // Vehicle operators
    name: string;
    licenseNumber: string;            // Driver's license number
    licenseType: string;              // License type (대형, 특수 등)
    certificationLevel: string;       // Professional certification
    experienceYears: number;          // Years of experience
    medicalCheckDate: string;         // Latest medical examination
    safetyEducationDate: string;      // Latest safety education
    emergencyContact: {
      name: string;
      relationship: string;
      phoneNumber: string;
    };
  }>;
  
  flaggers: Array<{                   // Traffic flaggers/signal persons
    name: string;
    certificationNumber: string;      // Flagger certification
    certificationExpiry: string;      // Certification expiry date
    specialTraining: string[];        // Special training completed
    assignedArea: string;             // Assigned work area
    emergencyContact: {
      name: string;
      relationship: string;
      phoneNumber: string;
    };
  }>;
  
  // Preliminary Research
  preliminaryResearch?: {
    title: string;
    content: string;
    findings: Array<{
      category: string;
      description: string;
      riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
      mitigation: string;
    }>;
  };
  
  // Machine and Equipment Specifications
  machineEquipmentSpecifications?: {
    title: string;
    content: string;
    equipmentList: Array<{
      equipmentName: string;
      model: string;
      capacity: string;
      inspectionDate: string;
      certificationNumber: string;
      operatorRequired: string;
    }>;
  };
  
  // Safety Checklist
  workplaceSafetyCheckList: Array<{
    checkCategory: string;
    checkItems: Array<{
      itemName: string;
      checkStandard: string;
      isRequired: boolean;
      riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
    }>;
  }>;
  
  // Operating Path and Method
  operatingPathAndMethod?: {
    title: string;
    content: string;
    routePlanning: {
      startPoint: string;
      endPoint: string;
      alternativeRoutes: string[];
      hazardZones: string[];
      trafficControlPoints: string[];
    };
    operationMethod: {
      setupProcedure: string;
      operationSteps: string[];
      shutdownProcedure: string;
      emergencyProcedures: string[];
    };
  };
  
  // File Uploads (Multiple types)
  operator_certification_images?: Express.Multer.File[];       // Operator license/cert images
  operator_certificate_of_completion_images?: Express.Multer.File[]; // Training completion certs
  flagger_certification_images?: Express.Multer.File[];        // Flagger certification images
  flagger_certificate_of_completion_images?: Express.Multer.File[]; // Flagger training certs
  preliminary_research_files?: Express.Multer.File[];          // Research documents
  machine_equipment_specification_files?: Express.Multer.File[]; // Equipment spec documents
  operating_path_and_method_files?: Express.Multer.File[];     // Path/method diagrams
  attachments?: Express.Multer.File[];                         // Additional attachments
}
```

### Request Body Validation
- **tongPlaceUUID:** Valid UUID format, must exist and be accessible
- **approveLineUUID:** Valid UUID format, must exist for contractor
- **startDate/endDate:** Valid ISO dates, logical date range, future dates allowed
- **workingCategory:** Must be valid WorkPlanWorkingCategoryType enum
- **workingName:** Maximum 255 characters
- **workingPlace:** Maximum 255 characters
- **workerCount:** Positive integer
- **operators:** Minimum 1 operator required, complete certification information
- **flaggers:** Required for traffic-affecting operations
- **workplaceSafetyCheckList:** Minimum 1 category with check items
- **File uploads:** Various file type limits and size restrictions

### File Upload Requirements
- **operator_certification_images:** Max 5 files per operator, 10MB per file
- **preliminary_research_files:** Max 10 files, 20MB per file
- **machine_equipment_specification_files:** Max 15 files, 20MB per file
- **operating_path_and_method_files:** Max 10 files, 15MB per file
- **attachments:** Max 20 files, 100MB total
- **Supported formats:** PDF, JPG, JPEG, PNG, DOC, DOCX, XLS, XLSX

## Response Specification

### Success Response (201 Created)
```json
{
  "statusCode": 201,
  "message": "시공사 차량운행 작업계획서 생성 성공",
  "data": {
    "workPlanDocument": {
      "_id": "64f5b2a1234567890abcdef1",
      "documentType": "WORK_PLAN_VEHICLE_OPERATION",
      "documentNumber": "WP-VEH-2024-0828-001",
      "title": "아파트 건설현장 타워크레인 운행 작업계획서",
      
      // Basic Information
      "authorName": "김계획",
      "jobTitle": "장비관리팀장",
      "tongPlace": {
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "name": "서울 아파트 건설현장",
        "address": "서울시 강남구 테헤란로 123",
        "siteArea": "15,000㎡",
        "accessRoutes": ["테헤란로 진입", "뒷길 진입"]
      },
      "contractor": {
        "uuid": "550e8400-e29b-41d4-a716-446655440001",
        "companyName": "대한건설",
        "businessRegisterNumber": "123-45-67890",
        "equipmentManager": "김계획"
      },
      
      // Work Plan Details
      "workingCategory": 1,
      "workingCategoryName": "크레인 운행 작업",
      "workingName": "25층 아파트 건설용 타워크레인 운행 계획",
      "workingPlace": "서울시 강남구 테헤란로 123번지 건설현장 내부",
      "workerCount": 8,
      "startedAt": "2024-08-29T06:00:00Z",
      "endedAt": "2024-09-30T18:00:00Z",
      
      // Personnel Information
      "operators": [
        {
          "_id": "64f5b2a1234567890abcdef2",
          "name": "이크레인",
          "licenseNumber": "서울12-345678-90",
          "licenseType": "대형면허 + 건설기계조종사면허",
          "certificationLevel": "타워크레인 기능사",
          "experienceYears": 15,
          "medicalCheckDate": "2024-07-15T00:00:00Z",
          "safetyEducationDate": "2024-08-01T00:00:00Z",
          "emergencyContact": {
            "name": "이가족",
            "relationship": "배우자",
            "phoneNumber": "010-2345-6789"
          },
          "certificationImages": [
            {
              "type": "DRIVERS_LICENSE",
              "url": "https://s3.private.com/contractors/uuid/certs/drivers_license_001.jpg",
              "filename": "drivers_license_lee.jpg",
              "uploadedAt": "2024-08-28T10:00:00Z"
            },
            {
              "type": "CRANE_CERTIFICATION",
              "url": "https://s3.private.com/contractors/uuid/certs/crane_cert_001.jpg",
              "filename": "crane_certification_lee.jpg",
              "uploadedAt": "2024-08-28T10:00:00Z"
            }
          ]
        }
      ],
      
      "flaggers": [
        {
          "_id": "64f5b2a1234567890abcdef3",
          "name": "박신호",
          "certificationNumber": "FLAG-2024-001234",
          "certificationExpiry": "2025-08-28T00:00:00Z",
          "specialTraining": [
            "교통신호수 전문교육",
            "크레인작업 신호수 교육",
            "야간작업 안전교육"
          ],
          "assignedArea": "현장 진입로 및 타워크레인 작업 반경",
          "emergencyContact": {
            "name": "박가족",
            "relationship": "자녀",
            "phoneNumber": "010-3456-7890"
          },
          "certificationImages": [
            {
              "type": "FLAGGER_CERTIFICATION",
              "url": "https://s3.private.com/contractors/uuid/certs/flagger_cert_001.jpg",
              "filename": "flagger_certification_park.jpg",
              "uploadedAt": "2024-08-28T10:05:00Z"
            }
          ]
        }
      ],
      
      // Technical Documentation
      "preliminaryResearch": {
        "_id": "64f5b2a1234567890abcdef4",
        "title": "타워크레인 설치 및 운행을 위한 사전조사",
        "content": "현장 지반조건, 주변 건물 현황, 전력선 위치, 교통 상황 등에 대한 종합적인 사전조사를 실시하여 타워크레인 안전 운행을 위한 기초자료를 확보함",
        "findings": [
          {
            "category": "지반 안정성",
            "description": "현장 지반은 암반층으로 타워크레인 기초 설치에 적합함",
            "riskLevel": "LOW",
            "mitigation": "정기적인 기초 침하 점검 실시"
          },
          {
            "category": "전력선 근접",
            "description": "현장 동측 22.9kV 송전선로가 20m 거리에 위치",
            "riskLevel": "HIGH",
            "mitigation": "크레인 최대 반경을 15m로 제한, 절연 방호구 설치"
          }
        ],
        "attachedFiles": [
          {
            "url": "https://s3.private.com/contractors/uuid/research/site_survey_report.pdf",
            "filename": "현장조사보고서.pdf",
            "description": "종합 현장조사 보고서",
            "uploadedAt": "2024-08-28T10:10:00Z"
          }
        ]
      },
      
      "machineEquipmentSpecifications": {
        "_id": "64f5b2a1234567890abcdef5",
        "title": "타워크레인 및 관련 장비 제원",
        "content": "본 작업에 사용되는 타워크레인 및 관련 장비의 상세 제원과 성능, 안전장치 현황",
        "equipmentList": [
          {
            "equipmentName": "타워크레인",
            "model": "LIEBHERR 280EC-H 16",
            "capacity": "최대 16톤, 작업반경 20m에서 8톤",
            "inspectionDate": "2024-08-20T00:00:00Z",
            "certificationNumber": "KC-CRANE-2024-001",
            "operatorRequired": "타워크레인 기능사 이상"
          },
          {
            "equipmentName": "이동식크레인 (조립용)",
            "model": "TADANO GT-550E",
            "capacity": "55톤",
            "inspectionDate": "2024-08-25T00:00:00Z",
            "certificationNumber": "KC-MOBILE-2024-002",
            "operatorRequired": "이동식크레인 기능사"
          }
        ]
      },
      
      // Safety Checklist
      "workplaceSafetyCheckList": [
        {
          "_id": "64f5b2a1234567890abcdef6",
          "checkCategory": "크레인 운행 전 점검사항",
          "checkItems": [
            {
              "itemName": "크레인 기초부 점검",
              "checkStandard": "균열, 침하, 볼트 이완 상태 확인",
              "isRequired": true,
              "riskLevel": "HIGH"
            },
            {
              "itemName": "와이어로프 점검",
              "checkStandard": "마모, 단선, 킹크 상태 확인",
              "isRequired": true,
              "riskLevel": "HIGH"
            },
            {
              "itemName": "안전장치 점검",
              "checkStandard": "과부하방지장치, 상승한계장치 작동 확인",
              "isRequired": true,
              "riskLevel": "HIGH"
            }
          ]
        },
        {
          "_id": "64f5b2a1234567890abcdef7",
          "checkCategory": "작업 환경 안전점검",
          "checkItems": [
            {
              "itemName": "풍속 측정",
              "checkStandard": "풍속 13m/s 이하에서만 작업",
              "isRequired": true,
              "riskLevel": "HIGH"
            },
            {
              "itemName": "전력선 이격거리",
              "checkStandard": "22.9kV 전력선으로부터 6m 이상 이격",
              "isRequired": true,
              "riskLevel": "HIGH"
            }
          ]
        }
      ],
      
      "operatingPathAndMethod": {
        "_id": "64f5b2a1234567890abcdef8",
        "title": "타워크레인 운행 경로 및 방법",
        "content": "타워크레인 운행을 위한 상세한 경로 계획과 운행 방법, 비상시 대응절차",
        "routePlanning": {
          "startPoint": "현장 중앙부 타워크레인 기초",
          "endPoint": "작업 반경 내 모든 지점 (반경 65m)",
          "alternativeRoutes": [
            "강풍 시 저풍속 구역 우선 작업",
            "인접 건물 그림자 구역 회피 경로"
          ],
          "hazardZones": [
            "동측 전력선 근접 구역 (20m 이내)",
            "남측 기존 건물 근접 구역 (10m 이내)"
          ],
          "trafficControlPoints": [
            "현장 정문 진입로",
            "현장 내 차량 통행로",
            "보행자 통로"
          ]
        },
        "operationMethod": {
          "setupProcedure": "1. 일일점검 실시\n2. 기상 조건 확인\n3. 작업 구역 안전 확보\n4. 신호수 배치\n5. 통신 장비 점검",
          "operationSteps": [
            "작업 시작 전 전체 장비 점검",
            "신호수와 무전기 통신 확인",
            "화물 적재 및 고정 상태 확인",
            "운행 경로 장애물 확인",
            "정격하중 준수하여 운행"
          ],
          "shutdownProcedure": "1. 모든 화물 안전한 곳에 하역\n2. 크레인 훅 안전 위치로 이동\n3. 전원 차단 및 브레이크 설정\n4. 운행 일지 작성\n5. 다음날 작업 준비사항 점검",
          "emergencyProcedures": [
            "강풍 발생 시: 즉시 작업 중단, 크레인 고정",
            "정전 발생 시: 수동 브레이크 작동, 안전 확보",
            "장비 이상 시: 즉시 작업 중단, 전문가 점검",
            "사고 발생 시: 119 신고, 현장 통제, 응급처치"
          ]
        }
      },
      
      // Approval Information
      "approvalLine": {
        "uuid": "550e8400-e29b-41d4-a716-446655440003",
        "name": "시공사 작업계획서 결재라인",
        "approvalItems": [
          {
            "_id": "64f5b2a1234567890abcdef9",
            "approverProfile": {
              "uuid": "550e8400-e29b-41d4-a716-446655440004",
              "name": "김장비",
              "jobTitle": "장비관리팀장",
              "department": "안전관리부"
            },
            "approvalState": "PENDING",
            "approvedAt": null,
            "approverComments": null
          }
        ]
      },
      
      "createdAt": "2024-08-28T11:00:00Z",
      "updatedAt": "2024-08-28T11:00:00Z",
      "approvalState": "PENDING",
      "validityPeriod": {
        "startDate": "2024-08-29T06:00:00Z",
        "endDate": "2024-09-30T18:00:00Z"
      },
      "complianceStatus": {
        "personnelQualified": true,
        "equipmentCertified": true,
        "safetyPlanComplete": true,
        "legalRequirementsMet": true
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
  "message": "잘못된 작업계획서 요청",
  "error": "Bad Request",
  "details": {
    "field": "operators",
    "reason": "운전자 자격증명이 완전하지 않습니다",
    "missingItems": ["licenseNumber", "certificationLevel"]
  }
}
```

#### 413 Payload Too Large
```json
{
  "statusCode": 413,
  "message": "파일 크기 제한 초과",
  "error": "Payload Too Large",
  "details": {
    "maxTotalSize": "100MB",
    "actualSize": "125MB",
    "largestFiles": [
      {"filename": "equipment_manual.pdf", "size": "45MB"},
      {"filename": "site_drawings.pdf", "size": "38MB"}
    ]
  }
}
```

## Business Logic Flow

### Work Plan Creation Process
1. **Personnel Qualification Check:** Verify all operators and flaggers have valid certifications
2. **Equipment Certification Validation:** Confirm all equipment has current safety certifications
3. **Site Access Permission:** Verify contractor has authority for planned work location
4. **Safety Plan Review:** Validate completeness of safety measures and procedures
5. **File Upload Processing:** Upload and validate all certification and technical documents
6. **Conflict Detection:** Check for scheduling conflicts with other work plans
7. **Document Generation:** Create comprehensive work plan document
8. **Approval Workflow:** Initialize work plan approval process
9. **Stakeholder Notification:** Notify relevant parties of new work plan

### Work Plan Categories
- **크레인 운행 (Crane Operations):** Tower cranes, mobile cranes, specialty lifting
- **굴삭장비 (Excavation Equipment):** Excavators, bulldozers, earth-moving equipment  
- **운반장비 (Transport Equipment):** Dump trucks, concrete mixers, material transport
- **특수장비 (Special Equipment):** Piling equipment, tunneling machines, specialty tools

## Certification and Qualification Management

### Operator Requirements
- **운전면허증:** Valid driver's license appropriate for vehicle type
- **기능사 자격증:** Professional operator certification for specific equipment
- **특별교육 수료증:** Special safety training completion certificates
- **건강검진서:** Current medical examination certification
- **안전교육 이수증:** Current safety education completion

### Flagger Requirements  
- **교통신호수 자격증:** Traffic signal person certification
- **크레인신호수 자격:** Crane signal person qualification
- **특별교육 수료:** Special training for specific operations
- **의사소통 능력:** Communication skills verification

### Equipment Requirements
- **제작사 인증서:** Manufacturer certification documents
- **안전검사증명서:** Safety inspection certificates
- **보험가입증명서:** Equipment insurance documentation
- **정기점검기록:** Regular maintenance and inspection records

## Integration Points

### Related Endpoints
- `GET /documents/work-plan-documents/{tongPlaceUUID}/detail/{documentId}` - View work plan details
- `PATCH /documents/work-plan-documents/{documentId}/approval-state` - Update approval state
- `DELETE /documents/work-plan-documents/{tongPlaceUUID}/{documentId}` - Delete work plan
- `GET /documents/work-plan-documents/guide-data` - Get work plan templates

### Database Relations
- **MongoDB Collections:** WorkPlanForVehicleOperationDocument, OperatorCertification, SafetyChecklist
- **MySQL Tables:** contractors, tong_places, approval_lines, profiles
- **File Storage:** S3 private bucket for certifications and technical documents

### External Services
- **Certification Verification Service:** Verify operator licenses and certifications
- **Equipment Registry Service:** Check equipment certification status
- **Weather Service:** Weather condition monitoring for operations
- **Emergency Service:** Integration with emergency response systems

## Usage Example

### JavaScript/TypeScript with FormData
```typescript
const createVehicleWorkPlan = async (
  contractorUUID: string,
  workPlanData: CreateContractorVehicleWorkPlanRequest,
  files: {
    operatorCerts?: File[];
    flaggerCerts?: File[];
    researchFiles?: File[];
    equipmentSpecs?: File[];
    pathMethodFiles?: File[];
    attachments?: File[];
  }
) => {
  const formData = new FormData();
  
  // Basic information
  formData.append('tongPlaceUUID', workPlanData.tongPlaceUUID);
  formData.append('approveLineUUID', workPlanData.approveLineUUID);
  formData.append('startDate', workPlanData.startDate);
  formData.append('endDate', workPlanData.endDate);
  formData.append('workingCategory', workPlanData.workingCategory.toString());
  formData.append('workingName', workPlanData.workingName);
  formData.append('workingPlace', workPlanData.workingPlace);
  formData.append('workerCount', workPlanData.workerCount.toString());
  
  // Personnel data
  formData.append('operators', JSON.stringify(workPlanData.operators));
  formData.append('flaggers', JSON.stringify(workPlanData.flaggers));
  
  // Technical documentation
  if (workPlanData.preliminaryResearch) {
    formData.append('preliminaryResearch', JSON.stringify(workPlanData.preliminaryResearch));
  }
  if (workPlanData.machineEquipmentSpecifications) {
    formData.append('machineEquipmentSpecifications', JSON.stringify(workPlanData.machineEquipmentSpecifications));
  }
  formData.append('workplaceSafetyCheckList', JSON.stringify(workPlanData.workplaceSafetyCheckList));
  if (workPlanData.operatingPathAndMethod) {
    formData.append('operatingPathAndMethod', JSON.stringify(workPlanData.operatingPathAndMethod));
  }
  
  // File uploads
  if (files.operatorCerts) {
    files.operatorCerts.forEach(file => {
      formData.append('operator_certification_images', file);
    });
  }
  if (files.flaggerCerts) {
    files.flaggerCerts.forEach(file => {
      formData.append('flagger_certification_images', file);
    });
  }
  if (files.researchFiles) {
    files.researchFiles.forEach(file => {
      formData.append('preliminary_research_files', file);
    });
  }
  if (files.equipmentSpecs) {
    files.equipmentSpecs.forEach(file => {
      formData.append('machine_equipment_specification_files', file);
    });
  }
  if (files.pathMethodFiles) {
    files.pathMethodFiles.forEach(file => {
      formData.append('operating_path_and_method_files', file);
    });
  }
  if (files.attachments) {
    files.attachments.forEach(file => {
      formData.append('attachments', file);
    });
  }
  
  const response = await fetch(
    `/documents/contractors/${contractorUUID}/work-plan-documents/vehicle-operation`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      },
      body: formData
    }
  );

  if (!response.ok) {
    throw new Error(`Work plan creation failed: ${response.statusText}`);
  }

  return await response.json();
};

// Usage example for crane operation work plan
try {
  const craneWorkPlan = await createVehicleWorkPlan(
    '550e8400-e29b-41d4-a716-446655440001',
    {
      tongPlaceUUID: '550e8400-e29b-41d4-a716-446655440000',
      approveLineUUID: '550e8400-e29b-41d4-a716-446655440003',
      startDate: '2024-08-29T06:00:00Z',
      endDate: '2024-09-30T18:00:00Z',
      workingCategory: 1,
      workingName: '타워크레인 운행 작업계획',
      workingPlace: '서울시 강남구 테헤란로 123번지',
      workerCount: 8,
      operators: [
        {
          name: '이크레인',
          licenseNumber: '서울12-345678-90',
          licenseType: '대형면허 + 건설기계조종사면허',
          certificationLevel: '타워크레인 기능사',
          experienceYears: 15,
          medicalCheckDate: '2024-07-15T00:00:00Z',
          safetyEducationDate: '2024-08-01T00:00:00Z',
          emergencyContact: {
            name: '이가족',
            relationship: '배우자',
            phoneNumber: '010-2345-6789'
          }
        }
      ],
      flaggers: [
        {
          name: '박신호',
          certificationNumber: 'FLAG-2024-001234',
          certificationExpiry: '2025-08-28T00:00:00Z',
          specialTraining: ['교통신호수 전문교육', '크레인작업 신호수 교육'],
          assignedArea: '현장 진입로 및 타워크레인 작업 반경',
          emergencyContact: {
            name: '박가족',
            relationship: '자녀',
            phoneNumber: '010-3456-7890'
          }
        }
      ],
      workplaceSafetyCheckList: [
        {
          checkCategory: '크레인 운행 전 점검사항',
          checkItems: [
            {
              itemName: '크레인 기초부 점검',
              checkStandard: '균열, 침하, 볼트 이완 상태 확인',
              isRequired: true,
              riskLevel: 'HIGH' as const
            }
          ]
        }
      ]
    },
    {
      operatorCerts: [operatorLicenseFile, craneConfirmFile],
      flaggerCerts: [flaggerCertFile],
      researchFiles: [siteResearchReport],
      equipmentSpecs: [craneSpecFile],
      attachments: [siteLayoutDiagram]
    }
  );
  
  console.log('Vehicle work plan created:', craneWorkPlan.data.workPlanDocument._id);
  console.log('Approval state:', craneWorkPlan.data.workPlanDocument.approvalState);
} catch (error) {
  console.error('Work plan creation failed:', error);
}
```

## Safety and Compliance Considerations

### Legal Requirements
- **건설기술 진흥법:** Construction technology promotion act requirements
- **산업안전보건법:** Occupational safety and health act compliance  
- **도로교통법:** Road traffic law compliance for vehicle operations
- **중대재해처벌법:** Serious accidents punishment act compliance

### Documentation Standards
- **작업계획서 완성도:** Complete work plan documentation
- **자격증명 완비:** Complete qualification documentation
- **안전점검표 상세화:** Detailed safety checklist
- **비상절차 수립:** Emergency procedure establishment

### Quality Assurance
- **인력 자격 검증:** Personnel qualification verification
- **장비 인증 확인:** Equipment certification verification  
- **안전 계획 적정성:** Safety plan adequacy review
- **법적 요구사항 충족:** Legal requirement compliance check

---

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Document Status:** Active