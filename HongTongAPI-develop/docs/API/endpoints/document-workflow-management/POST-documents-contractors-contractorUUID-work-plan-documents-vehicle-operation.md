# POST /v1/documents/contractors/:contractorUUID/work-plan-documents/vehicle-operation - Create Contractor Vehicle Plans

## Overview
**Endpoint:** `POST /v1/documents/contractors/:contractorUUID/work-plan-documents/vehicle-operation`  
**Description:** Creates vehicle operation work plan documents for contractors, enabling comprehensive equipment planning and safety compliance  
**Version:** v1  
**Last Updated:** 2025-08-28

## Authentication & Authorization
- **Authentication Required:** Yes
- **Authorization:** JWT User Token with contractor access
- **Guard:** `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`
- **Access Control:** Contractor-specific role-based access (OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER)

## Request Parameters

### Path Parameters
| Parameter     | Type   | Required | Description                    |
|---------------|--------|----------|--------------------------------|
| contractorUUID| string | Yes      | UUID of the contractor company |

### Request Body
```json
{
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "workingDay": "2024-08-29",
  "vehicleOperationPlan": {
    "planTitle": "토목 굴착 작업 계획서",
    "operationDate": "2024-08-29T06:00:00Z",
    "shiftDuration": "8시간",
    "projectPhase": "기초공사",
    "estimatedCompletionTime": "2024-08-29T14:00:00Z",
    "vehicles": [
      {
        "vehicleId": "EXC-005",
        "vehicleType": "굴삭기",
        "model": "볼보 EC220E",
        "registrationNumber": "서울 바 5678",
        "fuelCapacity": "450L",
        "fuelLevel": "85%",
        "operator": {
          "name": "김굴삭",
          "employeeId": "EMP-001",
          "licenseNumber": "굴삭기운전기능사-789012",
          "licenseExpiryDate": "2026-06-30",
          "experienceYears": 7,
          "safetyTrainingDate": "2024-07-15",
          "contactNumber": "+82-10-1234-5678"
        },
        "maintenanceRecord": {
          "lastInspectionDate": "2024-08-25",
          "nextInspectionDate": "2024-09-25",
          "maintenanceStatus": "정상",
          "inspectionItems": [
            "엔진오일 교체",
            "유압오일 점검",
            "트랙 장력 조정",
            "버켓 마모상태 양호"
          ]
        },
        "workSpecifications": {
          "maxDiggingDepth": "6.5m",
          "maxReach": "9.8m",
          "bucketCapacity": "1.2㎥",
          "operatingWeight": "22톤"
        }
      },
      {
        "vehicleId": "DMP-008",
        "vehicleType": "덤프트럭",
        "model": "현대 마이티",
        "registrationNumber": "경기 다 9012",
        "fuelLevel": "70%",
        "operator": {
          "name": "이운송",
          "employeeId": "EMP-002",
          "licenseNumber": "대형면허-456789",
          "licenseExpiryDate": "2025-12-15",
          "experienceYears": 5,
          "safetyTrainingDate": "2024-07-20",
          "contactNumber": "+82-10-2345-6789"
        },
        "loadCapacity": "15톤",
        "trailerType": "일반적재함"
      }
    ],
    "workAreas": [
      {
        "areaId": "ZONE-D1",
        "areaName": "북측 기초 굴착 구역",
        "workType": "토공사",
        "coordinates": {
          "centerLatitude": 37.5642,
          "centerLongitude": 126.9883,
          "workRadius": 25
        },
        "soilConditions": {
          "soilType": "점토질 토양",
          "moisture": "중간",
          "hardness": "보통",
          "estimatedDiggingDifficulty": "보통"
        },
        "assignedVehicles": ["EXC-005"],
        "workSequence": [
          "표층 제거 (30cm)",
          "기초 레벨까지 굴착 (2.5m)",
          "사면 정리 작업",
          "배수로 설치"
        ],
        "estimatedWorkTime": "6시간",
        "safetyRequirements": [
          "굴착면 경사도 1:1.5 이하 유지",
          "굴착 깊이 2m 이상 시 사면보호공 설치",
          "작업반경 10m 내 출입통제",
          "신호수 1명 상시 배치"
        ]
      },
      {
        "areaId": "ZONE-D2",
        "areaName": "자재 반출 경로",
        "workType": "운반작업",
        "assignedVehicles": ["DMP-008"],
        "transportRoute": {
          "startPoint": "굴착 현장",
          "endPoint": "임시 적치장",
          "distance": "500m",
          "estimatedTripTime": "15분",
          "tripsPerDay": 20
        },
        "safetyRequirements": [
          "최대속도 15km/h",
          "보행자 통행로 확보",
          "후진 시 유도요원 배치",
          "적재물 낙하방지 조치"
        ]
      }
    ],
    "safetyMeasures": {
      "preWorkInspection": {
        "required": true,
        "checklistItems": [
          "차량 기능 점검",
          "연료 및 오일 상태",
          "안전장치 작동 확인",
          "운전자 상태 확인"
        ]
      },
      "personalProtectiveEquipment": [
        "안전모 (충격 흡수형)",
        "안전화 (정전기 방지)",
        "안전조끼 (야광 반사띠)",
        "보안경",
        "방진마스크"
      ],
      "emergencyProcedures": {
        "emergencyContacts": [
          {
            "role": "현장소장",
            "name": "박현장",
            "phone": "+82-10-1111-2222"
          },
          {
            "role": "안전관리자",
            "name": "최안전",
            "phone": "+82-10-3333-4444"
          }
        ],
        "firstAidLocation": "현장사무소 1층",
        "evacuationRoute": "서측 출입구 → 임시 대피소",
        "fireExtinguisherLocation": "각 차량 탑재 + 현장사무소"
      },
      "weatherConsiderations": {
        "minimumVisibility": "100m",
        "maximumWindSpeed": "15m/s",
        "rainyDayProcedures": [
          "배수상태 확인",
          "미끄럼 방지 조치",
          "작업 중단 기준 강우량 20mm/h"
        ]
      }
    },
    "qualityControlMeasures": {
      "excavationTolerance": "+/- 5cm",
      "compactionStandard": "95% 이상",
      "materialSpecification": "KS F 2312 기준",
      "testingSchedule": [
        {
          "testType": "다짐도 시험",
          "frequency": "500㎡당 1회",
          "standard": "KS F 2312"
        }
      ]
    }
  },
  "riskAssessment": {
    "identifiedRisks": [
      {
        "riskId": "RISK-001",
        "category": "장비운영",
        "riskDescription": "굴삭기 전복 위험",
        "riskLevel": "HIGH",
        "preventiveMeasures": [
          "작업반경 내 지반상태 사전조사",
          "경사면 작업 시 아웃리거 사용",
          "작업각도 제한 (좌우 45도 이내)"
        ],
        "emergencyResponse": "즉시 작업중단, 구조팀 호출"
      },
      {
        "riskId": "RISK-002",
        "category": "교통안전",
        "riskDescription": "덤프트럭 충돌사고",
        "riskLevel": "MEDIUM",
        "preventiveMeasures": [
          "운행경로 명확한 표시",
          "교차지점 신호수 배치",
          "차량 간 안전거리 유지"
        ]
      }
    ],
    "overallRiskLevel": "MEDIUM",
    "riskMitigationPlan": "위험요소별 예방조치 시행 및 상시 모니터링"
  },
  "attachments": [
    {
      "fileName": "굴삭기_점검표.pdf",
      "fileType": "application/pdf",
      "description": "일일 차량점검표"
    },
    {
      "fileName": "작업구역_평면도.dwg",
      "fileType": "application/dwg",
      "description": "작업구역 상세 평면도"
    }
  ]
}
```

### Example Request
```http
POST /v1/documents/contractors/456e7890-e89b-12d3-a456-426614174001/work-plan-documents/vehicle-operation
Authorization: Bearer <user_jwt_token>
Content-Type: application/json

{
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "workingDay": "2024-08-29",
  "vehicleOperationPlan": {
    "planTitle": "토목 굴착 작업 계획서",
    "operationDate": "2024-08-29T06:00:00Z",
    "shiftDuration": "8시간",
    "vehicles": [
      {
        "vehicleId": "EXC-005",
        "vehicleType": "굴삭기",
        "operator": {
          "name": "김굴삭",
          "licenseNumber": "굴삭기운전기능사-789012"
        }
      }
    ]
  }
}
```

## Response Format

### Success Response (201)
```json
{
  "document": {
    "_id": "66d4f8a7c1234567890abcde",
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "contractorUUID": "456e7890-e89b-12d3-a456-426614174001",
    "workingDay": "2024-08-29",
    "vehicleOperationPlan": {
      "planTitle": "토목 굴착 작업 계획서",
      "operationDate": "2024-08-29T06:00:00Z",
      "shiftDuration": "8시간",
      "projectPhase": "기초공사",
      "vehicles": [
        {
          "vehicleId": "EXC-005",
          "vehicleType": "굴삭기",
          "model": "볼보 EC220E",
          "registrationNumber": "서울 바 5678",
          "operator": {
            "name": "김굴삭",
            "employeeId": "EMP-001",
            "licenseNumber": "굴삭기운전기능사-789012",
            "licenseExpiryDate": "2026-06-30",
            "experienceYears": 7
          },
          "maintenanceRecord": {
            "lastInspectionDate": "2024-08-25",
            "maintenanceStatus": "정상"
          }
        }
      ],
      "workAreas": [
        {
          "areaId": "ZONE-D1",
          "areaName": "북측 기초 굴착 구역",
          "workType": "토공사",
          "assignedVehicles": ["EXC-005"],
          "estimatedWorkTime": "6시간"
        }
      ]
    },
    "approvalStatus": {
      "status": "PENDING",
      "submittedAt": "2024-08-28T17:30:00Z",
      "submittedBy": {
        "userUUID": "user-123e4567-e89b-12d3-a456-426614174007",
        "name": "김작업",
        "role": "CO_OWNER"
      }
    },
    "createdBy": {
      "userUUID": "user-123e4567-e89b-12d3-a456-426614174007",
      "name": "김작업",
      "role": "CO_OWNER",
      "contractorName": "대한건설"
    },
    "createdAt": "2024-08-28T17:30:00Z",
    "updatedAt": "2024-08-28T17:30:00Z",
    "documentNumber": "VOP-2024-0829-001"
  },
  "validation": {
    "validationStatus": "PASSED",
    "checkedItems": [
      "Vehicle operator licenses verified",
      "Maintenance records up to date",
      "Safety measures comprehensive",
      "Risk assessment complete"
    ],
    "warnings": [
      "Weather forecast shows possible rain - review weather procedures"
    ]
  },
  "nextSteps": {
    "approvalRequired": true,
    "approvalWorkflow": [
      {
        "step": 1,
        "role": "CONTRACTOR_MANAGER",
        "description": "Internal contractor review"
      },
      {
        "step": 2,
        "role": "SITE_SAFETY_MANAGER",
        "description": "Safety compliance verification"
      },
      {
        "step": 3,
        "role": "SITE_MANAGER",
        "description": "Final approval for operation"
      }
    ]
  }
}
```

### Error Responses

#### 400 Bad Request - Validation Error
```json
{
  "statusCode": 400,
  "message": "Vehicle operation plan validation failed",
  "error": "Bad Request",
  "details": {
    "validationErrors": [
      {
        "field": "vehicles[0].operator.licenseExpiryDate",
        "message": "Operator license has expired",
        "value": "2024-01-15",
        "requirement": "Valid license required"
      },
      {
        "field": "workAreas[0].safetyRequirements",
        "message": "Minimum safety requirements not met",
        "requirement": "At least 3 safety measures required"
      }
    ]
  }
}
```

#### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to create vehicle operation plans for this contractor",
  "error": "Forbidden",
  "details": {
    "contractorUUID": "456e7890-e89b-12d3-a456-426614174001",
    "requiredRole": "CO_OWNER",
    "userRole": "COMMON_MEMBER"
  }
}
```

#### 409 Conflict - Schedule Conflict
```json
{
  "statusCode": 409,
  "message": "Vehicle operation schedule conflict detected",
  "error": "Conflict",
  "details": {
    "conflictingVehicle": "EXC-005",
    "existingPlan": {
      "documentId": "66d4e8f5c1234567890abcde",
      "workingDay": "2024-08-29",
      "timeRange": "06:00-14:00"
    }
  }
}
```

## Business Logic & Features

### Document Creation Workflow
- **Template Integration:** Uses standardized templates for consistent documentation
- **Validation Pipeline:** Multi-stage validation for safety compliance and data integrity
- **Auto-numbering:** Automatic generation of unique document numbers
- **Attachment Management:** Support for technical drawings and inspection reports

### Vehicle & Operator Management
- **License Validation:** Real-time verification of operator licenses and certifications
- **Maintenance Tracking:** Integration with equipment maintenance schedules
- **Qualification Matching:** Ensures operators are qualified for specific equipment types
- **Performance History:** Tracks operator and equipment performance records

### Safety & Risk Management
- **Risk Assessment:** Comprehensive risk identification and mitigation planning
- **Safety Compliance:** Automated checking against Korean construction safety standards
- **Emergency Planning:** Mandatory emergency procedure documentation
- **Weather Integration:** Weather condition assessment and contingency planning

## Korean Construction Industry Context

### Regulatory Compliance
- **Construction Safety Management Act:** Full compliance with Korean safety regulations
- **Equipment Operation Standards:** Adherence to Korean equipment operation standards
- **Environmental Impact:** Integration with Korean environmental protection requirements
- **Labor Safety Standards:** Compliance with Korean occupational safety and health standards

### Industry Standards
- **KS Standards:** Alignment with Korean industrial standards for construction
- **Quality Control:** Implementation of Korean construction quality standards
- **Documentation Requirements:** Meets Korean project documentation standards
- **Insurance Compliance:** Integration with Korean construction insurance requirements

## Implementation Notes

### Data Validation
- **Schema Validation:** Comprehensive JSON schema validation for all input data
- **Business Rule Validation:** Custom validation rules for Korean construction industry
- **Cross-Reference Validation:** Verification against existing contractor and site data
- **Safety Standard Compliance:** Automated checking against safety requirements

### Document Processing
- **MongoDB Storage:** Flexible document storage with efficient indexing
- **File Attachment Handling:** Secure handling of technical drawings and reports
- **Version Control:** Document revision tracking and change management
- **Search Optimization:** Full-text search capabilities for document retrieval

## Usage Examples

### Basic Vehicle Plan Creation
```javascript
const createVehiclePlan = async (contractorUUID, planData) => {
  const response = await fetch(
    `/v1/documents/contractors/${contractorUUID}/work-plan-documents/vehicle-operation`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${userToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(planData)
    }
  );

  if (response.ok) {
    const result = await response.json();
    console.log('Vehicle operation plan created:', result.document.documentNumber);
    return result;
  } else {
    const error = await response.json();
    throw new Error(`Failed to create plan: ${error.message}`);
  }
};
```

### Complete Plan with Safety Measures
```javascript
const comprehensivePlan = {
  tongPlaceUUID: "123e4567-e89b-12d3-a456-426614174000",
  workingDay: "2024-08-30",
  vehicleOperationPlan: {
    planTitle: "기초공사 장비운영계획",
    operationDate: "2024-08-30T06:00:00Z",
    shiftDuration: "8시간",
    vehicles: [
      {
        vehicleId: "EXC-001",
        vehicleType: "굴삭기",
        model: "현대 HX380L",
        operator: {
          name: "김기사",
          licenseNumber: "굴삭기운전기능사-123456",
          licenseExpiryDate: "2026-12-31",
          experienceYears: 8
        },
        maintenanceRecord: {
          lastInspectionDate: "2024-08-28",
          maintenanceStatus: "정상"
        }
      }
    ],
    workAreas: [
      {
        areaId: "ZONE-A1",
        areaName: "남측 기초굴착",
        workType: "굴착공사",
        assignedVehicles: ["EXC-001"],
        safetyRequirements: [
          "작업반경 표시",
          "신호수 배치",
          "안전장비 착용"
        ]
      }
    ],
    safetyMeasures: {
      preWorkInspection: {
        required: true,
        checklistItems: [
          "차량 기능점검",
          "안전장치 확인",
          "연료상태 점검"
        ]
      },
      emergencyProcedures: {
        emergencyContacts: [
          {
            role: "현장소장",
            name: "박현장",
            phone: "+82-10-1234-5678"
          }
        ]
      }
    }
  },
  riskAssessment: {
    identifiedRisks: [
      {
        riskId: "RISK-001",
        category: "장비운영",
        riskDescription: "굴삭기 작업 중 지반 붕괴 위험",
        riskLevel: "HIGH",
        preventiveMeasures: [
          "지반조사 실시",
          "사면 보호공 설치",
          "작업 각도 제한"
        ]
      }
    ],
    overallRiskLevel: "MEDIUM"
  }
};

const result = await createVehiclePlan("456e7890-e89b-12d3-a456-426614174001", comprehensivePlan);
```

### Error Handling with Retry Logic
```javascript
const createPlanWithRetry = async (contractorUUID, planData, maxRetries = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await createVehiclePlan(contractorUUID, planData);
    } catch (error) {
      console.log(`Attempt ${attempt} failed:`, error.message);
      
      if (attempt === maxRetries) {
        throw new Error(`Failed to create plan after ${maxRetries} attempts: ${error.message}`);
      }
      
      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }
};
```

## Quality Assurance Features

### Validation Checks
- **Operator Qualification:** Verification of operator licenses and certifications
- **Equipment Status:** Maintenance record validation and inspection date checking
- **Safety Compliance:** Comprehensive safety measure requirement validation
- **Schedule Verification:** Conflict detection with existing equipment schedules

### Approval Workflow
- **Multi-Stage Approval:** Sequential approval by contractor, safety, and site managers
- **Conditional Approval:** Approval with conditions or required modifications
- **Automatic Routing:** Intelligent routing to appropriate approvers
- **Escalation Procedures:** Automatic escalation for overdue approvals

## Related APIs
- `GET /v1/documents/work-plan-documents/vehicle-operation/:tongPlaceUUID` - Get vehicle work plans
- `GET /v1/documents/work-plan-documents/guide-data` - Get work plan templates
- `PATCH /v1/documents/contractors/:contractorUUID/work-plan-documents/vehicle-operation/:documentId` - Update vehicle plan
- `GET /v1/contractors/:contractorUUID/vehicles` - Get contractor vehicle inventory

## Important Considerations

📋 **Documentation Standards:** All plans must meet Korean construction documentation standards and safety requirements.

🔍 **Quality Control:** Comprehensive validation ensures operator qualifications, equipment status, and safety compliance.

⚠️ **Safety Priority:** Vehicle operation plans prioritize worker safety and regulatory compliance above operational efficiency.

📱 **Mobile Integration:** Plans accessible via mobile apps for on-site supervisors and equipment operators.

🔄 **Workflow Integration:** Seamless integration with approval workflows and construction project management systems.