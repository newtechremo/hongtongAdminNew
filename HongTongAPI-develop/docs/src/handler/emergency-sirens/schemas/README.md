# Emergency Sirens Schemas

## 📋 Overview

Emergency sirens 스키마는 건설 현장의 비상 상황 대응 시스템을 위한 MongoDB 스키마 컬렉션입니다. 실시간 비상 알림, FCM 푸시 알림, 대피 대상자 추적, 그리고 관련 트랜잭션을 관리합니다.

**위치**: `./src/handler/emergency-sirens/schemas`  
**타입**: MongoDB Schema Collection  
**우선순위**: P1 (핵심 비즈니스 기능)

## 🏗️ 아키텍처 구조

### 스키마 관계도
```
EmergencySirenSchema (메인 사이렌 데이터)
    ↓ 참조
EmergencySirenSendTransactionSchema (FCM 전송 트랜잭션)
    ↓ 상속
FcmSendTransactionSchema (기본 FCM 트랜잭션)
    ↓ 사용
FCMDeviceTokenGroupSchema (디바이스 토큰 그룹)
    ↓ 포함
FCMDeviceTokenSchema (개별 디바이스 토큰)

EscapeTargetSchema (대피 대상자)
    ↓ 참조
EmergencySirenSchema
    ↓ 위치 정보
PointSchema (GeoJSON Point)
```

## 📁 파일 구조

| 파일명 | 설명 | 핵심 기능 |
|--------|------|----------|
| `emergency-siren.schema.ts` | 메인 비상사이렌 스키마 | 사이렌 발동/종료, 상태 관리 |
| `emergency-siren-send-transaction.schema.ts` | 사이렌 FCM 전송 트랜잭션 | FCM 전송 이력 추적 |
| `escape-target.schema.ts` | 대피 대상자 스키마 | 현장 인원 대피 추적 |
| `fcm-send-transaction.schema.ts` | FCM 전송 기본 트랜잭션 | FCM 전송 기본 구조 |
| `fcm-device-token-group.schema.ts` | FCM 디바이스 토큰 그룹 | 그룹별 토큰 관리 |
| `fcm-device-token.schema.ts` | FCM 개별 디바이스 토큰 | 개별 디바이스 관리 |
| `point.schema.ts` | GeoJSON Point 스키마 | 위치 좌표 저장 |

## 📄 주요 스키마 상세

### 1. EmergencySirenSchema
**목적**: 비상사이렌 발동 및 관리의 중심 스키마

**핵심 필드**:
- `tongPlaceUUID` - 현장 식별자
- `initiatorName/Phone/JobTitle` - 발동자 정보
- `accidentLocation` - 사고 위치 (PointDocument)
- `accidentState/StateName` - 사고 진행 상태
- `situationTerminator*` - 상황 종료자 정보
- `initiatedAt*/terminatedAt*` - 발동/종료 시간 (로컬/UTC)

**특수 기능**:
- 권한 프로필 타입별 발동자/종료자 관리
- 타임존 적용된 시간 관리 (Local/UTC)
- 2dsphere 지리적 인덱스 지원
- 사고 상태별 인덱스 최적화

### 2. EscapeTargetSchema
**목적**: 비상상황 시 대피 대상자 추적 및 관리

**핵심 필드**:
- `emergencySiren` - 연결된 비상사이렌 참조
- `userUUID/userName/phone` - 대피 대상자 정보
- `locationHistory` - 위치 변화 이력 (Point 배열)
- `isEscape/escapedAt*` - 대피 완료 여부 및 시간
- `permissionProfileType` - 권한 프로필 유형

**특수 기능**:
- 사용자별 고유 제약 조건 (`emergencySiren + userUUID`)
- 위치 이력 추적을 위한 2dsphere 인덱스
- 실시간 대피 상태 추적

### 3. FCM 관련 스키마들
**목적**: Firebase Cloud Messaging을 통한 실시간 알림 관리

**FcmSendTransactionSchema**:
- Discriminator 패턴 구현 (EmergencySirenSendTransaction 등)
- 다중 조직 타입 지원 (현장/협력사/시공사)
- 전송 횟수 추적 및 재시도 관리

**FCMDeviceTokenGroupSchema**:
- 최대 20,000개 토큰 그룹 관리
- 트랜잭션별 토큰 그룹화

**FCMDeviceTokenSchema**:
- 사용자별 디바이스 토큰 관리
- UUID 검증을 통한 데이터 무결성

### 4. PointSchema
**목적**: GeoJSON Point 표준을 따르는 위치 정보 저장

**구조**:
- `type: 'Point'` - GeoJSON 타입 고정
- `coordinates: [longitude, latitude]` - 경도/위도 배열
- `_id: false` - 서브도큐먼트로 사용

## 🔧 기술 구현 세부사항

### MongoDB 설계 패턴
1. **Discriminator Pattern**: FCM 트랜잭션 타입별 구분
2. **Reference Pattern**: 사이렌-대피대상자 간 참조 관계
3. **Embedded Documents**: 위치 정보, 디바이스 토큰 임베딩
4. **Geospatial Indexing**: 2dsphere 인덱스로 위치 기반 검색

### 인덱스 전략
```javascript
// EmergencySirenSchema
schema.index({ 'accidentLocation.coordinates': '2dsphere' });
schema.index({ initiatedAtLocal: -1, accidentStateState: 1 });
schema.index({ terminatedAtLocal: -1, accidentStateState: -1 });

// EscapeTargetSchema  
schema.index({ emergencySiren: -1, userUUID: -1 }, { unique: true });
schema.index({ 'locationHistory.coordinates': '2dsphere' });
```

### 검증 및 제약조건
- UUID 필드 자동 검증 (`uuidValidator`)
- 배열 길이 제한 (최대 20,000개 토큰)
- 필수 필드 및 기본값 설정
- 열거형 값 검증 (AccidentState, PermissionProfileType)

## 🔄 비즈니스 플로우

### 비상사이렌 발동 프로세스
1. **발동 단계**:
   - EmergencySirenSchema 생성 (ACTIVATING 상태)
   - 현장 내 모든 출근자를 EscapeTargetSchema로 등록
   - FCM 전송 트랜잭션 생성 및 알림 발송

2. **진행 단계**:
   - 대피 대상자별 위치 이력 업데이트
   - 대피 완료 시 `isEscape: true` 설정
   - 사고 상태 진행 (ACTIVATING → IN_PROGRESS → RESOLVED)

3. **종료 단계**:
   - 상황 종료자 정보 기록
   - terminatedAt 시간 설정
   - 모든 관련 트랜잭션 마감

### FCM 알림 플로우
1. **토큰 수집**: 현장 출근자의 활성 디바이스 토큰 수집
2. **그룹화**: FCMDeviceTokenGroupSchema로 토큰 그룹 생성
3. **전송**: Firebase 서비스를 통한 실시간 알림 발송
4. **추적**: 전송 결과 및 재시도 로직 관리

## 🔗 외부 의존성

### 시스템 모듈
- `src/base/remoBaseSchema` - 기본 스키마 클래스
- `src/mongo-database/mongodb.module` - MongoDB 연결 설정
- `src/mongo-database/utils/validators/` - 스키마 검증 유틸리티

### 비즈니스 도메인
- `documents/schemas/review-item.schema` - 권한 프로필 타입 열거형
- `users/enum/user-type.enum` - 사용자 타입 정의
- `emergency-sirens/enum/emergency-siren.enum` - 사고 상태 열거형

### 외부 서비스
- **Firebase Cloud Messaging**: 실시간 푸시 알림
- **MongoDB Atlas**: 지리적 검색 및 집계 기능
- **Redis**: FCM 토큰 캐싱 (추정)

## ⚡ 성능 고려사항

### 최적화 포인트
1. **지리적 쿼리 최적화**: 2dsphere 인덱스 활용
2. **시간 기반 쿼리**: 복합 인덱스로 사고 상태별 검색 최적화
3. **FCM 배치 처리**: 20,000개씩 토큰 그룹화로 전송 효율성 확보
4. **위치 이력 관리**: 배열 크기 제한으로 메모리 사용량 제어

### 확장성 고려사항
- 현장별 샤딩 전략 가능 (tongPlaceUUID 기준)
- FCM 토큰 만료 관리를 위한 TTL 인덱스 고려
- 대용량 위치 이력 처리를 위한 Time Series Collection 검토

## 🚀 재구축 가이드

### 1. 스키마 재생성
```bash
# MongoDB 컬렉션 생성
use hongTongDB;
db.createCollection("emergencysirens");
db.createCollection("escapetargets");
db.createCollection("fcmsendtransactions");
```

### 2. 인덱스 재구축
```javascript
// 지리적 인덱스
db.emergencysirens.createIndex({ "accidentLocation.coordinates": "2dsphere" });
db.escapetargets.createIndex({ "locationHistory.coordinates": "2dsphere" });

// 비즈니스 로직 인덱스
db.emergencysirens.createIndex({ "initiatedAtLocal": -1, "accidentState": 1 });
db.escapetargets.createIndex({ "emergencySiren": -1, "userUUID": -1 }, { unique: true });
```

### 3. 모듈 의존성 복원
```typescript
// app.module.ts에 MongoDB 설정 확인
MongooseModule.forFeature([
  EmergencySirenSchema.getModelInjectName(),
  EscapeTargetSchema.getModelInjectName(),
  // ... 기타 스키마
])
```

### 4. 환경 설정
- MongoDB 연결 설정 확인
- Firebase 서비스 계정 키 설정
- GeoJSON 지원 확인

이 스키마 컬렉션은 현장통의 핵심 안전 기능을 담당하며, 실시간성과 정확성이 매우 중요한 컴포넌트입니다.