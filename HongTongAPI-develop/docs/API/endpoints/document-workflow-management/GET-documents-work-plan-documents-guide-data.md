# GET /v1/documents/work-plan-documents/guide-data - Get Work Plan Templates

## Overview
**Endpoint:** `GET /v1/documents/work-plan-documents/guide-data`  
**Description:** Retrieves template data and standardized guidelines for creating work plan documents, supporting consistent documentation across construction projects  
**Version:** v1  
**Last Updated:** 2025-08-28

## Authentication & Authorization
- **Authentication Required:** Yes
- **Authorization:** JWT User Token
- **Guard:** `JWTUserGuard`, `EmergencySirenGuard`
- **Minimum Role:** Any authenticated user

## Request Parameters

### Query Parameters
| Parameter | Type   | Required | Description                              |
|-----------|--------|----------|------------------------------------------|
| category  | string | Yes      | Template category to retrieve            |

### Available Categories
- `vehicle-operation` - Vehicle operation plan templates
- `safety-measures` - Safety procedure templates  
- `risk-assessment` - Risk assessment templates
- `equipment-checklist` - Equipment inspection templates
- `emergency-procedures` - Emergency response templates
- `quality-control` - Quality control templates

### Example Request
```http
GET /v1/documents/work-plan-documents/guide-data?category=vehicle-operation
Authorization: Bearer <user_jwt_token>
```

## Response Format

### Success Response (200) - Vehicle Operation Category
```json
{
  "vehicle-operation": {
    "planStructure": {
      "basicInformation": {
        "planTitle": {
          "type": "string",
          "required": true,
          "maxLength": 100,
          "description": "작업계획서 제목",
          "examples": [
            "굴삭기 토공사 작업계획서",
            "크레인 철골공사 작업계획서",
            "덤프트럭 자재운반 작업계획서"
          ]
        },
        "operationDate": {
          "type": "datetime",
          "required": true,
          "format": "ISO8601",
          "description": "작업 예정일시"
        },
        "shiftDuration": {
          "type": "string",
          "required": true,
          "options": ["4시간", "6시간", "8시간", "10시간"],
          "description": "작업 시간"
        },
        "projectPhase": {
          "type": "string",
          "required": false,
          "options": ["준비공사", "기초공사", "골조공사", "마감공사", "정리공사"],
          "description": "프로젝트 단계"
        }
      },
      "vehicleSpecifications": {
        "vehicleId": {
          "type": "string",
          "required": true,
          "pattern": "^[A-Z]{3}-\\d{3}$",
          "description": "장비 식별번호 (예: EXC-001)"
        },
        "vehicleType": {
          "type": "string",
          "required": true,
          "options": [
            "굴삭기",
            "덤프트럭",
            "크레인",
            "로더",
            "불도저",
            "그레이더",
            "롤러",
            "펌프카",
            "믹서트럭"
          ],
          "description": "장비 유형"
        },
        "model": {
          "type": "string",
          "required": true,
          "description": "장비 모델명"
        },
        "registrationNumber": {
          "type": "string",
          "required": true,
          "pattern": "^[가-힣]{2}\\s[가-힣]\\s\\d{4}$",
          "description": "차량 등록번호"
        }
      },
      "operatorRequirements": {
        "name": {
          "type": "string",
          "required": true,
          "description": "조작자 성명"
        },
        "licenseNumber": {
          "type": "string",
          "required": true,
          "description": "면허/자격증 번호"
        },
        "licenseExpiryDate": {
          "type": "date",
          "required": true,
          "description": "면허/자격증 만료일"
        },
        "experienceYears": {
          "type": "number",
          "required": true,
          "minimum": 1,
          "description": "경력 연수"
        },
        "requiredCertifications": {
          "굴삭기": ["굴삭기운전기능사", "건설기계조종사면허"],
          "크레인": ["크레인운전기능사", "이동식크레인운전기능사"],
          "덤프트럭": ["대형면허", "화물운송자격증"],
          "로더": ["로더운전기능사", "건설기계조종사면허"]
        }
      }
    },
    "workAreaTemplates": {
      "standardAreas": [
        {
          "areaType": "굴착구역",
          "defaultSafetyMeasures": [
            "굴착면 경사도 1:1.5 이하 유지",
            "굴착 깊이 2m 이상 시 사면보호공 설치",
            "작업반경 내 출입통제",
            "신호수 1명 상시 배치"
          ],
          "requiredEquipment": ["안전표지판", "차단바", "경광등"],
          "minimumSafetyDistance": "10m"
        },
        {
          "areaType": "자재운반구역",
          "defaultSafetyMeasures": [
            "운반경로 명확한 표시",
            "최대속도 제한 (현장 내 15km/h)",
            "교차지점 신호수 배치",
            "적재물 낙하방지 조치"
          ],
          "requiredEquipment": ["경로표지판", "속도제한표지", "반사경"],
          "trafficRules": ["우측통행", "보행자 우선", "후진 시 유도요원 필수"]
        },
        {
          "areaType": "크레인작업구역",
          "defaultSafetyMeasures": [
            "작업반경 표시 및 출입통제",
            "인양물 하부 출입금지",
            "크레인 전도방지 조치",
            "날씨 조건 확인 (풍속 10m/s 이하)"
          ],
          "requiredEquipment": ["차단펜스", "경고표지", "아웃리거패드"],
          "weatherLimitations": {
            "maxWindSpeed": "10m/s",
            "visibilityMinimum": "100m"
          }
        }
      ]
    },
    "safetyTemplates": {
      "preWorkInspection": {
        "required": true,
        "standardChecklistItems": [
          "엔진오일 레벨 확인",
          "냉각수 레벨 확인",
          "유압오일 레벨 및 누유 점검",
          "연료 잔량 확인",
          "타이어/트랙 상태 점검",
          "브레이크 작동 확인",
          "조향장치 작동 확인",
          "경광등 및 경보장치 작동 확인",
          "안전장치 (ROPS, FOPS) 점검",
          "작업장치 (버켓, 붐, 암) 점검"
        ]
      },
      "personalProtectiveEquipment": {
        "mandatory": [
          "안전모 (충격흡수형)",
          "안전화 (정전기방지)",
          "안전조끼 (야광반사띠)",
          "보안경",
          "보호장갑"
        ],
        "conditional": [
          {
            "condition": "소음 70dB 초과 작업",
            "equipment": "귀마개 또는 방음헬멧"
          },
          {
            "condition": "분진 발생 작업",
            "equipment": "방진마스크"
          },
          {
            "condition": "용접 작업",
            "equipment": "용접면, 가죽장갑"
          }
        ]
      },
      "emergencyProcedures": {
        "contacts": {
          "structure": [
            {
              "role": "현장소장",
              "priority": 1,
              "responsibilities": ["전체 현장 안전관리", "비상상황 총괄지휘"]
            },
            {
              "role": "안전관리자",
              "priority": 2,
              "responsibilities": ["안전사고 초기대응", "응급처치 실시"]
            },
            {
              "role": "장비관리자",
              "priority": 3,
              "responsibilities": ["장비 비상정지", "장비 안전점검"]
            }
          ]
        },
        "responseSteps": [
          "1. 즉시 작업 중단 및 위험구역 격리",
          "2. 부상자 발생 시 응급처치 실시",
          "3. 관련 책임자에게 즉시 보고",
          "4. 119 신고 (필요시)",
          "5. 사고 현장 보존",
          "6. 사고보고서 작성"
        ]
      }
    },
    "riskAssessmentTemplates": {
      "commonRisks": [
        {
          "category": "장비운영",
          "risks": [
            {
              "riskDescription": "굴삭기 전복",
              "riskLevel": "HIGH",
              "causes": ["경사지 작업", "지반불량", "과도한 작업반경"],
              "preventiveMeasures": [
                "지반 상태 사전 확인",
                "작업 각도 제한",
                "아웃리거 사용"
              ]
            },
            {
              "riskDescription": "크레인 붕괴",
              "riskLevel": "CRITICAL",
              "causes": ["과적재", "강풍", "지반침하"],
              "preventiveMeasures": [
                "정격하중 준수",
                "기상조건 확인",
                "지반보강"
              ]
            }
          ]
        },
        {
          "category": "교통안전",
          "risks": [
            {
              "riskDescription": "차량 충돌",
              "riskLevel": "MEDIUM",
              "causes": ["시야불량", "속도과다", "신호체계 미비"],
              "preventiveMeasures": [
                "교통정리요원 배치",
                "속도제한 표지 설치",
                "반사경 설치"
              ]
            }
          ]
        }
      ],
      "riskLevels": {
        "CRITICAL": {
          "description": "생명에 직접적 위험",
          "color": "#FF0000",
          "requiredActions": ["즉시 작업 중단", "특별 안전조치", "관리자 승인 필요"]
        },
        "HIGH": {
          "description": "중대한 부상 가능",
          "color": "#FF8000",
          "requiredActions": ["강화된 안전조치", "상시 모니터링"]
        },
        "MEDIUM": {
          "description": "경미한 부상 가능",
          "color": "#FFFF00",
          "requiredActions": ["표준 안전조치", "정기 점검"]
        },
        "LOW": {
          "description": "부상 위험 낮음",
          "color": "#00FF00",
          "requiredActions": ["기본 안전수칙 준수"]
        }
      }
    },
    "qualityControlTemplates": {
      "excavationWork": {
        "tolerances": {
          "depth": "+/- 5cm",
          "width": "+/- 10cm",
          "slope": "+/- 1도"
        },
        "compactionStandards": {
          "subgrade": "95% 이상 (KS F 2312 기준)",
          "backfill": "90% 이상 (KS F 2312 기준)"
        },
        "testingFrequency": {
          "compactionTest": "500㎡ 당 1회",
          "soilTest": "1000㎡ 당 1회"
        }
      },
      "liftingWork": {
        "safetyFactors": {
          "workingLoad": "정격하중의 80% 이하",
          "proofLoad": "정격하중의 125%"
        },
        "inspectionItems": [
          "와이어로프 마모상태",
          "후크 변형 여부",
          "브레이크 작동상태",
          "리미트스위치 작동"
        ]
      }
    },
    "documentation": {
      "requiredAttachments": [
        {
          "type": "차량점검표",
          "format": ["PDF", "JPG", "PNG"],
          "description": "일일 장비점검 결과"
        },
        {
          "type": "작업구역도면",
          "format": ["DWG", "PDF", "JPG"],
          "description": "작업구역 평면도 및 단면도"
        },
        {
          "type": "안전교육확인서",
          "format": ["PDF"],
          "description": "작업자 안전교육 이수 확인"
        },
        {
          "type": "기상정보",
          "format": ["PDF", "TXT"],
          "description": "작업일 기상예보 정보"
        }
      ],
      "reportingRequirements": {
        "daily": ["작업일보", "장비가동현황", "안전점검결과"],
        "weekly": ["주간작업보고서", "장비정비현황"],
        "monthly": ["월간안전보고서", "장비성능평가서"]
      }
    }
  }
}
```

### Success Response (200) - Safety Measures Category
```json
{
  "safety-measures": {
    "personalSafety": {
      "protectiveEquipment": {
        "head": {
          "equipment": "안전모",
          "standard": "KCS 57 40 05",
          "requirements": ["충격흡수형", "턱끈 착용", "정기교체 (2년)"]
        },
        "eyes": {
          "equipment": "보안경",
          "standard": "KS G 2801",
          "requirements": ["김서림 방지", "측면보호", "UV차단"]
        },
        "feet": {
          "equipment": "안전화",
          "standard": "KS G 3020",
          "requirements": ["정전기방지", "관통방지", "미끄럼방지"]
        },
        "body": {
          "equipment": "안전조끼",
          "standard": "KS K 0850",
          "requirements": ["야광반사띠", "형광색상", "통기성"]
        }
      }
    },
    "siteSafety": {
      "signage": {
        "warning": {
          "types": ["위험", "주의", "금지", "지시"],
          "placement": "위험구역 5m 이내",
          "visibility": "야간 조명 또는 반사재 필수"
        },
        "traffic": {
          "types": ["속도제한", "진입금지", "우회로", "정지선"],
          "standard": "도로교통법 시행규칙"
        }
      },
      "barriers": {
        "types": ["안전펜스", "차단바", "안전망", "보호패드"],
        "specifications": {
          "height": "1.2m 이상",
          "color": "주황색 또는 적색",
          "visibility": "반사띠 부착"
        }
      }
    }
  }
}
```

### Error Responses

#### 400 Bad Request - Invalid Category
```json
{
  "statusCode": 400,
  "message": "Invalid category parameter",
  "error": "Bad Request",
  "details": {
    "providedCategory": "invalid-category",
    "availableCategories": [
      "vehicle-operation",
      "safety-measures",
      "risk-assessment",
      "equipment-checklist",
      "emergency-procedures",
      "quality-control"
    ]
  }
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized. Valid authentication token required",
  "error": "Unauthorized"
}
```

## Business Logic & Features

### Template Management
- **Standardized Templates:** Pre-defined templates for consistent documentation
- **Category-based Organization:** Logical grouping of template data by purpose
- **Validation Rules:** Built-in validation schemas for data integrity
- **Customization Support:** Flexible templates that can be customized per organization

### Korean Industry Standards
- **KS Standards Integration:** Alignment with Korean industrial standards
- **Safety Regulations:** Compliance with Korean construction safety laws
- **Documentation Requirements:** Meets Korean project documentation standards
- **Quality Control:** Integration with Korean quality management systems

### Data Structure Features
- **Hierarchical Organization:** Nested data structures for complex requirements
- **Validation Schemas:** JSON schema definitions for data validation
- **Internationalization:** Korean and English language support
- **Extensibility:** Template structure allows for future enhancements

## Template Categories

### Vehicle Operation Templates
- **Plan Structure:** Standardized format for vehicle operation plans
- **Vehicle Specifications:** Required fields for equipment documentation
- **Operator Requirements:** Certification and qualification templates
- **Work Area Templates:** Pre-defined work area safety configurations

### Safety Measures Templates
- **Personal Safety:** PPE requirements and specifications
- **Site Safety:** Signage, barriers, and safety zone templates
- **Emergency Procedures:** Standardized emergency response protocols
- **Safety Training:** Training requirement templates

### Risk Assessment Templates
- **Common Risks:** Pre-identified risks for different work types
- **Risk Levels:** Standardized risk categorization and color coding
- **Mitigation Measures:** Standard preventive and corrective actions
- **Assessment Frameworks:** Structured risk evaluation methodologies

## Implementation Notes

### Data Storage
- **In-Memory Caching:** Template data cached for fast retrieval
- **Version Control:** Template versioning for consistency and updates
- **Localization:** Multi-language template support
- **Customization:** Organization-specific template modifications

### Performance Optimization
- **Category Filtering:** Efficient retrieval of specific template categories
- **Lazy Loading:** On-demand loading of template subcategories
- **Compression:** Response compression for large template datasets
- **CDN Integration:** Template data served through CDN for global access

## Usage Examples

### Retrieve Vehicle Operation Templates
```javascript
const getVehicleOperationTemplates = async () => {
  const response = await fetch(
    '/v1/documents/work-plan-documents/guide-data?category=vehicle-operation',
    {
      headers: {
        'Authorization': `Bearer ${userToken}`,
        'Content-Type': 'application/json'
      }
    }
  );

  if (response.ok) {
    const templates = await response.json();
    return templates['vehicle-operation'];
  } else {
    throw new Error('Failed to retrieve vehicle operation templates');
  }
};

// Usage
const templates = await getVehicleOperationTemplates();
console.log('Available vehicle types:', templates.planStructure.vehicleSpecifications.vehicleType.options);
```

### Build Plan Using Templates
```javascript
const buildPlanFromTemplate = async (templateCategory, planData) => {
  const templates = await fetch(`/v1/documents/work-plan-documents/guide-data?category=${templateCategory}`)
    .then(response => response.json());
  
  const template = templates[templateCategory];
  
  // Validate against template requirements
  const validationErrors = [];
  
  // Check required fields
  if (!planData.planTitle) {
    validationErrors.push('Plan title is required');
  }
  
  // Check vehicle type is valid
  if (!template.planStructure.vehicleSpecifications.vehicleType.options.includes(planData.vehicleType)) {
    validationErrors.push(`Invalid vehicle type: ${planData.vehicleType}`);
  }
  
  // Apply template defaults
  const planWithDefaults = {
    ...planData,
    safetyMeasures: template.safetyTemplates.preWorkInspection.standardChecklistItems,
    qualityControl: template.qualityControlTemplates.excavationWork
  };
  
  return {
    plan: planWithDefaults,
    validationErrors: validationErrors,
    templateVersion: template.version
  };
};
```

### Extract Safety Requirements by Work Area
```javascript
const getSafetyRequirements = async (workAreaType) => {
  const templates = await fetch('/v1/documents/work-plan-documents/guide-data?category=vehicle-operation')
    .then(response => response.json());
  
  const workAreaTemplates = templates['vehicle-operation'].workAreaTemplates.standardAreas;
  
  const workArea = workAreaTemplates.find(area => area.areaType === workAreaType);
  
  if (workArea) {
    return {
      safetyMeasures: workArea.defaultSafetyMeasures,
      requiredEquipment: workArea.requiredEquipment,
      minimumSafetyDistance: workArea.minimumSafetyDistance,
      trafficRules: workArea.trafficRules || []
    };
  } else {
    throw new Error(`Work area type '${workAreaType}' not found in templates`);
  }
};

// Usage
const excavationSafety = await getSafetyRequirements('굴착구역');
console.log('Safety measures for excavation:', excavationSafety.safetyMeasures);
```

### Validate Plan Against Templates
```javascript
const validatePlanData = async (planData, category) => {
  const templates = await fetch(`/v1/documents/work-plan-documents/guide-data?category=${category}`)
    .then(response => response.json());
  
  const template = templates[category];
  const validation = {
    isValid: true,
    errors: [],
    warnings: []
  };
  
  // Check required fields
  const requiredFields = Object.entries(template.planStructure.basicInformation)
    .filter(([key, spec]) => spec.required)
    .map(([key, spec]) => key);
  
  requiredFields.forEach(field => {
    if (!planData[field]) {
      validation.errors.push(`Required field missing: ${field}`);
      validation.isValid = false;
    }
  });
  
  // Check operator license expiry
  if (planData.operator && planData.operator.licenseExpiryDate) {
    const expiryDate = new Date(planData.operator.licenseExpiryDate);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    if (expiryDate < thirtyDaysFromNow) {
      validation.warnings.push(`Operator license expires soon: ${planData.operator.licenseExpiryDate}`);
    }
  }
  
  return validation;
};
```

## Template Categories in Detail

### Equipment Checklist Category
```javascript
// GET /v1/documents/work-plan-documents/guide-data?category=equipment-checklist
{
  "equipment-checklist": {
    "dailyInspection": {
      "excavator": [
        "엔진오일 레벨 확인",
        "냉각수 온도 점검",
        "유압오일 누출 점검",
        "트랙 텐션 확인",
        "버켓 마모상태 점검"
      ],
      "crane": [
        "와이어로프 상태 점검",
        "후크 변형 여부 확인",
        "아웃리거 작동 확인",
        "하중계 정상작동 확인"
      ]
    }
  }
}
```

### Emergency Procedures Category
```javascript
// GET /v1/documents/work-plan-documents/guide-data?category=emergency-procedures
{
  "emergency-procedures": {
    "fireEmergency": {
      "responseSteps": [
        "화재 발견 즉시 소방서 신고 (119)",
        "화재 경보 발령 및 대피 방송",
        "초기 진화 시도 (가능한 경우만)",
        "대피로 확보 및 인원 대피",
        "소방대 도착 시 협조"
      ],
      "evacuationPlan": {
        "assembly": "현장 정문 주차장",
        "routes": ["동측 출입구", "서측 비상구"],
        "responsibilities": {
          "현장소장": "전체 상황 통제",
          "안전관리자": "대피 유도",
          "경비원": "소방차 진입로 확보"
        }
      }
    }
  }
}
```

## Related APIs
- `GET /v1/documents/work-plan-documents/vehicle-operation/:tongPlaceUUID` - Get vehicle work plans using templates
- `POST /v1/documents/contractors/:contractorUUID/work-plan-documents/vehicle-operation` - Create plans using templates
- `GET /v1/documents/risk-assessment-templates` - Specialized risk assessment templates
- `GET /v1/documents/safety-templates` - Specialized safety procedure templates

## Benefits of Using Templates

### Consistency & Standardization
- **Uniform Documentation:** Ensures all work plans follow the same structure and standards
- **Quality Assurance:** Built-in validation prevents incomplete or incorrect documentation
- **Compliance:** Automatic compliance with Korean construction industry standards
- **Best Practices:** Incorporates industry best practices and lessons learned

### Efficiency & Productivity
- **Rapid Creation:** Accelerates document creation with pre-filled templates
- **Reduced Errors:** Template validation reduces documentation errors
- **Training Support:** Helps new users understand documentation requirements
- **Maintenance:** Centralized template updates ensure consistency across all plans

### Safety & Risk Management
- **Comprehensive Coverage:** Templates ensure all safety aspects are considered
- **Risk Awareness:** Built-in risk identification and mitigation guidance
- **Regulatory Compliance:** Automatic incorporation of safety regulations
- **Continuous Improvement:** Templates evolve based on incident analysis and feedback

## Important Notes

📋 **Template Updates:** Templates are regularly updated to reflect changing regulations and industry best practices.

🔍 **Category Selection:** Always specify the correct category parameter to receive relevant template data.

🌏 **Localization:** Templates support Korean language and comply with Korean construction industry standards.

💡 **Customization:** While templates provide standardization, they can be customized to meet specific organizational needs.