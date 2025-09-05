# Attendance Counts 모듈 분석

## 📋 개요
`attendance-counts` 모듈은 현장 출근 통계 데이터를 통합 관리하는 핵심 서비스입니다. 시공사(Contractor), 협력사(PartnerCompany), 현장(TongPlace) 각 리소스별 출근 통계를 조회하고 집계하는 역할을 담당합니다.

## 🏗️ 아키텍처 구조

### 모듈 구성
```
attendance-counts/
├── attendance-counts.module.ts        # NestJS 모듈 정의
├── attendance-counts.controller.ts    # REST API 엔드포인트 (783줄)
├── attendance-counts.service.ts       # 비즈니스 로직 (904줄)
├── dto/                              # 데이터 전송 객체
│   ├── create-attendance-counts.dto.ts
│   ├── find-attendance-count-sum.dto.ts
│   ├── find-attendance-counts.dto.ts
│   ├── get-attendance-counts-with-date.dto.ts
│   └── update-attendance-counts.dto.ts
└── responses/                        # API 응답 타입
    ├── attendance-counts-default-success.response.ts
    ├── attendance-counts-sum.response.ts
    ├── attendance-counts-with-range-response.ts
    └── attendance-counts-with-stand-by.response.ts
```

### 의존성 구조
```mermaid
graph TD
    A[AttendanceCountsController] --> B[AttendanceCountsService]
    B --> C[ContractorAttendanceCountsService]
    B --> D[PartnerCompanyAttendanceCountsService]
    B --> E[TongPlaceAttendanceCountsService]
    A --> F[TongPlacesService]
    A --> G[AttendancesService]
    A --> H[FcmService]
```

## 🔧 핵심 기능

### 1. 출근 통계 조회 API
**엔드포인트**: `GET /v1/attendance-counts/resource-attendance-count-infos/:tongPlaceUUID`

#### 주요 기능
- 현장별 리소스(시공사/협력사/현장) 출근 통계 조회
- 승인 대기 중인 출근 수 포함
- 타임존 기반 날짜 처리

#### 비즈니스 로직
```typescript
// 핵심 로직 흐름 (attendance-counts.controller.ts:156-367)
1. 현장 정보 조회 및 시공사 확인
2. 협력사 목록 조회 (삭제된 협력사 필터링)
3. 날짜를 현장 타임존 기준으로 변환
4. 각 리소스별 출근 통계 병렬 조회:
   - ContractorAttendanceCount
   - PartnerCompanyAttendanceCount (배열)
   - TongPlaceAttendanceCount
5. 승인 대기 중인 출근 수 추가 계산
```

#### 응답 구조
```typescript
{
  contractorAttendanceCount: {
    counting: number,
    administratorCounting: number,
    commonMemberCounting: number,
    standbyAttendanceCounting: number,
    // ... 기타 통계 필드
  },
  partnerCompanyAttendanceCountList: [...],
  tongPlaceAttendanceCount: {...}
}
```

### 2. 기간별 출근 통계 합계 API
**엔드포인트**: `GET /v1/attendance-counts/resource-attendance-count-sum-infos/:tongPlaceUUID`

#### 주요 기능
- 시작일-종료일 기간 동안의 출근 통계 합계
- 리소스별 일별 통계를 집계하여 총합 계산
- 고령자(65세 이상) 통계 포함

#### 핵심 알고리즘
```typescript
// 기간별 집계 로직 (attendance-counts.controller.ts:421-782)
1. 시작일과 종료일 간 일수 계산
2. 각 일자별로 Promise.all을 통해 병렬 조회
3. 필터링된 결과를 reduce로 합계 계산
4. 고령자 카운트는 생년월일 기준 65세 이상 체크
```

## 🛠️ 서비스 레이어 분석

### AttendanceCountsService 주요 메서드

#### 1. 출근 통계 생성/조회
```typescript
// find-and-create 패턴 구현
async findAndCreateContractorAttendanceCounts(params, tongPlace?, queryRunner?)
async findAndCreatePartnerCompanyAttendanceCounts(params, tongPlace?, queryRunner?)
async findAndCreateTongPlaceAttendanceCounts(params, tongPlace?, queryRunner?)
```

#### 2. 역할별 출근 통계 업데이트
```typescript
// 역할(COMMON_MEMBER/ADMINISTRATOR)과 나이를 고려한 카운트 증가
async updateContractorAttendanceCountWithRole(params, role, contractorAttendanceParams, profile, queryRunner?)
```

**비즈니스 규칙**:
- `COMMON_MEMBER`: commonMemberCounting 증가
- `ADMINISTRATOR/MANAGER/OWNER`: administratorCounting 증가
- `VIEWER`: 카운트하지 않음 (counting -= 1)
- 최초 출근시: firstAttendanceCounting 증가
- 65세 이상: elderlyCounting 증가

#### 3. 퇴근 통계 업데이트
```typescript
async leaveWorkAttendanceCountUpdateWithRole(body, leaveWorkTongPlaceAttendance, ...)
```

## 📊 데이터 모델

### 출근 통계 공통 필드 (HongTongAttendanceCountEntity)
```typescript
{
  targetDay: Date,              // 통계 대상 날짜 (로컬 시간)
  targetDayUTC: Date,           // UTC 시간
  counting: number,             // 총 출근 수
  administratorCounting: number, // 관리자 출근 수
  commonMemberCounting: number,  // 일반 멤버 출근 수
  firstAttendanceAdministratorCounting: number, // 관리자 최초 출근 수
  firstAttendanceCommonMemberCounting: number,  // 일반 멤버 최초 출근 수
  elderlyAdministratorCounting: number,         // 고령자 관리자 수
  elderlyCommonMemberCounting: number,          // 고령자 일반 멤버 수
  leaveWorkCounting: number,                    // 퇴근 수
  leaveWorkAdministratorCounting: number,       // 관리자 퇴근 수
  leaveWorkCommonMemberCounting: number,        // 일반 멤버 퇴근 수
  leaveWorkAdministratorAccidentCounting: number, // 관리자 사고 퇴근 수
  leaveWorkCommonMemberAccidentCounting: number   // 일반 멤버 사고 퇴근 수
}
```

## 🔄 통합 패턴

### 1. 리소스별 통계 관리
```typescript
// 회사 타입에 따른 분기 처리
if (affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR) {
  // 시공사 + 현장 통계 업데이트
} else if (affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY) {
  // 협력사 + 현장 통계 업데이트 (+ 시공사도 가능)
} else if (affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.TONG_PLACE) {
  // 현장만 통계 업데이트
}
```

### 2. 타임존 처리
```typescript
// 현장별 타임존 기준으로 날짜 정규화
const targetDay = moment
  .tz(inputDate, tongPlace.timeZoneLocale)
  .startOf('day')
  .toDate();
```

### 3. 트랜잭션 처리
모든 데이터베이스 작업은 `executeQueryWithTransaction` 유틸리티를 통해 트랜잭션 내에서 수행됩니다.

## 🔐 보안 및 인증

### Guards 적용
- `HealthStatusCheckGuard`: 시스템 상태 체크
- `JWTUserGuard`: JWT 기반 사용자 인증
- `EmergencySirenGuard`: 비상 상황 체크

### API 문서화
완전한 Swagger 문서화가 적용되어 있으며, 모든 응답 타입과 에러 케이스가 정의되어 있습니다.

## 🚀 성능 특징

### 1. 병렬 처리
- Promise.all을 활용한 여러 리소스 동시 조회
- 기간별 통계에서 일별 데이터 병렬 조회

### 2. 메모리 최적화
- 불필요한 관계 데이터 제거 (excludePrefixes: ['__'])
- 결과 객체에서 민감한 정보 삭제

### 3. 에러 처리
```typescript
getSerializedErrorHandler(this.logger)
```
구조화된 에러 핸들링으로 로깅과 사용자 친화적 에러 응답 제공

## 📈 확장성 고려사항

### 1. 새로운 통계 필드 추가
기본 Entity를 확장하여 새로운 통계 필드를 쉽게 추가할 수 있습니다.

### 2. 새로운 리소스 타입 지원
현재 3가지 회사 타입(CONTRACTOR/PARTNER_COMPANY/TONG_PLACE)을 지원하며, 새로운 타입 추가시 패턴을 따라 확장 가능합니다.

### 3. 캐싱 적용 가능
자주 조회되는 통계 데이터에 Redis 캐싱을 적용할 수 있는 구조입니다.

## 🔗 연관 모듈

- **contractor-attendance-counts**: 시공사별 세부 통계
- **partner-company-attendance-counts**: 협력사별 세부 통계  
- **tong-place-attendance-counts**: 현장별 세부 통계
- **attendances**: 개별 출근 기록 관리
- **tong-places**: 현장 정보 관리

## 💡 개발 가이드라인

### 새로운 통계 API 추가시
1. DTO에 필요한 쿼리 파라미터 정의
2. Service에서 비즈니스 로직 구현
3. Controller에서 API 엔드포인트 정의
4. Swagger 문서화 추가
5. 트랜잭션 처리 확인

### 성능 고려사항
- 대용량 데이터 처리시 페이징 구현 고려
- 복잡한 집계 쿼리는 데이터베이스 레벨에서 최적화
- 실시간성이 중요하지 않은 통계는 배치 처리 고려