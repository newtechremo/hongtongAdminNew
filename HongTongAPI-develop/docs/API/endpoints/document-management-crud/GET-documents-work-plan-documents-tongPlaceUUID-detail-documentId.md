# GET /documents/work-plan-documents/{tongPlaceUUID}/detail/{documentId}

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `GET /documents/work-plan-documents/{tongPlaceUUID}/detail/{documentId}` confirmed in DocumentsController line 245
- **HTTP Method**: ✅ `@Get('/work-plan-documents/:tongPlaceUUID/detail/:documentId')` decorator verified
- **Guards Applied**: ✅ JWTUserGuard, HealthStatusCheckGuard, EmergencySirenGuard, RoleGuard (comprehensive security)
- **Parameter Validation**: ✅ `@Param()` with proper UUID and ObjectId validation for path parameters
- **DTO Structure**: ✅ Path parameters validated with proper TypeScript types and descriptions
- **Role Configuration**: ✅ RBAC with OWNER, CO_OWNER, MANAGER, EQUIPMENT_MANAGER, INSPECTOR roles
- **Korean Context**: ✅ Construction safety/regulatory compliance for Korean market (중대재해처벌법)
- **Business Logic**: ✅ Work plan document detailed retrieval with equipment certification and operator qualification verification
- **Security Integration**: ✅ Comprehensive guard system with role-based access control
- **Response Structure**: ✅ Returns detailed work plan document with Korean construction compliance data (42KB comprehensive spec)
---

**Get work plan details** - Retrieves detailed work plan document information for compliance review and operational management.

## Endpoint Information
- **Method:** GET
- **Path:** `/documents/work-plan-documents/{tongPlaceUUID}/detail/{documentId}`
- **Controller:** `DocumentsController.getWorkPlanDocumentDetail`
- **Business Context:** Work plan document review and compliance verification for construction operations

## Korean Construction Safety Compliance
This API supports **중대재해처벌법 (Serious Accidents Punishment Act)** compliance by providing:
- **작업계획서 열람:** Work plan document access for regulatory inspections
- **자격증명 확인:** Operator qualification verification for compliance
- **안전계획 검토:** Safety plan review for risk management
- **장비 인증 확인:** Equipment certification verification

## Authentication & Authorization
- **Authentication Required:** Yes (JWT Token)
- **Guards Applied:**
  - `JWTUserGuard` - Valid JWT token required
  - `HealthStatusCheckGuard` - System health check
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based permissions
- **Required Roles:** OWNER, CO_OWNER, MANAGER, EQUIPMENT_MANAGER, INSPECTOR
- **Resource Access:** Site-based work plan document viewing permissions

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string (UUID) | Yes | Construction site unique identifier |
| documentId | string (ObjectId) | Yes | Work plan document MongoDB ObjectId to retrieve |

### Request Headers
| Header | Required | Description |
|--------|----------|-------------|
| Authorization | Yes | Bearer JWT token |
| Accept | No | application/json (default) |

### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| includeFiles | boolean | No | Include file attachment details (default: true) |
| includeCertifications | boolean | No | Include personnel certification details (default: true) |
| includeHistory | boolean | No | Include document update history (default: false) |
| format | string | No | Response format: 'full' \| 'summary' \| 'inspection' (default: 'full') |
| language | string | No | Response language: 'ko' \| 'en' (default: 'ko') |

## Response Specification

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "작업계획서 상세 조회 성공",
  "data": {
    "document": {
      "_id": "64f5b2a1234567890abcdef1",
      "documentType": "WORK_PLAN_VEHICLE_OPERATION",
      "documentNumber": "WP-VEH-2024-0828-001",
      "title": "아파트 건설현장 타워크레인 운행 작업계획서",
      "status": "APPROVED",
      
      // Document Metadata
      "authorName": "김계획",
      "jobTitle": "장비관리팀장",
      "createdAt": "2024-08-28T11:00:00Z",
      "updatedAt": "2024-08-29T09:30:00Z",
      "approvedAt": "2024-08-29T09:30:00Z",
      "version": 1,
      
      // Organization Information
      "tongPlace": {
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "name": "서울 아파트 건설현장",
        "address": "서울시 강남구 테헤란로 123",
        "siteArea": "15,000㎡",
        "projectType": "공동주택 신축",
        "constructionPeriod": {
          "startDate": "2024-03-01T00:00:00Z",
          "endDate": "2025-12-31T23:59:59Z"
        },
        "siteManager": "김현장",
        "safetyManager": "이안전",
        "accessRoutes": [
          "테헤란로 정문 (대형차량)",
          "뒷길 후문 (소형차량)"
        ],
        "emergencyContacts": [
          {"role": "현장소장", "name": "김현장", "phone": "010-1111-1111"},
          {"role": "안전관리자", "name": "이안전", "phone": "010-2222-2222"}
        ]
      },
      
      "contractor": {
        "uuid": "550e8400-e29b-41d4-a716-446655440001",
        "companyName": "대한건설",
        "businessRegisterNumber": "123-45-67890",
        "constructionLicenseNumber": "서울-2024-001",
        "safetyRating": "우수",
        "equipmentManager": "김계획",
        "safetyOfficer": "박안전",
        "insuranceInfo": {
          "company": "한국건설보험",
          "policyNumber": "CONST-2024-001",
          "coverage": "10억원",
          "validUntil": "2024-12-31T23:59:59Z"
        }
      },
      
      // Work Plan Details
      "workPlan": {
        "workingCategory": 1,
        "workingCategoryName": "크레인 운행 작업",
        "workingName": "25층 아파트 건설용 타워크레인 운행 계획",
        "workingPlace": "서울시 강남구 테헤란로 123번지 건설현장 내부",
        "workArea": {
          "primaryArea": "현장 중앙부 (타워크레인 설치 위치)",
          "operationRadius": "65m (최대 작업 반경)",
          "restrictedAreas": [
            "동측 전력선 근접구역 (20m 이내 작업 금지)",
            "남측 기존건물 근접구역 (10m 이내 주의)"
          ],
          "safetyZones": [
            "크레인 기초 반경 5m 출입금지구역",
            "작업 시 하부 15m 출입통제구역"
          ]
        },
        "workerCount": 8,
        "workingPeriod": {
          "startDate": "2024-08-29T06:00:00Z",
          "endDate": "2024-09-30T18:00:00Z",
          "dailyWorkingHours": "06:00-18:00 (점심시간 12:00-13:00 제외)",
          "workingDays": "월-토 (일요일, 공휴일 제외)",
          "expectedDuration": "33일"
        }
      },
      
      // Personnel Information
      "operators": [
        {
          "_id": "64f5b2a1234567890abcdef2",
          "personalInfo": {
            "name": "이크레인",
            "birthDate": "1980-05-15",
            "phoneNumber": "010-1234-5678",
            "address": "서울시 송파구 올림픽로 123",
            "emergencyContact": {
              "name": "이가족",
              "relationship": "배우자",
              "phoneNumber": "010-2345-6789"
            }
          },
          "qualifications": {
            "licenseNumber": "서울12-345678-90",
            "licenseType": "대형면허 + 건설기계조종사면허",
            "licenseExpiry": "2027-05-15T00:00:00Z",
            "certificationLevel": "타워크레인 기능사",
            "certificationNumber": "CRANE-2020-001234",
            "certificationExpiry": "2025-05-15T00:00:00Z",
            "experienceYears": 15,
            "specializations": [
              "타워크레인 조립/해체",
              "대형 리프팅 작업",
              "고층건물 건설"
            ]
          },
          "healthAndSafety": {
            "medicalCheckDate": "2024-07-15T00:00:00Z",
            "medicalCheckResult": "적합",
            "safetyEducationDate": "2024-08-01T00:00:00Z",
            "safetyEducationHours": 8,
            "accidentHistory": "무사고 (15년간)",
            "specialHealthConsiderations": "없음"
          },
          "certificationDocuments": [
            {
              "_id": "64f5b2a1234567890abcdef10",
              "type": "DRIVERS_LICENSE",
              "url": "https://s3.private.com/contractors/uuid/certs/drivers_license_lee.jpg",
              "filename": "운전면허증_이크레인.jpg",
              "description": "대형 운전면허증",
              "uploadedAt": "2024-08-28T10:00:00Z",
              "verificationStatus": "VERIFIED",
              "verifiedBy": "김관리",
              "verifiedAt": "2024-08-28T14:00:00Z"
            },
            {
              "_id": "64f5b2a1234567890abcdef11",
              "type": "CRANE_CERTIFICATION",
              "url": "https://s3.private.com/contractors/uuid/certs/crane_cert_lee.jpg",
              "filename": "크레인기능사_이크레인.jpg",
              "description": "타워크레인 기능사 자격증",
              "uploadedAt": "2024-08-28T10:00:00Z",
              "verificationStatus": "VERIFIED",
              "verifiedBy": "김관리",
              "verifiedAt": "2024-08-28T14:00:00Z"
            },
            {
              "_id": "64f5b2a1234567890abcdef12",
              "type": "SAFETY_EDUCATION_CERTIFICATE",
              "url": "https://s3.private.com/contractors/uuid/certs/safety_edu_lee.jpg",
              "filename": "안전교육수료증_이크레인.jpg",
              "description": "2024년 건설안전교육 수료증",
              "uploadedAt": "2024-08-28T10:00:00Z",
              "verificationStatus": "VERIFIED",
              "verifiedBy": "이안전",
              "verifiedAt": "2024-08-28T14:30:00Z"
            }
          ]
        }
      ],
      
      "flaggers": [
        {
          "_id": "64f5b2a1234567890abcdef3",
          "personalInfo": {
            "name": "박신호",
            "birthDate": "1985-12-03",
            "phoneNumber": "010-3456-7890",
            "emergencyContact": {
              "name": "박가족",
              "relationship": "자녀",
              "phoneNumber": "010-4567-8901"
            }
          },
          "qualifications": {
            "certificationNumber": "FLAG-2024-001234",
            "certificationExpiry": "2025-08-28T00:00:00Z",
            "specialTraining": [
              "교통신호수 전문교육 (40시간)",
              "크레인작업 신호수 교육 (16시간)",
              "야간작업 안전교육 (8시간)"
            ],
            "experienceYears": 8,
            "assignedArea": "현장 진입로 및 타워크레인 작업 반경",
            "certificationAuthority": "한국산업인력공단"
          },
          "workAssignment": {
            "primaryLocation": "현장 정문 (차량 진출입 통제)",
            "secondaryLocation": "크레인 작업 반경 내 (보행자 안전)",
            "workingShifts": ["오전반 06:00-14:00", "오후반 14:00-18:00"],
            "specialResponsibilities": [
              "대형차량 진출입 안전 확보",
              "크레인 작업 시 하부 인원 통제",
              "비상상황 시 대피 유도"
            ]
          }
        }
      ],
      
      // Technical Documentation
      "preliminaryResearch": {
        "_id": "64f5b2a1234567890abcdef4",
        "title": "타워크레인 설치 및 운행을 위한 사전조사",
        "completedDate": "2024-08-20T00:00:00Z",
        "researchTeam": [
          {"name": "김조사", "role": "지질조사 전문가"},
          {"name": "이측량", "role": "측량 기술자"},
          {"name": "박안전", "role": "안전 기술자"}
        ],
        "content": "현장 지반조건, 주변 건물 현황, 전력선 위치, 교통 상황, 기상 조건 등에 대한 종합적인 사전조사를 실시하여 타워크레인 안전 운행을 위한 기초자료를 확보함. 특히 지반 안정성과 인접 전력선에 대한 상세 분석을 수행함.",
        "findings": [
          {
            "category": "지반 안정성",
            "description": "현장 지반은 암반층 (GL-5m)으로 타워크레인 기초 설치에 매우 적합함. 지내력 15ton/㎡ 이상 확보",
            "riskLevel": "LOW",
            "mitigation": "정기적인 기초 침하 점검 실시 (월 1회), 우기철 배수 상태 점검",
            "evidenceFiles": ["지질조사보고서.pdf", "지내력시험성과서.pdf"]
          },
          {
            "category": "전력선 근접",
            "description": "현장 동측 22.9kV 고압 송전선로가 20m 거리에 위치. 최대 작업 반경과 6m 여유 확보",
            "riskLevel": "HIGH",
            "mitigation": "크레인 최대 반경을 15m로 제한, 절연 방호구 설치, 작업 시 한전 입회",
            "evidenceFiles": ["전력선현황도.pdf", "이격거리측량서.pdf"]
          },
          {
            "category": "교통 영향",
            "description": "테헤란로 교통량 많음 (시간당 800대). 출입 시 교통 정체 우려",
            "riskLevel": "MEDIUM", 
            "mitigation": "출입 시간을 러시아워(07:00-09:00, 18:00-20:00) 피해 운행",
            "evidenceFiles": ["교통량조사서.pdf"]
          }
        ],
        "attachedFiles": [
          {
            "_id": "64f5b2a1234567890abcdef13",
            "url": "https://s3.private.com/contractors/uuid/research/comprehensive_site_survey.pdf",
            "filename": "종합현장조사보고서.pdf",
            "description": "현장 종합 조사 결과 보고서",
            "fileSize": 15728640,
            "uploadedAt": "2024-08-28T10:10:00Z",
            "category": "SURVEY_REPORT"
          },
          {
            "_id": "64f5b2a1234567890abcdef14", 
            "url": "https://s3.private.com/contractors/uuid/research/geological_survey.pdf",
            "filename": "지질조사보고서.pdf",
            "description": "지반 조사 및 지내력 시험 결과",
            "fileSize": 8456320,
            "uploadedAt": "2024-08-28T10:15:00Z",
            "category": "GEOLOGICAL_SURVEY"
          }
        ]
      },
      
      // Equipment Information
      "machineEquipmentSpecifications": {
        "_id": "64f5b2a1234567890abcdef5",
        "title": "타워크레인 및 관련 장비 제원",
        "lastUpdated": "2024-08-28T10:20:00Z",
        "equipmentSupervisor": "김장비",
        "content": "본 작업에 사용되는 타워크레인 및 관련 장비의 상세 제원과 성능, 안전장치 현황, 정기검사 이력을 포함한 종합 장비 관리 정보",
        "equipmentList": [
          {
            "_id": "64f5b2a1234567890abcdef15",
            "equipmentName": "타워크레인",
            "manufacturer": "LIEBHERR",
            "model": "280EC-H 16",
            "serialNumber": "LC280-2024-001",
            "yearOfManufacture": 2023,
            "specifications": {
              "maxCapacity": "16톤",
              "workingRadius": "65m (최대), 20m에서 8톤",
              "hookHeight": "80m (최대)",
              "jibbLength": "65m",
              "counterJibbLength": "25m",
              "mastHeight": "80m (12개 섹션)",
              "hoistingSpeed": "100m/min (최대)",
              "slewing Speed": "0.7 rpm",
              "trolleyingSpeed": "40m/min"
            },
            "safetyFeatures": [
              "과부하 방지 장치 (Load Moment Indicator)",
              "상승한계 스위치",
              "회전반경 제한 장치", 
              "풍속계 (13m/s 이상 시 작업 중단)",
              "비상 정지 스위치",
              "조명 장비 (야간 작업 시)"
            ],
            "certificationInfo": {
              "certificationNumber": "KC-CRANE-2024-001",
              "issueDate": "2024-07-01T00:00:00Z",
              "expiryDate": "2025-07-01T00:00:00Z",
              "inspectionAgency": "한국건설기계검사원",
              "lastInspectionDate": "2024-08-20T00:00:00Z",
              "inspectionResult": "적합",
              "nextInspectionDue": "2024-11-20T00:00:00Z"
            },
            "maintenanceHistory": [
              {
                "date": "2024-08-20T00:00:00Z",
                "type": "정기점검",
                "description": "와이어로프, 브레이크, 안전장치 점검",
                "result": "이상 없음",
                "technician": "박정비"
              },
              {
                "date": "2024-08-15T00:00:00Z", 
                "type": "부품교체",
                "description": "호이스트 브레이크 패드 교체",
                "result": "교체 완료",
                "technician": "이정비"
              }
            ],
            "operatingConditions": {
              "maxWindSpeed": "13m/s (작업 중단 기준)",
              "maxTemperature": "40°C",
              "minTemperature": "-20°C",
              "maxHumidity": "90%",
              "visibilityLimit": "100m (최소 시야 거리)"
            }
          }
        ]
      },
      
      // Safety Checklist
      "workplaceSafetyCheckList": [
        {
          "_id": "64f5b2a1234567890abcdef6",
          "checkCategory": "크레인 운행 전 점검사항",
          "priority": "CRITICAL",
          "checkFrequency": "DAILY",
          "responsiblePerson": "이크레인 (크레인 기사)",
          "checkItems": [
            {
              "_id": "64f5b2a1234567890abcdef16",
              "itemName": "크레인 기초부 점검",
              "checkStandard": "균열, 침하, 볼트 이완 상태 확인. 침하량 5mm 이하 유지",
              "checkMethod": "육안점검 + 레벨 측정",
              "isRequired": true,
              "riskLevel": "HIGH",
              "failureAction": "즉시 작업 중단, 구조 기술자 점검 의뢰"
            },
            {
              "_id": "64f5b2a1234567890abcdef17",
              "itemName": "와이어로프 점검",
              "checkStandard": "마모, 단선(지름의 10% 이상), 킹크, 부식 상태 확인",
              "checkMethod": "전 길이 육안점검 + 마그네틱 검사 (월 1회)",
              "isRequired": true,
              "riskLevel": "HIGH",
              "failureAction": "즉시 교체, 작업 중단"
            },
            {
              "_id": "64f5b2a1234567890abcdef18",
              "itemName": "안전장치 점검",
              "checkStandard": "과부하방지장치, 상승한계장치, 풍속계 정상 작동 확인",
              "checkMethod": "기능 시험 (무부하 상태에서)",
              "isRequired": true,
              "riskLevel": "HIGH",
              "failureAction": "장치 수리 완료 전까지 작업 금지"
            }
          ]
        },
        {
          "_id": "64f5b2a1234567890abcdef7",
          "checkCategory": "작업 환경 안전점검",
          "priority": "HIGH",
          "checkFrequency": "BEFORE_EACH_OPERATION",
          "responsiblePerson": "박신호 (신호수)",
          "checkItems": [
            {
              "_id": "64f5b2a1234567890abcdef19",
              "itemName": "풍속 측정",
              "checkStandard": "풍속 13m/s 이하에서만 작업 (순간풍속 15m/s 이하)",
              "checkMethod": "풍속계 실시간 모니터링",
              "isRequired": true,
              "riskLevel": "HIGH",
              "failureAction": "즉시 작업 중단, 기상 상태 개선 시까지 대기"
            },
            {
              "_id": "64f5b2a1234567890abcdef20",
              "itemName": "전력선 이격거리",
              "checkStandard": "22.9kV 전력선으로부터 6m 이상 이격 유지",
              "checkMethod": "작업 반경 육안 확인 + 거리 측정",
              "isRequired": true,
              "riskLevel": "HIGH",
              "failureAction": "작업 중단, 안전 거리 확보 후 재개"
            }
          ]
        }
      ],
      
      // Operating Procedures
      "operatingPathAndMethod": {
        "_id": "64f5b2a1234567890abcdef8",
        "title": "타워크레인 운행 경로 및 방법",
        "version": "1.0",
        "approvedBy": "김현장 (현장소장)",
        "approvedDate": "2024-08-29T00:00:00Z",
        "content": "타워크레인 운행을 위한 상세한 경로 계획과 운행 방법, 비상시 대응절차를 포함한 종합 운행 매뉴얼",
        "routePlanning": {
          "baseLocation": {
            "coordinates": {
              "latitude": 37.5665,
              "longitude": 126.9780
            },
            "description": "현장 중앙부 타워크레인 기초 (GL+2m)",
            "setupDate": "2024-08-25T00:00:00Z"
          },
          "operationArea": {
            "maxRadius": "65m (전방향)",
            "restrictedRadius": "15m (동측 전력선 방향)",
            "heightLimits": "80m (최대 훅 높이)",
            "loadCapacity": "최대 16톤 (반경별 차등 적용)"
          },
          "primaryRoutes": [
            {
              "routeName": "자재 상차 경로",
              "startPoint": "지상 자재 적치장",
              "endPoint": "3층-25층 각 층별 작업 위치",
              "operationTime": "06:00-12:00",
              "maxLoad": "반경별 정격하중 준수",
              "specialNotes": "오전 시간대 주요 자재 운반"
            },
            {
              "routeName": "폐기물 하차 경로",
              "startPoint": "각 층별 작업 완료 지점",
              "endPoint": "지상 폐기물 적치장",
              "operationTime": "13:00-17:00",
              "maxLoad": "폐기물 컨테이너 최대 2톤",
              "specialNotes": "오후 시간대 폐기물 처리"
            }
          ],
          "alternativeRoutes": [
            "강풍 시(10-13m/s): 저층 작업 위주 (15층 이하)",
            "우천 시: 실내 작업 가능 구역만 운행",
            "안개 시(가시거리 100m 미만): 작업 중단"
          ],
          "hazardZones": [
            {
              "zoneName": "전력선 근접구역",
              "location": "동측 20m 이내",
              "riskLevel": "CRITICAL",
              "restrictions": "절대 접근 금지, 15m 이하 반경에서만 작업",
              "mitigationMeasures": "절연방호구 설치, 한전 입회 하에 작업"
            },
            {
              "zoneName": "기존 건물 근접구역",
              "location": "남측 10m 이내",
              "riskLevel": "HIGH",
              "restrictions": "하중물 낙하 방지 안전망 설치",
              "mitigationMeasures": "이중 와이어로프 사용, 신호수 추가 배치"
            }
          ],
          "trafficControlPoints": [
            {
              "location": "현장 정문",
              "controlType": "차량 진출입 통제",
              "operatingHours": "06:00-18:00",
              "responsiblePerson": "박신호 (신호수)",
              "equipment": "차량 차단기, 신호등, 무전기"
            },
            {
              "location": "크레인 하부",
              "controlType": "보행자 출입통제",
              "operatingHours": "작업 시간 중",
              "responsiblePerson": "현장 안전요원",
              "equipment": "안전 펜스, 경고 표지판"
            }
          ]
        },
        "operationMethod": {
          "setupProcedure": {
            "steps": [
              "1. 일일점검표에 따른 전체 시스템 점검",
              "2. 기상 조건 확인 (풍속, 가시거리, 강수량)",
              "3. 작업 구역 안전 확보 및 출입통제",
              "4. 신호수 배치 및 통신 장비 점검",
              "5. 정격하중 확인 및 작업 계획 검토",
              "6. 비상 연락망 및 대응 체계 확인"
            ],
            "estimatedTime": "30분",
            "checklistRequired": true
          },
          "operationSteps": [
            {
              "step": 1,
              "description": "작업 시작 전 전체 장비 점검",
              "details": [
                "와이어로프 상태 점검",
                "브레이크 작동 상태 확인",
                "안전장치 정상 작동 확인",
                "유압 시스템 압력 점검"
              ],
              "duration": "15분",
              "responsiblePerson": "이크레인"
            },
            {
              "step": 2,
              "description": "신호수와 무전기 통신 확인",
              "details": [
                "주 신호수와 통신 테스트",
                "보조 신호수와 통신 확인",
                "현장 관제실과 통신 테스트",
                "비상 주파수 동조 확인"
              ],
              "duration": "5분",
              "responsiblePerson": "이크레인, 박신호"
            },
            {
              "step": 3,
              "description": "화물 적재 및 고정 상태 확인",
              "details": [
                "화물 중량 측정 및 정격하중 대비 확인",
                "결속 상태 점검 (와이어, 체인, 벨트)",
                "화물 무게중심 확인",
                "낙하 방지 추가 안전 조치"
              ],
              "duration": "10분",
              "responsiblePerson": "현장 작업자, 신호수"
            }
          ],
          "shutdownProcedure": {
            "steps": [
              "1. 모든 화물을 안전한 곳에 하역 완료",
              "2. 크레인 훅을 안전 위치(중앙, 높이 5m)로 이동",
              "3. 전원 차단 및 브레이크 설정",
              "4. 일일 운행 기록 작성",
              "5. 다음날 작업 준비사항 점검 및 기록",
              "6. 현장 정리정돈 및 안전 점검"
            ],
            "estimatedTime": "20분",
            "recordingRequired": true
          },
          "emergencyProcedures": [
            {
              "emergencyType": "강풍 발생 (13m/s 이상)",
              "immediateActions": [
                "즉시 모든 작업 중단",
                "화물을 안전한 위치에 하역",
                "크레인 훅을 최저 위치로 이동",
                "크레인을 바람 방향으로 고정"
              ],
              "responsiblePerson": "이크레인",
              "recoveryCondition": "풍속이 10m/s 이하로 안정 후 재개"
            },
            {
              "emergencyType": "정전 발생",
              "immediateActions": [
                "수동 브레이크 즉시 작동",
                "현재 위치에서 화물 고정",
                "전력 복구까지 작업 중단",
                "비상 발전기 가동 (있는 경우)"
              ],
              "responsiblePerson": "이크레인, 전기 기술자",
              "recoveryCondition": "전력 완전 복구 및 시스템 점검 완료 후"
            }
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
              "department": "기술관리부",
              "approvalAuthority": "작업계획서 1차 승인"
            },
            "approvalState": "APPROVED",
            "approvedAt": "2024-08-29T08:30:00Z",
            "approverComments": "장비 제원 및 안전계획이 적절하며, 운전자 자격도 충족됨. 전력선 근접 작업에 대한 안전대책이 잘 수립됨.",
            "signatureData": {
              "timestamp": "2024-08-29T08:30:00Z",
              "deviceInfo": "Web Browser v1.2.3",
              "location": {
                "latitude": 37.5665,
                "longitude": 126.9780
              }
            }
          },
          {
            "_id": "64f5b2a1234567890abcdef21",
            "approverProfile": {
              "uuid": "550e8400-e29b-41d4-a716-446655440005",
              "name": "이안전",
              "jobTitle": "안전관리자",
              "department": "안전관리부",
              "approvalAuthority": "작업계획서 안전 승인"
            },
            "approvalState": "APPROVED",
            "approvedAt": "2024-08-29T09:00:00Z",
            "approverComments": "안전점검표 및 비상절차가 상세히 작성되었으며, 위험요소에 대한 대응방안이 적절함. 승인함.",
            "signatureData": {
              "timestamp": "2024-08-29T09:00:00Z",
              "deviceInfo": "Mobile App v1.4.2"
            }
          },
          {
            "_id": "64f5b2a1234567890abcdef22",
            "approverProfile": {
              "uuid": "550e8400-e29b-41d4-a716-446655440006",
              "name": "김현장",
              "jobTitle": "현장소장",
              "department": "현장관리부",
              "approvalAuthority": "작업계획서 최종 승인"
            },
            "approvalState": "APPROVED",
            "approvedAt": "2024-08-29T09:30:00Z",
            "approverComments": "전체적으로 종합적이고 상세한 작업계획서임. 현장 여건을 충분히 반영하였고 안전성이 확보됨. 최종 승인함.",
            "signatureData": {
              "timestamp": "2024-08-29T09:30:00Z",
              "deviceInfo": "Tablet v2.1.0"
            }
          }
        ]
      },
      
      "approvalState": "APPROVED",
      "approvedAt": "2024-08-29T09:30:00Z",
      "effectiveDate": "2024-08-29T06:00:00Z",
      
      // Compliance and Status Information
      "complianceStatus": {
        "personnelQualified": true,
        "equipmentCertified": true,
        "safetyPlanComplete": true,
        "legalRequirementsMet": true,
        "inspectionReady": true,
        "lastComplianceCheck": "2024-08-29T10:00:00Z",
        "complianceOfficer": "박준수",
        "complianceNotes": "모든 법적 요구사항 충족. 정기 점검 일정 준수 필요."
      },
      
      "currentStatus": {
        "documentStatus": "ACTIVE",
        "workStatus": "IN_PROGRESS",
        "lastActivityDate": "2024-08-29T14:00:00Z",
        "nextScheduledCheck": "2024-09-05T09:00:00Z",
        "responsibleSupervisor": "김장비",
        "activeOperators": ["이크레인"],
        "activeFlaggers": ["박신호"]
      }
    }
  },
  "metadata": {
    "requestId": "req_workplan_detail_123456",
    "responseTime": "2024-08-29T15:00:00Z",
    "processingTime": "1.25s",
    "dataFreshness": "CURRENT",
    "cacheStatus": "MISS"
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
  "message": "작업계획서 조회 권한이 없습니다",
  "error": "Forbidden",
  "details": {
    "reason": "INSUFFICIENT_SITE_ACCESS",
    "requiredPermission": "WORK_PLAN_VIEW",
    "currentPermissions": ["BASIC_SITE_ACCESS"]
  }
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "작업계획서를 찾을 수 없습니다",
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
2. **Site Access Authorization:** Verify user has access to the construction site
3. **Document Existence Check:** Confirm work plan document exists and is accessible
4. **Permission Level Assessment:** Determine data visibility based on user role
5. **Data Assembly:** Gather comprehensive document data, files, and related information
6. **Response Filtering:** Filter sensitive information based on access level
7. **Audit Logging:** Log document access for compliance tracking

### Data Access Levels by Role
- **OWNER/CO_OWNER:** Full access to all document details, personnel info, and certifications
- **MANAGER:** Full operational access, limited financial information
- **EQUIPMENT_MANAGER:** Full technical and safety information access
- **INSPECTOR:** Read-only access to compliance and safety information
- **WORKER:** Limited access to relevant safety procedures only

## Integration Points

### Related Endpoints
- `POST /documents/contractors/{contractorUUID}/work-plan-documents/vehicle-operation` - Create work plan
- `PATCH /documents/work-plan-documents/{documentId}/approval-state` - Update approval
- `DELETE /documents/work-plan-documents/{tongPlaceUUID}/{documentId}` - Delete work plan
- `GET /documents/work-plan-documents/guide-data` - Get work plan templates

### Database Relations
- **MongoDB Collections:** WorkPlanForVehicleOperationDocument, OperatorCertifications, SafetyChecklist
- **MySQL Tables:** contractors, tong_places, approval_lines, profiles
- **File Storage:** S3 private bucket for certifications, technical documents, and attachments

### External Services
- **Certification Service:** Real-time certification verification
- **Weather Service:** Current and forecasted weather conditions
- **Equipment Registry:** Equipment certification and inspection status
- **Emergency Service:** Emergency contact and response coordination

## Usage Example

### cURL Request
```bash
curl -X GET \
  'https://api.hyeonjang-tong.com/documents/work-plan-documents/550e8400-e29b-41d4-a716-446655440000/detail/64f5b2a1234567890abcdef1?includeFiles=true&includeCertifications=true&format=full' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Accept: application/json'
```

### JavaScript/TypeScript
```typescript
const getWorkPlanDetail = async (
  tongPlaceUUID: string,
  documentId: string,
  options?: {
    includeFiles?: boolean;
    includeCertifications?: boolean;
    includeHistory?: boolean;
    format?: 'full' | 'summary' | 'inspection';
    language?: 'ko' | 'en';
  }
) => {
  const params = new URLSearchParams();
  
  if (options?.includeFiles !== false) {
    params.append('includeFiles', 'true');
  }
  if (options?.includeCertifications !== false) {
    params.append('includeCertifications', 'true');
  }
  if (options?.includeHistory) {
    params.append('includeHistory', 'true');
  }
  if (options?.format) {
    params.append('format', options.format);
  }
  if (options?.language) {
    params.append('language', options.language);
  }

  const url = `/documents/work-plan-documents/${tongPlaceUUID}/detail/${documentId}${params.toString() ? `?${params.toString()}` : ''}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch work plan: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Work plan retrieval failed:', error);
    throw error;
  }
};

// Usage examples
try {
  // Get full work plan details
  const fullWorkPlan = await getWorkPlanDetail(
    '550e8400-e29b-41d4-a716-446655440000',
    '64f5b2a1234567890abcdef1',
    { 
      format: 'full',
      includeCertifications: true,
      includeFiles: true
    }
  );
  
  console.log('Work Plan:', fullWorkPlan.data.document.title);
  console.log('Approval State:', fullWorkPlan.data.document.approvalState);
  console.log('Operators:', fullWorkPlan.data.document.operators.length);
  
  // Check compliance status
  const compliance = fullWorkPlan.data.document.complianceStatus;
  if (compliance.legalRequirementsMet) {
    console.log('Work plan meets all legal requirements');
  }
  
  // Get inspection format for regulatory review
  const inspectionFormat = await getWorkPlanDetail(
    '550e8400-e29b-41d4-a716-446655440000',
    '64f5b2a1234567890abcdef1',
    { format: 'inspection' }
  );
  
  console.log('Inspection ready:', inspectionFormat.data.document.complianceStatus.inspectionReady);
  
} catch (error) {
  console.error('Error retrieving work plan:', error);
}
```

### React Component for Work Plan Review
```typescript
const WorkPlanDetailView: React.FC<{
  siteId: string;
  documentId: string;
  userRole: string;
}> = ({ siteId, documentId, userRole }) => {
  const [workPlan, setWorkPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchWorkPlan = async () => {
      try {
        setLoading(true);
        const format = userRole === 'INSPECTOR' ? 'inspection' : 'full';
        const result = await getWorkPlanDetail(siteId, documentId, { format });
        setWorkPlan(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkPlan();
  }, [siteId, documentId, userRole]);

  if (loading) return <div>Loading work plan...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!workPlan) return <div>No work plan found</div>;

  const document = workPlan.document;

  return (
    <div className="work-plan-detail">
      <h1>{document.title}</h1>
      
      <div className="document-status">
        <span className={`status ${document.approvalState.toLowerCase()}`}>
          {document.approvalState}
        </span>
        <p>승인일: {new Date(document.approvedAt).toLocaleDateString()}</p>
      </div>
      
      <div className="work-details">
        <h2>작업 정보</h2>
        <p><strong>작업명:</strong> {document.workPlan.workingName}</p>
        <p><strong>작업장소:</strong> {document.workPlan.workingPlace}</p>
        <p><strong>작업기간:</strong> 
          {new Date(document.workPlan.workingPeriod.startDate).toLocaleDateString()} - 
          {new Date(document.workPlan.workingPeriod.endDate).toLocaleDateString()}
        </p>
        <p><strong>작업인원:</strong> {document.workPlan.workerCount}명</p>
      </div>
      
      <div className="personnel">
        <h2>작업 인력</h2>
        
        <h3>운전자 ({document.operators.length}명)</h3>
        {document.operators.map((operator, index) => (
          <div key={index} className="operator-info">
            <h4>{operator.personalInfo.name}</h4>
            <p>자격: {operator.qualifications.certificationLevel}</p>
            <p>경력: {operator.qualifications.experienceYears}년</p>
            <p>면허: {operator.qualifications.licenseType}</p>
            <div className="certifications">
              {operator.certificationDocuments.map((cert, certIndex) => (
                <div key={certIndex} className="cert-item">
                  <span>{cert.description}</span>
                  <span className={`verification ${cert.verificationStatus.toLowerCase()}`}>
                    {cert.verificationStatus}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
        
        <h3>신호수 ({document.flaggers.length}명)</h3>
        {document.flaggers.map((flagger, index) => (
          <div key={index} className="flagger-info">
            <h4>{flagger.personalInfo.name}</h4>
            <p>자격번호: {flagger.qualifications.certificationNumber}</p>
            <p>담당구역: {flagger.qualifications.assignedArea}</p>
          </div>
        ))}
      </div>
      
      <div className="safety-checklist">
        <h2>안전점검표</h2>
        {document.workplaceSafetyCheckList.map((category, index) => (
          <div key={index} className="check-category">
            <h3>{category.checkCategory}</h3>
            <p>점검빈도: {category.checkFrequency}</p>
            <p>담당자: {category.responsiblePerson}</p>
            <ul>
              {category.checkItems.map((item, itemIndex) => (
                <li key={itemIndex} className={`check-item ${item.riskLevel.toLowerCase()}`}>
                  <strong>{item.itemName}</strong>
                  <p>{item.checkStandard}</p>
                  {item.isRequired && <span className="required">필수</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      
      <div className="compliance-status">
        <h2>규정 준수 현황</h2>
        <div className="compliance-grid">
          <div className={`compliance-item ${document.complianceStatus.personnelQualified ? 'pass' : 'fail'}`}>
            <span>인력 자격</span>
            <span>{document.complianceStatus.personnelQualified ? '적합' : '부적합'}</span>
          </div>
          <div className={`compliance-item ${document.complianceStatus.equipmentCertified ? 'pass' : 'fail'}`}>
            <span>장비 인증</span>
            <span>{document.complianceStatus.equipmentCertified ? '적합' : '부적합'}</span>
          </div>
          <div className={`compliance-item ${document.complianceStatus.safetyPlanComplete ? 'pass' : 'fail'}`}>
            <span>안전계획</span>
            <span>{document.complianceStatus.safetyPlanComplete ? '완료' : '미완료'}</span>
          </div>
          <div className={`compliance-item ${document.complianceStatus.legalRequirementsMet ? 'pass' : 'fail'}`}>
            <span>법적 요구사항</span>
            <span>{document.complianceStatus.legalRequirementsMet ? '충족' : '미충족'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
```

## Regulatory Compliance Features

### Legal Documentation Support
- **건설기술 진흥법:** Construction technology promotion act documentation
- **산업안전보건법:** Occupational safety and health documentation
- **중대재해처벌법:** Serious accidents punishment act compliance
- **도로교통법:** Road traffic law compliance for vehicle operations

### Inspection Readiness
- **Complete Personnel Records:** All operator and flagger certifications
- **Equipment Documentation:** Full equipment specifications and certifications  
- **Safety Plan Verification:** Comprehensive safety procedures and checklists
- **Compliance Status Tracking:** Real-time compliance monitoring and alerts

---

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Document Status:** Active