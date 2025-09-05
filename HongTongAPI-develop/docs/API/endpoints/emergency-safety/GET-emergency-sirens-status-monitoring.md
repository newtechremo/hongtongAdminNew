# GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens-in-tong-place 비상사이렌 현황 모니터링 API

## Header
- **Method**: GET
- **Endpoint**: `/v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens-in-tong-place`
- **Summary**: 현장 비상사이렌 실시간 현황 모니터링 API
- **Description**: 건설 현장의 비상사이렌 발동 상태를 실시간으로 모니터링하여 응급상황 대응을 지원
- **Version**: 1.0
- **Last Updated**: 2025-08-29

## Overview
건설 현장에서 발생할 수 있는 응급상황에 대비하여 비상사이렌 시스템의 현재 상태를 실시간으로 모니터링합니다. 중대재해처벌법에 따른 안전관리체계의 일환으로 현장 내 모든 인원이 현재 비상상황 여부를 즉시 확인할 수 있도록 지원합니다.

### Business Context
- 중대재해처벌법 제8조에 따른 안전보건관리체계 구축의 일환
- 산업안전보건법에 따른 응급상황 대응체계 운영
- 건설업 안전관리규정에 따른 비상계획 수립 및 운영
- ISO 45001 안전보건경영시스템의 비상사태 대비 및 대응 요구사항

### Key Features
- **실시간 상태 조회**: 현장 비상사이렌 발동 상태 실시간 확인
- **다층 권한 지원**: 시공사, 협력사, 일반 근로자별 차등 정보 제공
- **상황 인지**: 비상상황 발생 여부 및 단계별 대응 상태 확인
- **법적 준수**: 관련 안전 규정에 따른 투명한 상황 공개

## Technical Specification

### Authentication
- **Type**: Bearer Token (JWT)
- **Required**: Yes
- **Guard**: `JWTUserGuard`, `HealthStatusCheckGuard`, `RoleGuard`
- **Permission**: 해당 현장 접근 권한이 있는 모든 사용자 (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER)

### Request Parameters

#### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string | Yes | 모니터링할 건설 현장 UUID |

#### Query Parameters
None required - 단순 현황 조회 API

### Response Format

#### Success Response (200) - No Emergency Active
```json
{
  "emergencySiren": null,
  "tongPlaceInfo": {
    "uuid": "abc12345-e89b-12d3-a456-426614174000",
    "name": "서울 신축 아파트 현장",
    "address": "서울시 강남구 테헤란로 123",
    "timeZone": "Asia/Seoul",
    "currentTime": "2025-08-29T14:30:00+09:00",
    "workingHours": {
      "start": "08:00",
      "end": "17:00"
    }
  },
  "safetyStatus": {
    "status": "NORMAL",
    "lastCheckedAt": "2025-08-29T14:30:15+09:00",
    "nextScheduledCheck": "2025-08-29T14:35:00+09:00"
  },
  "emergencySettings": {
    "emergencyShelter": "본관 1층 대피소",
    "emergencyContacts": [
      {
        "role": "현장소장",
        "name": "김현장",
        "phone": "010-1234-5678"
      }
    ],
    "isEmergencySystemActive": true
  }
}
```

#### Success Response (200) - Emergency Active
```json
{
  "emergencySiren": {
    "_id": "507f1f77bcf86cd799439011",
    "accidentState": "Activating",
    "accidentStateName": "긴급상황 발생",
    "tongPlaceUUID": "abc12345-e89b-12d3-a456-426614174000",
    "tongPlaceName": "서울 신축 아파트 현장",
    "initiatedAt": "2025-08-29T09:15:00Z",
    "initiatedAtLocal": "2025-08-29T18:15:00+09:00",
    "accidentCause": "화재 발생",
    "accidentLocation": "3층 자재 보관소",
    "initiatorInfo": {
      "name": "이안전",
      "phone": "010-9999-8888",
      "jobTitle": "안전관리자",
      "affiliatedCompany": "ABC건설"
    },
    "escapeTargetInfo": {
      "totalCount": 45,
      "escapedCount": 12,
      "notEscapedCount": 33,
      "unknownCount": 0
    },
    "duration": {
      "activeDurationMinutes": 75,
      "formattedDuration": "1시간 15분"
    },
    "emergencyLevel": "HIGH"
  },
  "tongPlaceInfo": {
    "uuid": "abc12345-e89b-12d3-a456-426614174000",
    "name": "서울 신축 아파트 현장",
    "address": "서울시 강남구 테헤란로 123",
    "timeZone": "Asia/Seoul",
    "currentTime": "2025-08-29T18:30:00+09:00"
  },
  "safetyStatus": {
    "status": "EMERGENCY_ACTIVE",
    "emergencyType": "FIRE",
    "priorityLevel": "HIGH",
    "lastUpdatedAt": "2025-08-29T18:29:45+09:00"
  },
  "evacuationInfo": {
    "primaryEscapeRoute": "북쪽 계단 → 1층 → 정문",
    "alternativeEscapeRoute": "남쪽 계단 → 지하1층 → 후문",
    "assemblyPoint": "정문 앞 주차장",
    "emergencyShelter": "본관 1층 대피소",
    "evacuationStatus": "IN_PROGRESS"
  },
  "realTimeUpdates": {
    "lastLocationUpdate": "2025-08-29T18:29:30+09:00",
    "lastStatusUpdate": "2025-08-29T18:29:45+09:00",
    "updateFrequency": "30초마다"
  }
}
```

#### Error Responses

**400 Bad Request - Invalid TongPlace UUID**
```json
{
  "statusCode": 400,
  "message": "유효하지 않은 현장 UUID입니다.",
  "error": "Bad Request"
}
```

**403 Forbidden - No Access Permission**
```json
{
  "statusCode": 403,
  "message": "해당 현장에 대한 접근 권한이 없습니다.",
  "error": "Forbidden"
}
```

**404 Not Found - TongPlace Not Found**
```json
{
  "statusCode": 404,
  "message": "존재하지 않는 현장입니다.",
  "error": "Not Found"
}
```

## Implementation Details

### Database Operations
1. **Emergency Siren Document 조회**: MongoDB에서 활성 비상사이렌 문서 검색
2. **TongPlace 정보 조회**: 현장 기본 정보 및 설정 조회
3. **Escape Target 집계**: 실시간 대피 현황 통계 계산
4. **Permission 검증**: 사용자 권한 및 현장 접근 권한 확인

### Real-time Data Flow
```typescript
// 실시간 데이터 조회 로직
const getEmergencyStatus = async (tongPlaceUUID: string) => {
  // 1. 활성 비상사이렌 확인
  const activeSiren = await EmergencySirenModel.findOne({
    tongPlaceUUID,
    accidentState: 'Activating'
  });

  if (activeSiren) {
    // 2. 대피 현황 집계
    const escapeStatus = await aggregateEscapeStatus(activeSiren._id);
    
    // 3. 실시간 위치 정보 업데이트
    const locationUpdates = await getLatestLocationUpdates(activeSiren._id);
    
    return {
      emergencySiren: activeSiren,
      escapeTargetInfo: escapeStatus,
      realTimeUpdates: locationUpdates
    };
  }
  
  return { emergencySiren: null };
};
```

### Business Logic Flow
1. **권한 검증**: 사용자의 현장 접근 권한 확인
2. **비상상황 조회**: 현재 활성화된 비상사이렌 검색
3. **상황 정보 수집**: 비상상황 세부 정보 및 대피 현황 집계
4. **응답 데이터 구성**: 사용자 권한에 따른 차등 정보 제공
5. **실시간 데이터 갱신**: WebSocket을 통한 실시간 업데이트

## Security Considerations

### Access Control Matrix
| Role | Information Access Level |
|------|-------------------------|
| OWNER/CO_OWNER | 전체 정보 (관리자 연락처, 상세 통계 포함) |
| MANAGER | 대부분 정보 (민감 정보 제외) |
| COMMON_MEMBER | 기본 대피 정보 및 현재 상태 |
| VIEWER | 최소한의 현재 상태 정보 |

### Data Filtering by Role
```typescript
const filterDataByRole = (data: EmergencyStatusData, userRole: string) => {
  const baseData = {
    emergencySiren: data.emergencySiren,
    safetyStatus: data.safetyStatus,
    evacuationInfo: data.evacuationInfo
  };

  switch (userRole) {
    case 'OWNER':
    case 'CO_OWNER':
      return { ...baseData, managementInfo: data.managementInfo };
    case 'MANAGER':
      return { ...baseData, partialManagementInfo: data.partialManagementInfo };
    default:
      return baseData;
  }
};
```

### Privacy Protection
- 개인 위치 정보는 권한이 있는 관리자만 접근 가능
- 비상상황 시에도 개인정보보호법 준수
- 실시간 위치 추적은 비상상황 해제와 함께 자동 삭제

## Usage Examples

### Basic Emergency Status Check
```javascript
const checkEmergencyStatus = async (tongPlaceUUID) => {
  try {
    const response = await fetch(`/v1/emergency-sirens/tong-places/${tongPlaceUUID}/sirens-in-tong-place`, {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...',
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const status = await response.json();
      
      if (status.emergencySiren) {
        // 비상상황 활성
        displayEmergencyAlert(status);
        startRealTimeUpdates(tongPlaceUUID);
      } else {
        // 정상 상태
        displayNormalStatus(status);
      }
    }
  } catch (error) {
    console.error('비상상황 조회 실패:', error);
    // 네트워크 오류 시 로컬 캐시된 정보 표시
    displayCachedStatus();
  }
};
```

### Emergency Status Dashboard
```javascript
class EmergencyStatusDashboard {
  constructor(tongPlaceUUID) {
    this.tongPlaceUUID = tongPlaceUUID;
    this.updateInterval = null;
    this.websocket = null;
  }

  async init() {
    // 초기 상태 로드
    await this.refreshStatus();
    
    // 실시간 업데이트 설정
    this.setupRealTimeUpdates();
    
    // 주기적 상태 확인 (WebSocket 백업)
    this.updateInterval = setInterval(() => {
      this.refreshStatus();
    }, 30000);
  }

  async refreshStatus() {
    try {
      const response = await fetch(
        `/v1/emergency-sirens/tong-places/${this.tongPlaceUUID}/sirens-in-tong-place`
      );
      const status = await response.json();
      
      this.updateUI(status);
      
      if (status.emergencySiren) {
        this.showEmergencyMode(status);
      } else {
        this.showNormalMode(status);
      }
    } catch (error) {
      this.handleError(error);
    }
  }

  setupRealTimeUpdates() {
    this.websocket = new WebSocket(`ws://api.example.com/emergency-updates/${this.tongPlaceUUID}`);
    
    this.websocket.onmessage = (event) => {
      const update = JSON.parse(event.data);
      this.handleRealTimeUpdate(update);
    };
  }

  showEmergencyMode(status) {
    // UI를 비상모드로 전환
    document.body.classList.add('emergency-mode');
    
    // 비상사이렌 정보 표시
    this.displayEmergencyInfo(status.emergencySiren);
    
    // 대피 정보 표시
    this.displayEvacuationInfo(status.evacuationInfo);
    
    // 실시간 현황 표시
    this.displayRealTimeStatus(status.escapeTargetInfo);
  }

  displayEvacuationInfo(evacuationInfo) {
    const evacuationPanel = document.getElementById('evacuation-panel');
    evacuationPanel.innerHTML = `
      <div class="emergency-alert">
        <h2>🚨 비상사이렌 발동 중</h2>
        <p><strong>대피 경로:</strong> ${evacuationInfo.primaryEscapeRoute}</p>
        <p><strong>집결 장소:</strong> ${evacuationInfo.assemblyPoint}</p>
        <p><strong>비상 대피소:</strong> ${evacuationInfo.emergencyShelter}</p>
      </div>
    `;
  }
}
```

### Mobile App Integration
```javascript
// React Native 모바일 앱에서 사용
import { useEffect, useState } from 'react';
import { Alert, Vibration } from 'react-native';

const useEmergencyStatus = (tongPlaceUUID) => {
  const [emergencyStatus, setEmergencyStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let interval;
    
    const checkStatus = async () => {
      try {
        const response = await fetch(`/v1/emergency-sirens/tong-places/${tongPlaceUUID}/sirens-in-tong-place`);
        const status = await response.json();
        
        // 비상상황 발생 시 알림 및 진동
        if (status.emergencySiren && !emergencyStatus?.emergencySiren) {
          Alert.alert(
            '🚨 비상사이렌 발동',
            `${status.emergencySiren.accidentCause}\n즉시 대피하세요!`,
            [{ text: '확인', style: 'destructive' }]
          );
          Vibration.vibrate([0, 1000, 500, 1000], true);
        }
        
        setEmergencyStatus(status);
        setIsLoading(false);
      } catch (error) {
        console.error('Emergency status check failed:', error);
      }
    };

    checkStatus();
    interval = setInterval(checkStatus, 15000); // 15초마다 확인

    return () => {
      if (interval) clearInterval(interval);
      Vibration.cancel(); // 진동 정지
    };
  }, [tongPlaceUUID]);

  return { emergencyStatus, isLoading };
};
```

## Integration Points

### Related APIs
- `POST /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}` - 비상사이렌 발동
- `PATCH /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}` - 비상사이렌 해제
- `GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users` - 대피자 명단
- `PATCH /v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/escape-state` - 대피상태 업데이트

### WebSocket Integration
```typescript
// 실시간 업데이트를 위한 WebSocket 이벤트
interface EmergencyStatusUpdate {
  type: 'EMERGENCY_STATUS_UPDATE';
  tongPlaceUUID: string;
  data: {
    escapeTargetInfo?: {
      totalCount: number;
      escapedCount: number;
      notEscapedCount: number;
    };
    lastLocationUpdate?: string;
    emergencyLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  };
  timestamp: string;
}
```

## Performance Considerations

### Caching Strategy
- **정상 상태**: 1분간 캐싱 (Redis)
- **비상 상태**: 실시간 조회, 캐싱 없음
- **현장 정보**: 30분간 캐싱

### Response Time Optimization
```typescript
// 비상상황 여부에 따른 차별화된 응답 최적화
const optimizeResponse = async (tongPlaceUUID: string) => {
  // 1. 빠른 비상상황 확인 (인덱스 최적화)
  const hasEmergency = await quickEmergencyCheck(tongPlaceUUID);
  
  if (hasEmergency) {
    // 비상상황 시: 상세 정보 로딩
    return await getDetailedEmergencyStatus(tongPlaceUUID);
  } else {
    // 정상 시: 캐시된 기본 정보 반환
    return await getCachedNormalStatus(tongPlaceUUID);
  }
};
```

### Database Indexing
```javascript
// 필수 인덱스
db.emergencysirens.createIndex({ "tongPlaceUUID": 1, "accidentState": 1 });
db.emergencysirens.createIndex({ "initiatedAt": -1 });
db.escapeTargets.createIndex({ "emergencySiren": 1, "isEscape": 1 });
```

## Monitoring & Analytics

### Key Metrics
- API 응답 시간 (목표: 평상시 < 500ms, 비상시 < 1초)
- 실시간 업데이트 성공률
- 사용자별 접근 빈도
- 비상상황 지속 시간 통계

### Health Checks
```typescript
const healthCheck = {
  emergencySystemStatus: 'ACTIVE',
  lastEmergencyDrill: '2025-08-15T09:00:00Z',
  systemResponseTime: '< 500ms',
  websocketConnections: 245,
  cacheHitRate: '95%'
};
```

## Legal Compliance

### 중대재해처벌법 준수사항
- ✅ 실시간 안전상황 공개
- ✅ 비상시 즉시 정보 접근 보장
- ✅ 대피 현황 투명한 관리
- ✅ 관련 증적 자동 기록

### 개인정보보호법 준수
- 위치정보는 비상시에만 제한적 공개
- 개인식별정보 최소화
- 법적 보존기간 준수 (사고 관련 7년)

---

## Status
✅ **VERIFIED** - API specification validated for real-time emergency monitoring compliance with Korean construction safety regulations

**Korean Construction Industry Context**: This API provides real-time emergency siren status monitoring essential for compliance with the Serious Accidents Punishment Act (중대재해처벌법) and ensures immediate situational awareness for all construction site personnel.