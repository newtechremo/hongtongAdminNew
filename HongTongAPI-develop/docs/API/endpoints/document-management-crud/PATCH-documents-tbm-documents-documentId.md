# PATCH /documents/tbm-documents/{documentId}

**Update TBM document** - Updates Tool Box Meeting document content and metadata for ongoing safety management.

## Endpoint Information
- **Method:** PATCH
- **Path:** `/documents/tbm-documents/{documentId}`
- **Controller:** `DocumentsController.updateTBMDocument`
- **Business Context:** TBM document content and metadata updates for continuous safety management

## Korean Construction Safety Compliance
This API supports **중대재해처벌법 (Serious Accidents Punishment Act)** compliance by enabling:
- **안전교육 내용 수정:** Safety education content updates
- **위험요인 추가/수정:** Risk factor additions and modifications
- **안전대책 개선:** Safety measure improvements
- **현장 상황 반영:** Real-time site condition updates

## Authentication & Authorization
- **Authentication Required:** Yes (JWT Token)
- **Guards Applied:**
  - `JWTUserGuard` - Valid JWT token required
  - `HealthStatusCheckGuard` - System health check
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based permissions
- **Required Roles:** OWNER, CO_OWNER, MANAGER, SAFETY_OFFICER
- **Resource Access:** TBM document modification permissions

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| documentId | string (ObjectId) | Yes | TBM document MongoDB ObjectId to update |

### Request Body
```typescript
interface UpdateTBMDocumentRequest {
  workingDay?: string;                // TBM date update (ISO date)
  taskDescription?: string;           // Updated task description (max 2000 chars)
  riskFactor?: string;                // Updated risk factors (max 2000 chars)
  safetyMeasure?: string;             // Updated safety measures (max 2000 chars)
  etcDescription?: string;            // Updated additional notes (max 5000 chars)
  
  // Content additions
  additionalRisks?: Array<{
    riskType: string;
    severity: 'HIGH' | 'MEDIUM' | 'LOW';
    description: string;
    countermeasure: string;
    timeDiscovered: string;
  }>;
  
  weatherUpdate?: {
    condition: string;
    temperature: number;
    windSpeed: number;
    visibility: string;
    specialConcerns?: string;
  };
  
  emergencyUpdates?: Array<{
    type: 'INCIDENT' | 'NEAR_MISS' | 'SAFETY_CONCERN';
    description: string;
    immediateAction: string;
    reportedBy: string;
    timestamp: string;
  }>;
  
  attendanceCorrections?: {
    actualAttendees: Array<{
      workerUUID: string;
      attendanceStatus: 'PRESENT' | 'LATE' | 'ABSENT';
      acknowledgedSafety: boolean;
    }>;
    lateArrivals?: Array<{
      workerUUID: string;
      arrivalTime: string;
      briefingProvided: boolean;
    }>;
  };
}
```

### Request Body Validation
- **workingDay:** Valid ISO date, cannot be future date, must not conflict with existing TBMs
- **taskDescription:** Maximum 2000 characters
- **riskFactor:** Maximum 2000 characters
- **safetyMeasure:** Maximum 2000 characters
- **etcDescription:** Maximum 5000 characters
- **additionalRisks:** Each risk must have all required fields
- **weatherUpdate:** Temperature in Celsius, wind speed in km/h
- **emergencyUpdates:** All emergency updates require complete information

## Response Specification

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "TBM 문서 업데이트 성공",
  "data": {
    "updatedDocument": {
      "_id": "64f5b2a1234567890abcdef1",
      "documentType": "TBM_ASSESSMENT",
      "authorName": "김안전",
      "lastUpdatedBy": "이수정",
      "workingDay": "2024-08-28T00:00:00Z",
      "taskDescription": "아파트 3층 철근 배근 작업 (오후 용접작업 추가)",
      "riskFactor": "고소작업 추락 위험, 중량물 취급 위험, 용접작업 화재 위험 (추가)",
      "safetyMeasure": "안전대 착용, 2인 1조 작업, 소화기 상시 준비, 용접 시 방화포 설치",
      "etcDescription": "날씨: 맑음, 기온 27도 (상승), 바람 보통. 오후 2시부터 용접작업 시작 예정",
      
      "additionalRisks": [
        {
          "riskType": "화재위험",
          "severity": "HIGH",
          "description": "용접 스파크로 인한 가연물 점화 가능성",
          "countermeasure": "반경 5m 내 가연물 제거, 소화기 2대 배치",
          "timeDiscovered": "2024-08-28T10:30:00Z"
        }
      ],
      
      "weatherUpdate": {
        "condition": "맑음",
        "temperature": 27,
        "windSpeed": 15,
        "visibility": "양호",
        "specialConcerns": "기온 상승으로 인한 열사병 주의"
      },
      
      "emergencyUpdates": [
        {
          "type": "NEAR_MISS",
          "description": "2층에서 철근 1개가 지상으로 낙하, 인명피해 없음",
          "immediateAction": "하부 출입통제 강화, 철근 이동 시 신호수 배치",
          "reportedBy": "박현장",
          "timestamp": "2024-08-28T11:15:00Z"
        }
      ],
      
      "attendanceCorrections": {
        "actualAttendees": [
          {
            "workerUUID": "550e8400-e29b-41d4-a716-446655440010",
            "attendanceStatus": "PRESENT",
            "acknowledgedSafety": true
          }
        ],
        "lateArrivals": [
          {
            "workerUUID": "550e8400-e29b-41d4-a716-446655440011",
            "arrivalTime": "2024-08-28T08:15:00Z",
            "briefingProvided": true
          }
        ]
      },
      
      "updateHistory": [
        {
          "timestamp": "2024-08-28T11:45:00Z",
          "updatedBy": "이수정",
          "changedFields": ["taskDescription", "riskFactor", "safetyMeasure", "additionalRisks"],
          "reason": "용접작업 추가 및 화재위험 대응"
        }
      ],
      
      "createdAt": "2024-08-28T08:00:00Z",
      "updatedAt": "2024-08-28T11:45:00Z",
      "version": 2
    },
    "complianceStatus": {
      "contentCompletenesss": "COMPLETE",
      "workerAcknowledgmentRate": 100,
      "requiredUpdatesCompleted": true,
      "legalRequirementsMet": true
    }
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 TBM 업데이트 요청",
  "error": "Bad Request",
  "details": {
    "field": "workingDay",
    "reason": "TBM 작성일은 미래 날짜로 변경할 수 없습니다"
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
  "message": "TBM 문서 수정 권한이 없습니다",
  "error": "Forbidden",
  "details": {
    "reason": "APPROVAL_STATE_LOCKED",
    "currentState": "APPROVED",
    "note": "승인된 문서는 수정할 수 없습니다"
  }
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "수정할 TBM 문서를 찾을 수 없습니다",
  "error": "Not Found"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "TBM 문서 업데이트 충돌",
  "error": "Conflict",
  "details": {
    "reason": "CONCURRENT_MODIFICATION",
    "description": "다른 사용자가 동시에 수정 중입니다",
    "lastUpdatedBy": "다른사용자",
    "lastUpdateTime": "2024-08-28T11:30:00Z"
  }
}
```

## Business Logic Flow

### TBM Update Process
1. **Document State Validation:** Check if document can be modified
2. **Permission Verification:** Validate user has update authority
3. **Concurrent Modification Check:** Prevent simultaneous edits
4. **Content Validation:** Validate updated content completeness
5. **Safety Requirement Check:** Ensure all safety content is present
6. **Worker Notification:** Notify affected workers of updates
7. **Version Management:** Create new document version
8. **Audit Trail Update:** Log all changes with reasoning
9. **Compliance Verification:** Ensure updates meet legal requirements

### Update Restrictions
#### Cannot Update When:
- **Approved State:** Document has been approved and locked
- **Active Work Period:** Work is currently in progress based on this TBM
- **Under Investigation:** Document is part of incident investigation
- **Legal Hold:** Document is under legal review or audit

#### Can Update When:
- **Draft State:** Document has not been approved yet
- **Pending Review:** Document is waiting for approval
- **Emergency Updates:** Critical safety information requires immediate update
- **Content Enhancement:** Additional safety information discovered

## Real-Time Safety Management

### Dynamic Risk Updates
- **실시간 위험 발견:** Add new risks discovered during work
- **기상 변화:** Update for changing weather conditions
- **장비 문제:** Document equipment issues or failures
- **작업 변경:** Reflect changes in work procedures or areas

### Emergency Response Updates
- **사고 발생:** Document incidents and immediate responses
- **아차사고:** Record near-miss events and preventive actions
- **안전 우려사항:** Address worker safety concerns
- **즉시 조치:** Document immediate corrective actions

### Worker Communication Updates
- **늦은 참석자:** Handle late arrivals with safety briefings
- **참석 수정:** Correct attendance records
- **안전 확인:** Verify worker safety acknowledgment
- **추가 교육:** Document additional safety training provided

## Integration Points

### Related Endpoints
- `GET /documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}` - View updated document
- `POST /documents/contractors/{contractorUUID}/tbm-assessments` - Create new TBM
- `POST /notifications/tbm-updates` - Send update notifications
- `GET /attendances/{tongPlaceUUID}/workers/current` - Get current worker status

### Database Relations
- **MongoDB Collections:** TBMDocument, TBMUpdateHistory
- **MySQL Tables:** profiles, attendances, tong_places
- **Real-time Data:** WebSocket connections for live updates

### External Services
- **Weather Service:** Real-time weather condition updates
- **FCM Service:** Push notifications for critical updates
- **WebSocket Service:** Live document collaboration
- **Audit Service:** Document change tracking and compliance

## Usage Example

### cURL Request
```bash
curl -X PATCH \
  'https://api.hyeonjang-tong.com/documents/tbm-documents/64f5b2a1234567890abcdef1' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "taskDescription": "아파트 3층 철근 배근 작업 (오후 용접작업 추가)",
    "riskFactor": "고소작업 추락 위험, 중량물 취급 위험, 용접작업 화재 위험 (추가)",
    "safetyMeasure": "안전대 착용, 2인 1조 작업, 소화기 상시 준비, 용접 시 방화포 설치",
    "additionalRisks": [
      {
        "riskType": "화재위험",
        "severity": "HIGH",
        "description": "용접 스파크로 인한 가연물 점화 가능성",
        "countermeasure": "반경 5m 내 가연물 제거, 소화기 2대 배치",
        "timeDiscovered": "2024-08-28T10:30:00Z"
      }
    ],
    "weatherUpdate": {
      "condition": "맑음",
      "temperature": 27,
      "windSpeed": 15,
      "visibility": "양호",
      "specialConcerns": "기온 상승으로 인한 열사병 주의"
    }
  }'
```

### JavaScript/TypeScript
```typescript
const updateTBMDocument = async (
  documentId: string,
  updates: UpdateTBMDocumentRequest
) => {
  try {
    const response = await fetch(`/documents/tbm-documents/${documentId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updates)
    });

    if (!response.ok) {
      throw new Error(`TBM update failed: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('TBM update failed:', error);
    throw error;
  }
};

// Emergency update example
const addEmergencyUpdate = async (documentId: string) => {
  const emergencyUpdate = {
    emergencyUpdates: [
      {
        type: 'NEAR_MISS' as const,
        description: '철근 낙하 아차사고 발생',
        immediateAction: '하부 출입통제 및 안전점검 실시',
        reportedBy: '현장관리자',
        timestamp: new Date().toISOString()
      }
    ]
  };

  return await updateTBMDocument(documentId, emergencyUpdate);
};

// Weather condition update
const updateWeatherConditions = async (documentId: string, weatherData: any) => {
  const weatherUpdate = {
    weatherUpdate: {
      condition: weatherData.condition,
      temperature: weatherData.temperature,
      windSpeed: weatherData.windSpeed,
      visibility: weatherData.visibility,
      specialConcerns: `기온 ${weatherData.temperature}도, 바람 ${weatherData.windSpeed}km/h`
    },
    etcDescription: `날씨 업데이트: ${weatherData.condition}, 특이사항: ${weatherData.specialConcerns || '없음'}`
  };

  return await updateTBMDocument(documentId, weatherUpdate);
};

// Usage
try {
  const result = await addEmergencyUpdate('64f5b2a1234567890abcdef1');
  console.log('Emergency update added:', result.data.updatedDocument.version);
} catch (error) {
  console.error('Emergency update failed:', error);
}
```

## Best Practices for TBM Updates

### When to Update TBM Documents
- **위험 발견 시:** Immediately when new risks are identified
- **기상 변화:** When weather conditions significantly change
- **작업 변경:** When work procedures or areas change
- **사고 발생:** After any incidents or near-misses
- **늦은 참석자:** When workers arrive late and need briefing

### Update Content Guidelines
- **구체적 설명:** Provide specific and detailed descriptions
- **실행 가능한 대책:** Ensure countermeasures are practical
- **시간 정보:** Include timestamps for all updates
- **책임자 명시:** Clear identification of who made updates
- **이유 기록:** Document reason for each update

### Communication After Updates
- **작업자 재교육:** Re-brief workers on updated content
- **변경사항 강조:** Highlight what has changed
- **확인 절차:** Verify workers understand updates
- **문서 재배포:** Redistribute updated TBM documents
- **관련자 통지:** Notify supervisors and safety managers

---

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Document Status:** Active