# PATCH /attendance-accidents/update-measure/:resource/:resourceUUID

## 개요
현장에서 발생한 출근 관련 사고의 조치 내용을 업데이트하는 API입니다. 시공사, 협력사, 또는 현장 관리자가 해당 사고에 대한 처리 상황과 조치 사항을 기록할 때 사용됩니다. 안전 관리 및 사고 대응 프로세스의 핵심 기능입니다.

## 기본 정보
- **HTTP Method**: PATCH
- **Endpoint**: `/v1/attendance-accidents/update-measure/:resource/:resourceUUID`
- **Content-Type**: `application/json`
- **인증**: 필요 (JWT User Guard)
- **권한**: 해당 리소스의 관리자

## Path Parameters

### resource
- **Type**: `string`
- **Required**: `true`
- **Enum**: `ATTENDANCE_ACCIDENT_RESPONDER`
- **Description**: 관리자 소속 구분
- **Values**:
  - `CONTRACTOR`: 시공사 관리자
  - `PARTNER_COMPANY`: 협력사 관리자  
  - `TONG_PLACE`: 현장 관리자

### resourceUUID
- **Type**: `string`
- **Required**: `true`
- **Format**: UUID v4
- **Description**: 관리자 소속의 UUID
  - 시공사 관리자인 경우: 시공사 UUID
  - 협력사 관리자인 경우: 협력사 UUID
  - 현장 관리자인 경우: 현장 UUID

## Request Headers

```
Authorization: Bearer {accessToken}
Content-Type: application/json
```

## Request Body

### UpdateAttendanceAccidentDto

```typescript
interface UpdateAttendanceAccidentDto {
  tongPlaceAttendanceUUID: string;    // 사고등록과 연결된 출근 UUID
  accidentMeasureTime: string;        // 사고 조치 시간
  accidentMeasure: string;            // 사고 조치 내용
}
```

### Request Body Fields

#### tongPlaceAttendanceUUID
- **Type**: `string`
- **Required**: `true`
- **Format**: UUID v4
- **Description**: 사고등록과 연결되어 있는 현장 출근 기록 UUID
- **Example**: `"123e4567-e89b-12d3-a456-426614174000"`

#### accidentMeasureTime
- **Type**: `string`
- **Required**: `true`
- **Format**: ISO 8601 DateTime
- **Description**: 사고 조치가 이루어진 시간
- **Example**: `"2024-01-15T14:30:00.000Z"`

#### accidentMeasure
- **Type**: `string`
- **Required**: `true`
- **Description**: 사고 조치 내용 상세 설명
- **Example**: `"응급처치 후 병원 이송 완료. 안전교육 재실시 예정"`

## Request Examples

### 시공사 관리자가 사고 조치 업데이트

```http
PATCH /v1/attendance-accidents/update-measure/CONTRACTOR/123e4567-e89b-12d3-a456-426614174000
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "tongPlaceAttendanceUUID": "987f6543-e89b-12d3-a456-426614174111",
  "accidentMeasureTime": "2024-01-15T14:30:00.000Z",
  "accidentMeasure": "부상자 응급처치 완료 후 병원 이송. 현장 안전점검 재실시 및 관련 작업자들 안전교육 진행 예정"
}
```

### 협력사 관리자가 사고 조치 업데이트

```http
PATCH /v1/attendance-accidents/update-measure/PARTNER_COMPANY/456e7890-e12b-34c5-d678-901234567abc
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "tongPlaceAttendanceUUID": "111f2222-e33b-44d5-e678-333334567def",
  "accidentMeasureTime": "2024-01-15T15:45:00.000Z",
  "accidentMeasure": "경미한 부상으로 현장 응급처치 완료. 작업 재개 전 안전장비 점검 및 작업환경 개선"
}
```

### JavaScript Example

```javascript
const updateAccidentMeasure = async (resource, resourceUUID, updateData) => {
  try {
    const response = await fetch(`/v1/attendance-accidents/update-measure/${resource}/${resourceUUID}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updateData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Accident measure update failed:', error);
    throw error;
  }
};

// 사용 예시
await updateAccidentMeasure('CONTRACTOR', contractorUUID, {
  tongPlaceAttendanceUUID: attendanceUUID,
  accidentMeasureTime: new Date().toISOString(),
  accidentMeasure: "응급처치 완료 및 병원 이송. 안전교육 재실시 예정"
});
```

## Response

### Success Response (200 OK)

```typescript
interface AccidentMeasureUpdateResponse {
  uuid: string;
  tongPlaceAttendanceUUID: string;
  accidentMeasureTime: string;
  accidentMeasure: string;
  updatedAt: string;
  responder: {
    contractorResponder?: ContractorPermissionProfile;
    partnerCompanyResponder?: PartnerCompanyPermissionProfile;
    tongPlaceResponder?: TongPlacePermissionProfile;
  };
}
```

### Success Response Example

```json
{
  "uuid": "123e4567-e89b-12d3-a456-426614174000",
  "tongPlaceAttendanceUUID": "987f6543-e89b-12d3-a456-426614174111",
  "accidentMeasureTime": "2024-01-15T14:30:00.000Z",
  "accidentMeasure": "부상자 응급처치 완료 후 병원 이송. 현장 안전점검 재실시 및 관련 작업자들 안전교육 진행 예정",
  "updatedAt": "2024-01-15T14:35:00.000Z",
  "responder": {
    "contractorResponder": {
      "uuid": "111e2222-f33g-44h5-i678-222223334444",
      "name": "김현장",
      "phone": "01012345678",
      "position": "현장소장",
      "contractor": {
        "uuid": "123e4567-e89b-12d3-a456-426614174000",
        "name": "(주)대한건설"
      }
    }
  }
}
```

## Error Responses

### 400 Bad Request

```json
{
  "statusCode": 400,
  "message": [
    "tongPlaceAttendanceUUID must be a UUID",
    "accidentMeasureTime must be a valid ISO 8601 date string",
    "accidentMeasure should not be empty"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 403 Forbidden

```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to update accident measure",
  "error": "Forbidden"
}
```

### 404 Not Found

```json
{
  "statusCode": 404,
  "message": "Attendance accident record not found",
  "error": "Not Found"
}
```

### 408 Request Timeout

```json
{
  "statusCode": 408,
  "message": "Request timeout. Database transaction took too long",
  "error": "Request Timeout"
}
```

### 409 Conflict

```json
{
  "statusCode": 409,
  "message": "Accident measure already updated by another administrator",
  "error": "Conflict"
}
```

### 500 Internal Server Error

```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

## Business Logic

### 권한 검증 프로세스

1. **사용자 인증 확인**
   - JWT 토큰 검증
   - 활성 사용자 확인

2. **리소스별 권한 확인**
   - `CONTRACTOR`: 시공사 관리자 권한
   - `PARTNER_COMPANY`: 협력사 관리자 권한
   - `TONG_PLACE`: 현장 관리자 권한

3. **응답자 권한 프로필 조회**
   - 해당 리소스의 Permission Profile 확인
   - 사고 처리 권한 유무 검증

### 업데이트 처리 흐름

1. **트랜잭션 시작**
   - 데이터 일관성 보장
   - 동시성 제어

2. **사고 기록 조회**
   - 기존 사고 기록 존재 확인
   - 업데이트 가능 상태 확인

3. **조치 내용 업데이트**
   - 조치 시간 및 내용 업데이트
   - 응답자 정보 연결

4. **감사 로그 기록**
   - 누가, 언제, 무엇을 수정했는지 기록
   - 사고 처리 이력 추적

### 리소스별 처리 로직

#### CONTRACTOR (시공사)
```typescript
if (params.resource === ATTENDANCE_ACCIDENT_RESPONDER.CONTRACTOR) {
  responderContractorPermissionProfile = 
    await findResponderPermissionProfile(params, userUUID, queryRunner);
}
```

#### PARTNER_COMPANY (협력사)
```typescript
if (params.resource === ATTENDANCE_ACCIDENT_RESPONDER.PARTNER_COMPANY) {
  responderPartnerCompanyPermissionProfile = 
    await findResponderPermissionProfile(params, userUUID, queryRunner);
}
```

#### TONG_PLACE (현장)
```typescript
if (params.resource === ATTENDANCE_ACCIDENT_RESPONDER.TONG_PLACE) {
  responderTongPlacePermissionProfile = 
    await findResponderPermissionProfile(params, userUUID, queryRunner);
}
```

## Usage Scenarios

### 1. 응급상황 대응 기록

```javascript
const recordEmergencyResponse = async (accidentData) => {
  const measureData = {
    tongPlaceAttendanceUUID: accidentData.attendanceUUID,
    accidentMeasureTime: new Date().toISOString(),
    accidentMeasure: `
응급상황 대응 완료:
- 119 신고: ${accidentData.emergencyCallTime}
- 응급처치: ${accidentData.firstAidDetails}
- 병원 이송: ${accidentData.hospitalTransfer}
- 현장 상황: ${accidentData.siteStatus}
    `.trim()
  };

  return await updateAccidentMeasure(
    'CONTRACTOR', 
    accidentData.contractorUUID, 
    measureData
  );
};
```

### 2. 안전 교육 및 예방 조치

```javascript
const recordPreventiveMeasures = async (accidentUUID, measures) => {
  const measureData = {
    tongPlaceAttendanceUUID: accidentUUID,
    accidentMeasureTime: new Date().toISOString(),
    accidentMeasure: `
예방 조치 사항:
- 안전교육 재실시: ${measures.safetyEducation}
- 장비 점검: ${measures.equipmentCheck}
- 작업환경 개선: ${measures.environmentImprovement}
- 재발방지 대책: ${measures.preventionPlan}
    `.trim()
  };

  return await updateAccidentMeasure(
    'TONG_PLACE', 
    measures.tongPlaceUUID, 
    measureData
  );
};
```

### 3. 협력사 간 공동 대응

```javascript
const coordinatedResponse = async (accidentInfo) => {
  // 주 시공사 조치
  const contractorResponse = await updateAccidentMeasure(
    'CONTRACTOR', 
    accidentInfo.contractorUUID, 
    {
      tongPlaceAttendanceUUID: accidentInfo.attendanceUUID,
      accidentMeasureTime: new Date().toISOString(),
      accidentMeasure: "주 시공사 차원의 응급 대응 완료. 협력사와 공동 대응 중"
    }
  );

  // 협력사 조치 (비동기 처리)
  const partnerResponse = await updateAccidentMeasure(
    'PARTNER_COMPANY', 
    accidentInfo.partnerUUID, 
    {
      tongPlaceAttendanceUUID: accidentInfo.attendanceUUID,
      accidentMeasureTime: new Date().toISOString(),
      accidentMeasure: "협력사 차원의 후속 조치 및 재발 방지 교육 실시"
    }
  );

  return { contractorResponse, partnerResponse };
};
```

## Security Considerations

### 권한 기반 접근 제어

- **역할별 권한**: 시공사, 협력사, 현장 관리자별 접근 권한 분리
- **리소스 소유권**: 해당 리소스의 관리자만 수정 가능
- **감사 추적**: 모든 수정 사항에 대한 완전한 감사 로그

### 데이터 보호

- **개인정보 보호**: 사고 관련 개인정보 마스킹 및 보호
- **의료정보 보안**: 부상 관련 의료 정보의 적절한 보호
- **법적 준수**: 산업안전보건법 등 관련 법규 준수

### 동시성 제어

```javascript
// 동시 수정 방지
const updateWithLock = async (accidentUUID, updateData) => {
  const lockKey = `accident_update_lock:${accidentUUID}`;
  const lockAcquired = await redis.set(lockKey, 'locked', 'PX', 30000, 'NX');
  
  if (!lockAcquired) {
    throw new ConflictException('Another update is in progress');
  }
  
  try {
    return await updateAccidentMeasure(updateData);
  } finally {
    await redis.del(lockKey);
  }
};
```

## Integration Notes

### 알림 시스템 연동

사고 조치 업데이트 시 관련자들에게 자동 알림:

```javascript
const notifyStakeholders = async (accidentUpdate) => {
  const notifications = [
    // 현장 관계자
    { 
      target: 'SITE_MANAGERS', 
      message: `사고 조치 사항이 업데이트되었습니다: ${accidentUpdate.accidentMeasure}` 
    },
    // 안전 관리자
    { 
      target: 'SAFETY_OFFICERS', 
      message: '사고 대응 조치가 완료되었습니다. 확인 바랍니다.' 
    },
    // 상급 관리자
    { 
      target: 'SENIOR_MANAGERS', 
      message: `심각한 사고의 조치가 완료되었습니다.` 
    }
  ];

  await Promise.all(
    notifications.map(notif => sendNotification(notif))
  );
};
```

### 안전관리 시스템 연동

```javascript
const updateSafetyDashboard = async (accidentData) => {
  // 안전 통계 업데이트
  await safetyMetrics.updateAccidentStats(accidentData);
  
  // 위험도 평가 재계산
  await riskAssessment.recalculateRiskLevel(accidentData.tongPlaceUUID);
  
  // 컴플라이언스 체크
  await complianceChecker.verifyResponseTime(accidentData);
};
```

## Performance Considerations

### 트랜잭션 최적화

- 긴 트랜잭션 방지를 위한 최적화
- 데이터베이스 연결 풀 관리
- 인덱스 최적화로 조회 성능 향상

### 대용량 처리

```javascript
// 대량 사고 건수 처리 시 배치 최적화
const batchUpdateMeasures = async (updates) => {
  const batchSize = 10;
  const results = [];
  
  for (let i = 0; i < updates.length; i += batchSize) {
    const batch = updates.slice(i, i + batchSize);
    const batchPromises = batch.map(update => 
      updateAccidentMeasure(update.resource, update.resourceUUID, update.data)
    );
    
    const batchResults = await Promise.allSettled(batchPromises);
    results.push(...batchResults);
  }
  
  return results;
};
```

## Related APIs

- `GET /attendance-accidents/:tongPlaceAttendanceUUID` - 사고 조회
- `GET /attendance-accidents/get-list/:tongPlaceUUID` - 현장 사고 목록 조회
- `PATCH /attendance-accidents/modify/:resource/:resourceUUID` - 사고 정보 수정
- `GET /attendance-accidents/responder-permission-profile/:resource/:resourceUUID` - 응답자 권한 조회

## Testing

### Unit Test Example

```javascript
describe('PATCH /attendance-accidents/update-measure/:resource/:resourceUUID', () => {
  it('should update accident measure successfully', async () => {
    const updateData = {
      tongPlaceAttendanceUUID: 'test-attendance-uuid',
      accidentMeasureTime: new Date().toISOString(),
      accidentMeasure: 'Test accident measure'
    };

    const response = await request(app)
      .patch('/v1/attendance-accidents/update-measure/CONTRACTOR/test-contractor-uuid')
      .set('Authorization', `Bearer ${validToken}`)
      .send(updateData)
      .expect(200);

    expect(response.body.accidentMeasure).toBe(updateData.accidentMeasure);
    expect(response.body.responder.contractorResponder).toBeDefined();
  });

  it('should return 403 for insufficient permissions', async () => {
    const updateData = {
      tongPlaceAttendanceUUID: 'test-attendance-uuid',
      accidentMeasureTime: new Date().toISOString(),
      accidentMeasure: 'Test accident measure'
    };

    await request(app)
      .patch('/v1/attendance-accidents/update-measure/CONTRACTOR/other-contractor-uuid')
      .set('Authorization', `Bearer ${userToken}`)
      .send(updateData)
      .expect(403);
  });
});
```

## Changelog

- **v1.0.0**: 초기 사고 조치 업데이트 API 구현
- **v1.1.0**: 리소스별 권한 분리 및 강화
- **v1.2.0**: 트랜잭션 처리 및 동시성 제어 개선
- **v1.3.0**: 알림 시스템 연동 및 감사 로그 강화
- **v1.4.0**: 안전관리 시스템 통합 및 성능 최적화