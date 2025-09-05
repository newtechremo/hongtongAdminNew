# PATCH /documents/work-plan-documents/{documentId}/approval-state

**Update work plan approval** - Updates work plan document approval workflow status for operational authorization management.

## Endpoint Information
- **Method:** PATCH
- **Path:** `/documents/work-plan-documents/{documentId}/approval-state`
- **Controller:** `DocumentsController.updateWorkPlanApprovalState`
- **Business Context:** Work plan approval workflow management for construction equipment and vehicle operation authorization

## Korean Construction Safety Compliance
This API is **critical** for compliance with 중대재해처벌법 (Serious Accidents Punishment Act) equipment operation authorization:
- **작업계획서 승인:** Work plan approval for equipment operation authorization
- **장비 운행 허가:** Equipment operation permit workflow
- **안전 책임자 승인:** Safety manager authorization chain
- **법적 승인 체계:** Legal approval system for construction operations

## Authentication & Authorization
- **Authentication Required:** Yes (JWT Token)
- **Guards Applied:**
  - `JWTUserGuard` - Valid JWT token required
  - `HealthStatusCheckGuard` - System health check
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based permissions
- **Required Roles:** EQUIPMENT_MANAGER, SAFETY_MANAGER, SITE_MANAGER, APPROVER
- **Resource Access:** Work plan approval permissions with authorization hierarchy

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| documentId | string (ObjectId) | Yes | Work plan document MongoDB ObjectId |

### Request Body
```typescript
interface UpdateWorkPlanApprovalStateRequest {
  approvalItemId: string;          // Approval item ObjectId to update
  approvalState: WorkPlanApprovalState; // New approval state
  approverComments?: string;       // Approver comments (max 2000 chars)
  rejectionReason?: string;        // Required if rejecting (max 1000 chars)
  conditionalApproval?: {          // For conditional approval
    conditions: string[];          // List of conditions to be met
    conditionDueDate: string;      // Date by which conditions must be met
    reviewRequired: boolean;       // Whether re-review is needed
  };
  technicalReview?: {              // Technical review data
    equipmentApproved: boolean;    // Equipment technical approval
    personnelApproved: boolean;    // Personnel qualification approval
    safetyPlanApproved: boolean;   // Safety plan approval
    complianceVerified: boolean;   // Legal compliance verification
    additionalRequirements?: string[]; // Additional technical requirements
  };
  operationalConstraints?: {       // Operational limitations
    maxWindSpeed?: number;         // Maximum allowed wind speed (m/s)
    weatherRestrictions?: string[]; // Weather-based restrictions
    timeRestrictions?: {           // Time-based restrictions
      allowedHours: string;        // e.g., "06:00-18:00"
      restrictedDays: string[];    // e.g., ["sunday", "holidays"]
    };
    loadLimitations?: {            // Load limitations
      maxCapacity: string;         // e.g., "80% of rated capacity"
      restrictedAreas: string[];   // Areas with load restrictions
    };
  };
  signatureData: {                 // Digital signature (required)
    timestamp: string;             // Signature timestamp
    deviceInfo: string;            // Device information
    location?: {                   // GPS location (optional)
      latitude: number;
      longitude: number;
    };
    certificationLevel?: string;   // Approver's certification level
  };
}

enum WorkPlanApprovalState {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  CONDITIONALLY_APPROVED = 'CONDITIONALLY_APPROVED',
  REJECTED = 'REJECTED',
  REVISION_REQUESTED = 'REVISION_REQUESTED',
  SUSPENDED = 'SUSPENDED'
}
```

### Request Body Validation
- **approvalItemId:** Valid MongoDB ObjectId format
- **approvalState:** Must be valid WorkPlanApprovalState enum value
- **rejectionReason:** Required when state is REJECTED or REVISION_REQUESTED
- **conditionalApproval:** Required when state is CONDITIONALLY_APPROVED
- **technicalReview:** Required for technical approval roles (EQUIPMENT_MANAGER, SAFETY_MANAGER)
- **signatureData:** Required for all approval state changes for legal compliance

## Response Specification

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "작업계획서 승인 상태 업데이트 성공",
  "data": {
    "document": {
      "_id": "64f5b2a1234567890abcdef1",
      "documentType": "WORK_PLAN_VEHICLE_OPERATION",
      "documentNumber": "WP-VEH-2024-0828-001",
      "title": "아파트 건설현장 타워크레인 운행 작업계획서",
      "overallApprovalState": "CONDITIONALLY_APPROVED",
      
      "approvalLine": {
        "uuid": "550e8400-e29b-41d4-a716-446655440003",
        "name": "작업계획서 승인라인",
        "approvalItems": [
          {
            "_id": "64f5b2a1234567890abcdef2",
            "approverProfile": {
              "uuid": "550e8400-e29b-41d4-a716-446655440004",
              "name": "김장비",
              "jobTitle": "장비관리팀장",
              "department": "기술관리부",
              "certificationLevel": "건설기계기술사",
              "approvalAuthority": "장비 기술 승인"
            },
            "approvalState": "APPROVED",
            "approvedAt": "2024-08-29T10:30:00Z",
            "approverComments": "타워크레인 제원 및 운전자 자격이 적절함. 장비 안전성 검토 완료.",
            "technicalReview": {
              "equipmentApproved": true,
              "personnelApproved": true,
              "safetyPlanApproved": true,
              "complianceVerified": true,
              "reviewNotes": "LIEBHERR 280EC-H 16 모델 승인, 이크레인 기사 자격 확인됨"
            },
            "signatureData": {
              "timestamp": "2024-08-29T10:30:00Z",
              "deviceInfo": "Desktop App v2.1.0",
              "location": {
                "latitude": 37.5665,
                "longitude": 126.9780
              },
              "certificationLevel": "건설기계기술사"
            }
          },
          {
            "_id": "64f5b2a1234567890abcdef3",
            "approverProfile": {
              "uuid": "550e8400-e29b-41d4-a716-446655440005",
              "name": "이안전",
              "jobTitle": "안전관리자",
              "department": "안전관리부",
              "certificationLevel": "건설안전기사",
              "approvalAuthority": "작업 안전성 승인"
            },
            "approvalState": "CONDITIONALLY_APPROVED",
            "approvedAt": "2024-08-29T11:00:00Z",
            "approverComments": "전반적인 안전계획은 적절하나, 전력선 근접 작업에 대한 추가 안전조치 필요",
            "conditionalApproval": {
              "conditions": [
                "전력선 근접구역에 절연 방호구 추가 설치",
                "한전 입회 하에 작업 진행",
                "전용 신호수 추가 배치 (전력선 감시)"
              ],
              "conditionDueDate": "2024-08-30T00:00:00Z",
              "reviewRequired": true
            },
            "operationalConstraints": {
              "maxWindSpeed": 10,
              "weatherRestrictions": ["강우", "짙은 안개", "눈"],
              "timeRestrictions": {
                "allowedHours": "07:00-17:00",
                "restrictedDays": ["sunday", "holidays"]
              },
              "loadLimitations": {
                "maxCapacity": "전력선 방향 60% 제한",
                "restrictedAreas": ["동측 20m 이내 구역"]
              }
            },
            "technicalReview": {
              "equipmentApproved": true,
              "personnelApproved": true,
              "safetyPlanApproved": false,
              "complianceVerified": true,
              "additionalRequirements": [
                "전력선 근접 작업 별도 안전계획서 제출",
                "한전 협의서 첨부"
              ]
            },
            "signatureData": {
              "timestamp": "2024-08-29T11:00:00Z",
              "deviceInfo": "Mobile App v1.4.2",
              "certificationLevel": "건설안전기사"
            }
          },
          {
            "_id": "64f5b2a1234567890abcdef4",
            "approverProfile": {
              "uuid": "550e8400-e29b-41d4-a716-446655440006",
              "name": "김현장",
              "jobTitle": "현장소장",
              "department": "현장관리부",
              "approvalAuthority": "작업계획서 최종 승인"
            },
            "approvalState": "PENDING",
            "approvedAt": null,
            "approverComments": null,
            "pendingReason": "안전관리자 조건부 승인 완료 대기 중"
          }
        ]
      },
      
      "currentApprovalStatus": {
        "totalApprovers": 3,
        "approvedCount": 1,
        "conditionallyApprovedCount": 1,
        "pendingCount": 1,
        "rejectedCount": 0,
        "overallStatus": "CONDITIONALLY_APPROVED",
        "nextApprover": "김현장 (현장소장)",
        "estimatedCompletionDate": "2024-08-30T18:00:00Z"
      },
      
      "operationAuthorization": {
        "isAuthorized": false,
        "authorizationPending": true,
        "pendingConditions": 3,
        "conditionsMetCount": 0,
        "authorizationDate": null,
        "validityPeriod": null,
        "restrictions": [
          "조건부 승인 조건 충족 필요",
          "최종 승인자 승인 필요"
        ]
      },
      
      "approvalHistory": [
        {
          "timestamp": "2024-08-29T10:30:00Z",
          "approver": "김장비 (장비관리팀장)",
          "action": "APPROVED",
          "previousState": "PENDING",
          "newState": "APPROVED",
          "comments": "장비 기술 검토 완료, 승인함"
        },
        {
          "timestamp": "2024-08-29T11:00:00Z",
          "approver": "이안전 (안전관리자)",
          "action": "CONDITIONALLY_APPROVED",
          "previousState": "PENDING",
          "newState": "CONDITIONALLY_APPROVED",
          "comments": "조건부 승인 - 전력선 근접작업 추가 안전조치 필요",
          "conditionsAdded": 3
        }
      ],
      
      "complianceStatus": {
        "technicalReviewComplete": true,
        "safetyReviewComplete": false,
        "managementApprovalComplete": false,
        "legalRequirementsMet": true,
        "readyForOperation": false,
        "complianceOfficer": "박준수",
        "lastReviewDate": "2024-08-29T11:00:00Z"
      },
      
      "updatedAt": "2024-08-29T11:00:00Z",
      "version": 2
    }
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 승인 요청",
  "error": "Bad Request",
  "details": {
    "field": "conditionalApproval",
    "reason": "조건부 승인 시 구체적인 조건과 기한이 필요합니다",
    "missingFields": ["conditions", "conditionDueDate"]
  }
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "작업계획서 승인 권한이 없습니다",
  "error": "Forbidden",
  "details": {
    "reason": "INSUFFICIENT_APPROVAL_AUTHORITY",
    "requiredRole": "EQUIPMENT_MANAGER, SAFETY_MANAGER, SITE_MANAGER",
    "currentRole": "WORKER",
    "note": "해당 승인 단계에 대한 권한이 없습니다"
  }
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "승인 상태 변경 충돌",
  "error": "Conflict",
  "details": {
    "reason": "INVALID_STATE_TRANSITION",
    "currentState": "REJECTED",
    "requestedState": "APPROVED",
    "validTransitions": ["PENDING", "REVISION_REQUESTED"],
    "note": "반려된 문서는 수정 후 재승인 필요"
  }
}
```

## Business Logic Flow

### Approval State Management Process
1. **Approval Authority Validation:** Verify approver has authority for this approval level
2. **State Transition Check:** Validate requested state change is allowed from current state
3. **Technical Review Processing:** Process technical review data for equipment/safety approvals
4. **Conditional Approval Handling:** Set conditions and requirements for conditional approval
5. **Operational Constraint Application:** Apply operational limitations based on approval
6. **Digital Signature Verification:** Verify and record digital signature for legal compliance
7. **Workflow Progression:** Advance to next approval stage if applicable
8. **Notification Dispatch:** Send notifications to relevant stakeholders
9. **Authorization Update:** Update operational authorization status

### Approval Workflow Stages
1. **Technical Review (장비관리팀장):** Equipment and personnel qualification review
2. **Safety Review (안전관리자):** Safety plan and risk mitigation review  
3. **Management Approval (현장소장):** Final operational authorization
4. **Regulatory Compliance (필요시):** Additional regulatory approval if required

### Approval State Transitions

#### Valid Transitions
- **PENDING → APPROVED:** Direct approval with all requirements met
- **PENDING → CONDITIONALLY_APPROVED:** Approval with specific conditions
- **PENDING → REJECTED:** Rejection with detailed reasons
- **PENDING → REVISION_REQUESTED:** Request for document modifications
- **CONDITIONALLY_APPROVED → APPROVED:** Conditions met, full approval granted
- **CONDITIONALLY_APPROVED → REJECTED:** Conditions not met or additional issues found
- **REJECTED → PENDING:** Document revised and resubmitted
- **APPROVED → SUSPENDED:** Temporary suspension due to safety concerns

## Technical Review Components

### Equipment Technical Review
- **장비 제원 검토:** Equipment specifications and capacity verification
- **인증서 확인:** Equipment certification and inspection status
- **운전자 자격:** Operator qualification and certification verification
- **유지보수 이력:** Maintenance history and current condition assessment

### Safety Plan Review
- **위험성 분석:** Comprehensive risk assessment review
- **안전조치 적정성:** Safety measure adequacy evaluation
- **비상절차 완비:** Emergency procedure completeness check
- **현장 특성 반영:** Site-specific safety consideration verification

### Operational Constraint Setting
- **기상 조건 제한:** Weather-based operational limitations
- **작업 시간 제한:** Time-based operational restrictions
- **하중 제한:** Load capacity limitations for safety
- **작업 구역 제한:** Area-specific operational constraints

## Integration Points

### Related Endpoints
- `GET /documents/work-plan-documents/{tongPlaceUUID}/detail/{documentId}` - View work plan details
- `POST /documents/contractors/{contractorUUID}/work-plan-documents/vehicle-operation` - Create work plan
- `DELETE /documents/work-plan-documents/{tongPlaceUUID}/{documentId}` - Delete work plan
- `GET /approval-lines/{approvalLineUUID}/status` - Check approval line status

### Database Relations
- **MongoDB Collections:** WorkPlanForVehicleOperationDocument, ApprovalHistory, OperationalConstraints
- **MySQL Tables:** approval_lines, profiles, approval_items
- **Audit Tables:** approval_audit_trail, digital_signature_log

### External Services
- **Digital Signature Service:** Legal digital signature verification and storage
- **Notification Service:** Stakeholder alerts for approval status changes
- **Compliance Service:** Regulatory compliance verification and tracking
- **Authorization Service:** Operational authorization management

## Usage Example

### cURL Request
```bash
curl -X PATCH \
  'https://api.hyeonjang-tong.com/documents/work-plan-documents/64f5b2a1234567890abcdef1/approval-state' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "approvalItemId": "64f5b2a1234567890abcdef3",
    "approvalState": "CONDITIONALLY_APPROVED",
    "approverComments": "전반적인 안전계획은 적절하나, 전력선 근접 작업에 대한 추가 안전조치 필요",
    "conditionalApproval": {
      "conditions": [
        "전력선 근접구역에 절연 방호구 추가 설치",
        "한전 입회 하에 작업 진행",
        "전용 신호수 추가 배치 (전력선 감시)"
      ],
      "conditionDueDate": "2024-08-30T00:00:00Z",
      "reviewRequired": true
    },
    "technicalReview": {
      "equipmentApproved": true,
      "personnelApproved": true,
      "safetyPlanApproved": false,
      "complianceVerified": true,
      "additionalRequirements": [
        "전력선 근접 작업 별도 안전계획서 제출",
        "한전 협의서 첨부"
      ]
    },
    "operationalConstraints": {
      "maxWindSpeed": 10,
      "weatherRestrictions": ["강우", "짙은 안개"],
      "timeRestrictions": {
        "allowedHours": "07:00-17:00",
        "restrictedDays": ["sunday", "holidays"]
      },
      "loadLimitations": {
        "maxCapacity": "전력선 방향 60% 제한",
        "restrictedAreas": ["동측 20m 이내 구역"]
      }
    },
    "signatureData": {
      "timestamp": "2024-08-29T11:00:00Z",
      "deviceInfo": "Mobile App v1.4.2",
      "location": {
        "latitude": 37.5665,
        "longitude": 126.9780
      },
      "certificationLevel": "건설안전기사"
    }
  }'
```

### JavaScript/TypeScript
```typescript
const updateWorkPlanApprovalState = async (
  documentId: string,
  approvalData: UpdateWorkPlanApprovalStateRequest
) => {
  try {
    const response = await fetch(
      `/documents/work-plan-documents/${documentId}/approval-state`,
      {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(approvalData)
      }
    );

    if (!response.ok) {
      throw new Error(`Approval update failed: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Approval update failed:', error);
    throw error;
  }
};

// Conditional approval example
const giveConditionalApproval = async (documentId: string, approvalItemId: string) => {
  const approvalData = {
    approvalItemId,
    approvalState: 'CONDITIONALLY_APPROVED' as const,
    approverComments: '전반적 계획 양호하나 전력선 근접작업 추가 조치 필요',
    conditionalApproval: {
      conditions: [
        '전력선 근접구역 절연 방호구 설치',
        '한전 입회 작업 진행',
        '전담 신호수 배치'
      ],
      conditionDueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24시간 후
      reviewRequired: true
    },
    technicalReview: {
      equipmentApproved: true,
      personnelApproved: true,
      safetyPlanApproved: false, // 조건부로 인한 false
      complianceVerified: true,
      additionalRequirements: [
        '전력선 근접 작업 별도 계획서',
        '한전 협의서'
      ]
    },
    operationalConstraints: {
      maxWindSpeed: 10, // 강풍 시 작업 제한 강화
      weatherRestrictions: ['강우', '안개', '눈'],
      timeRestrictions: {
        allowedHours: '07:00-17:00',
        restrictedDays: ['sunday', 'holidays']
      },
      loadLimitations: {
        maxCapacity: '전력선 방향 60% 제한',
        restrictedAreas: ['동측 20m 이내']
      }
    },
    signatureData: {
      timestamp: new Date().toISOString(),
      deviceInfo: 'Web Browser v120.0',
      location: {
        latitude: 37.5665,
        longitude: 126.9780
      },
      certificationLevel: '건설안전기사'
    }
  };

  return await updateWorkPlanApprovalState(documentId, approvalData);
};

// Full approval example
const giveFullApproval = async (documentId: string, approvalItemId: string) => {
  const approvalData = {
    approvalItemId,
    approvalState: 'APPROVED' as const,
    approverComments: '모든 기술적 요건과 안전 계획이 충족됨. 작업 승인함.',
    technicalReview: {
      equipmentApproved: true,
      personnelApproved: true,
      safetyPlanApproved: true,
      complianceVerified: true
    },
    signatureData: {
      timestamp: new Date().toISOString(),
      deviceInfo: 'Desktop App v2.1.0',
      certificationLevel: '건설기계기술사'
    }
  };

  return await updateWorkPlanApprovalState(documentId, approvalData);
};

// Usage
try {
  const result = await giveConditionalApproval(
    '64f5b2a1234567890abcdef1',
    '64f5b2a1234567890abcdef3'
  );
  
  console.log('Approval updated:', result.data.document.overallApprovalState);
  console.log('Next approver:', result.data.document.currentApprovalStatus.nextApprover);
  console.log('Conditions set:', result.data.document.currentApprovalStatus.pendingConditions);
} catch (error) {
  console.error('Approval failed:', error);
}
```

## Legal and Compliance Considerations

### Korean Legal Requirements
- **건설기술 진흥법:** Construction technology promotion act approval requirements
- **산업안전보건법:** Occupational safety and health approval processes
- **중대재해처벌법:** Serious accident prevention act approval obligations
- **건설기계관리법:** Construction machinery management act compliance

### Digital Signature Requirements
- **법적 효력:** Legal validity of digital signatures for construction approvals
- **서명자 인증:** Approver identity verification and certification level
- **서명 데이터 보존:** Digital signature data preservation for legal requirements
- **무결성 보장:** Signature integrity verification for legal proceedings

### Approval Authority Matrix
| Approval Stage | Required Role | Certification Level | Authority Scope |
|---------------|---------------|-------------------|-----------------|
| Technical Review | EQUIPMENT_MANAGER | 건설기계기사+ | Equipment and Personnel |
| Safety Review | SAFETY_MANAGER | 건설안전기사+ | Safety Plan and Risk |
| Final Approval | SITE_MANAGER | 건설업 경력 5년+ | Overall Authorization |
| Special Cases | REGULATORY_INSPECTOR | 공무원 자격 | Regulatory Compliance |

---

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Document Status:** Active