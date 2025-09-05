# Contractor Attendances 모듈 분석

## 📋 개요
`contractor-attendances` 모듈은 시공사(Contractor) 개인 근로자의 출근 기록을 관리하는 핵심 모듈입니다. 개별 출근 승인, 거부, 조회 기능을 제공하며, 복잡한 다층 출근 시스템(시공사-협력사-현장)의 일부를 담당합니다.

## 🏗️ 아키텍처 구조

### 모듈 구성
```
contractor-attendances/
├── contractor-attendances.module.ts           # NestJS 모듈 정의
├── contractor-attendances.controller.ts       # REST API 엔드포인트 (1082줄)
├── contractor-attendances.service.spec.ts     # 테스트 파일 (3506줄)
├── contractor-attendances.provider.ts         # 데이터베이스 프로바이더
├── constants/                                 # 상수 정의
│   ├── contractor-attendance.default-select.ts
│   └── contractor-attendance.relation-select.ts
├── entities/
│   └── contractor-attendance.entity.ts        # TypeORM 엔티티
├── responses/
│   └── contractor-attendance.success.response.ts
└── utils/
    └── getContractorAttendanceByKeywordCondition.ts
```

### 의존성 구조
```mermaid
graph TD
    A[ContractorAttendancesController] --> B[AttendancesService]
    A --> C[ContractorAttendanceCountsService]
    A --> D[TongPlaceAttendancesService]
    A --> E[DocumentsService]
    A --> F[SafetyEducationsService]
    A --> G[FcmService]
    A --> H[PermissionsService]
    A --> I[Queue System]
```

## 🔧 핵심 기능

### 1. 시공사 출근 현황 조회 API
**엔드포인트**: `GET /v1/contractor-attendances/attendance-details/:tongPlaceUUID`

#### 주요 기능
- 특정 현장의 시공사 출근 상세 조회
- 키워드 기반 검색 지원
- 팀별, 사고 여부, 승인 상태별 필터링
- 사용자 프로필 정보 포함

#### 비즈니스 로직
```typescript
// 핵심 조회 로직 (contractor-attendances.controller.ts:197-286)
1. contractorUUID 필수 검증
2. 쿼리 파라미터 변환 (Boolean, Array 처리)
3. 현장 정보 조회 및 타임존 변환
4. TongPlaceAttendance를 통해 출근 기록 조회
5. 사용자 프로필 정보 병합
6. 응답 데이터 정규화 (role 필드 변환)
```

#### 특이사항
- 실제로는 `TongPlaceAttendance`를 조회하지만 `contractorAttendance`로 응답
- `contractorRole`을 `role`로 변환하여 클라이언트에 전달
- 관계없는 필드들(`tongPlace`, `user`, `partnerCompanyRole`) 제거

### 2. 시공사 출근 승인 API (전체)
**엔드포인트**: `PATCH /v1/contractor-attendances/approve-attendance/:purpose`

#### 승인 타입
- `FIRST_ATTENDANCE`: 최초 출근(현장 찾아 출근하기) 승인
- `PERMISSION_EXIST_ATTENDANCE`: 권한 있는 출근(내 현장 출근) 승인

#### 복잡한 승인 프로세스
```typescript
// 승인 프로세스 (contractor-attendances.controller.ts:363-572)
1. 현장 상태 검증 (checkTongPlaceAllowState)
2. 트랜잭션 시작
3. 현장 출근 데이터 업데이트
4. 시공사 출근 데이터 업데이트
5. 협력사 출근 데이터 업데이트 (해당시)
6. 문서 승인 처리 (위험성평가, TBM)
7. 안전교육 문서 처리
8. FCM 푸시 알림 발송
```

#### 권한 검증
```typescript
@Roles([
  RoleGuardDTOFactory.build('body', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0,
    },
  }),
])
```

### 3. 개별 사용자 출근 승인 API
**엔드포인트**: `PATCH /v1/contractor-attendances/approve-attendance/users/:userUUID/:purpose`

특정 사용자의 출근만 승인하는 세밀한 제어 기능을 제공합니다.

### 4. 개별 사용자 출근 거부 API
**엔드포인트**: `DELETE /v1/contractor-attendances/approve-attendance/users/:userUUID/:purpose`

#### 거부 프로세스
```typescript
// 거부 로직의 특징
1. 출근 기록 삭제 (권한은 유지)
2. 최초 출근인 경우 권한과 출근 정보 모두 삭제
3. 시스템 자동 퇴근 Job 제거
4. 관련 문서 상태 롤백
```

## 🏢 엔티티 구조

### ContractorAttendance 엔티티
```typescript
@Entity()
export class ContractorAttendance extends HongTongAttendanceEntity {
  // 복합 기본키 구조
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | (User & string) | string;
  
  @PrimaryColumn({ name: 'contractorUUID', type: 'uuid' })
  contractor: Contractor | (Contractor & string) | string;
  
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;
  
  // 추가 관계
  jobTitle: JobTitle;    // 직책/직종
  team: Team;           // 소속 팀
}
```

### 기본 출근 엔티티 (HongTongAttendanceEntity)
```typescript
// 공통 출근 필드들
{
  attendanceTime: Date,           // 출근 시간
  leaveWorkTime: Date,           // 퇴근 시간  
  attendanceDateLocal: Date,     // 출근 날짜 (로컬)
  attendanceDateUTC: Date,       // 출근 날짜 (UTC)
  attendanceNote: string,        // 출근 메모
  attendanceApproved: boolean,   // 승인 여부
  isFirstAttendance: boolean,    // 최초 출근 여부
  role: USER_TYPE,              // 사용자 역할
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE,
  contractorRole: USER_TYPE,    // 시공사에서의 역할
  partnerCompanyRole: USER_TYPE // 협력사에서의 역할
}
```

## 🔄 비즈니스 로직 패턴

### 1. 다층 출근 시스템
```mermaid
graph TD
    A[출근 요청] --> B[TongPlace 출근 생성/수정]
    B --> C[Contractor 출근 생성/수정]
    B --> D[PartnerCompany 출근 생성/수정]
    C --> E[출근 통계 업데이트]
    D --> E
    E --> F[권한 승인 처리]
    F --> G[문서 처리]
    G --> H[FCM 알림]
```

### 2. 승인 vs 거부 처리
```typescript
// 승인시: updateXXXAttendanceData 호출
// - 출근 승인 플래그 설정
// - 통계 카운트 증가
// - 권한 활성화
// - 문서 confirm 처리

// 거부시: rejectXXXAttendanceData 호출  
// - 출근 기록 삭제
// - 최초 출근시 권한도 삭제
// - 문서 reject 처리
// - 시스템 Job 제거
```

### 3. 타임존 처리
```typescript
// 현장별 타임존 기준으로 날짜 정규화
const targetDay = moment
  .tz(new Date(body.targetDay), tongPlace.timeZoneLocale)
  .startOf('day')
  .toDate();
```

## 📱 실시간 기능

### Queue 시스템 통합
```typescript
@InjectAttendanceQueue() private readonly attendanceQueue: Queue
```

#### 시스템 자동 퇴근 Job 관리
```typescript
// 출근 거부시 관련 Job 제거
const jobIds = Array.from(
  { length: Environment.Development ? 
    DEVELOPMENT_SYSTEM_LEAVE_JOB_REMOVE_LENGTH : 
    PRODUCTION_SYSTEM_LEAVE_JOB_REMOVE_LENGTH },
  (_k, v) => generateSystemLeaveJobId(tongPlaceAttendance, v)
);
await Promise.all(jobIds.map(jobId => this.attendanceQueue.remove(jobId)));
```

### FCM 푸시 알림
```typescript
// 문서 미승인 사용자에게 알림
await this.documentsFcmService.notifyDocumentsToUnConfirmUsers(
  new NotifyDocumentsToUUnConfirmUsersDTO({
    resourceType: 'OccasionalRiskAssessmentDocument',
    documents: riskAndTBMDocuments.operatingOccasionalDocuments,
    // ...
  })
);
```

## 🛡️ 보안 및 검증

### 다중 Guard 체인
```typescript
@UseGuards(
  HealthStatusCheckGuard,    // 시스템 상태
  JWTUserGuard,             // JWT 인증
  RoleGuard,                // 역할 기반 인가
  EmergencySirenGuard       // 비상 상황 체크
)
```

### 현장 상태 검증
```typescript
const checkedTongPlace = await checkTongPlaceAllowState(
  this.tongPlacesService,
  body.tongPlaceUUID,
);
```

### 입력 검증 및 변환
```typescript
// Boolean 쿼리 파라미터 안전 변환
if (query.attendanceAccident) {
  query.attendanceAccident = transformWrapperControllerBoolean(
    String(query.attendanceAccident),
  );
}
```

## 📊 통계 연동

### 출근 통계 자동 업데이트
출근 승인시 다음 통계들이 자동으로 업데이트됩니다:
- ContractorAttendanceCount
- PartnerCompanyAttendanceCount (해당시)
- TongPlaceAttendanceCount

### 역할별 통계 분류
- `COMMON_MEMBER`: 일반 작업자 통계
- `ADMINISTRATOR/MANAGER/OWNER`: 관리자 통계
- `VIEWER`: 통계에서 제외

## 🔗 문서 시스템 연동

### 위험성 평가 문서
- 출근 승인시 관련 위험성평가 문서 자동 생성/업데이트
- TBM(Tool Box Meeting) 문서 처리
- 문서 승인 상태에 따른 FCM 알림

### 안전교육 문서
- 출근과 연동된 안전교육 이수 관리
- 교육 완료 여부에 따른 출근 승인 프로세스

## 🚀 성능 최적화

### 1. 병렬 처리
```typescript
// 여러 리소스 동시 업데이트
const [
  riskAndTBMDocuments,
  safetyEducationDocuments,
  contractorRiskAndTBMDocuments,
  contractorSafetyEducationDocuments,
] = await Promise.all([...]);
```

### 2. 트랜잭션 최적화
```typescript
// 이중 데이터베이스 트랜잭션 지원
await executeQueryAndOperationWithTransaction(
  this.dataSource,
  async (queryRunner, session) => {
    // MySQL 트랜잭션: queryRunner
    // MongoDB 트랜잭션: session
  }
);
```

### 3. 메모리 효율성
- 불필요한 관계 데이터 제거
- 중복 문서 제거 (`uniqBy`)
- 결과 객체 정규화

## 🔧 유틸리티 기능

### 검색 조건 생성
```typescript
// utils/getContractorAttendanceByKeywordCondition.ts
// 키워드 기반 동적 쿼리 조건 생성
```

### 기본 선택 필드 관리
```typescript
// constants/contractor-attendance.default-select.ts
// 기본 조회시 포함할 필드 정의
```

## 💡 개발 가이드라인

### 새로운 승인 타입 추가시
1. `ATTENDANCE_APPROVE_ENUM`에 새 타입 추가
2. 각 리소스별 승인 로직 구현
3. 관련 문서 처리 로직 추가
4. FCM 알림 로직 구현

### 에러 처리
모든 비즈니스 로직은 구조화된 에러 핸들러를 통해 처리:
```typescript
getSerializedErrorHandler(this.logger)
```

### 테스트 전략
- 3500줄의 광범위한 테스트 커버리지
- 복잡한 승인 플로우 시나리오 테스트
- 트랜잭션 롤백 테스트

## 🔄 연관 모듈

- **attendances**: 통합 출근 서비스
- **contractor-attendance-counts**: 시공사 출근 통계
- **tong-place-attendances**: 현장 출근 관리
- **documents**: 문서 관리 시스템
- **safety-educations**: 안전교육 관리
- **permissions**: 권한 관리 시스템

이 모듈은 현장통 시스템의 핵심적인 출근 관리 기능을 담당하며, 복잡한 다층 조직 구조와 실시간 알림, 문서 연동까지 모든 비즈니스 요구사항을 통합적으로 처리합니다.