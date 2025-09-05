# Contractor Attendance Counts 모듈 분석

## 📋 개요
`contractor-attendance-counts` 모듈은 시공사(Contractor) 단위의 출근 통계를 전문적으로 관리하는 모듈입니다. 개별 시공사의 일별, 기간별 출근 통계를 수집, 저장, 조회하는 역할을 담당하며, 현장통 시스템의 핵심 통계 엔진의 일부를 구성합니다.

## 🏗️ 아키텍처 구조

### 모듈 구성
```
contractor-attendance-counts/
├── contractor-attendance-counts.module.ts              # NestJS 모듈 정의
├── contractor-attendance-counts.controller.ts          # REST API 엔드포인트
├── contractor-attendance-counts.controller.spec.ts     # 컨트롤러 테스트 (2153줄)
├── contractor-attendance-counts-detail.controller.spec.ts # 상세 컨트롤러 테스트
├── contractor-attendance-counts.service.ts             # 비즈니스 로직
├── contractor-attendance-counts.service.spec.ts        # 서비스 테스트
├── contractor-attendance-counts.provider.ts            # 데이터베이스 프로바이더
├── constants/
│   └── contractor-attendance-count.default-select.ts   # 기본 조회 필드
└── entities/
    └── contractor-attendance-count.entity.ts          # TypeORM 엔티티
```

### 의존성 구조
```mermaid
graph TD
    A[ContractorAttendanceCountsController] --> B[ContractorAttendanceCountsService]
    B --> C[ContractorAttendanceCount Entity]
    B --> D[Repository Pattern]
    A --> E[Transaction Management]
    B --> F[Date/Timezone Utils]
```

## 🏢 엔티티 구조

### ContractorAttendanceCount 엔티티
```typescript
@Entity()
export class ContractorAttendanceCount extends HongTongAttendanceCountEntity {
  // 복합 기본키 구조
  @PrimaryColumn({ name: 'contractorUUID', type: 'uuid' })
  contractor: Contractor | (Contractor & string) | string;
  
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;
  
  // HongTongAttendanceCountEntity로부터 상속받는 필드들:
  // - targetDay: Date (통계 대상 날짜)
  // - counting: number (총 출근 수)
  // - administratorCounting: number (관리자 출근 수)
  // - commonMemberCounting: number (일반 멤버 출근 수)
  // - firstAttendanceAdministratorCounting: number
  // - firstAttendanceCommonMemberCounting: number  
  // - elderlyAdministratorCounting: number (65세 이상 관리자)
  // - elderlyCommonMemberCounting: number (65세 이상 일반 멤버)
  // - leaveWorkCounting: number (퇴근 완료 수)
  // - leaveWorkAdministratorCounting: number
  // - leaveWorkCommonMemberCounting: number
  // - leaveWorkAdministratorAccidentCounting: number (사고 퇴근)
  // - leaveWorkCommonMemberAccidentCounting: number
}
```

### 관계 구조
- `Contractor` (Many-to-One): CASCADE 삭제 적용
- `TongPlace` (Many-to-One): 현장 정보 참조

## 🔧 핵심 서비스 기능

### 1. 출근 통계 조회
```typescript
async findOneContractorAttendanceCount(
  params: FindContractorAttendanceCountDto,
  queryRunner?: QueryRunner
): Promise<ContractorAttendanceCount>
```

#### 특징
- 특정 날짜, 시공사, 현장에 대한 통계 조회
- 트랜잭션 지원 (QueryRunner 선택적 사용)
- Repository 패턴으로 데이터 접근 추상화

### 2. 출근 통계 생성
```typescript
async createContractorAttendanceCount(
  params: CreateContractorAttendanceCountDto,
  queryRunner?: QueryRunner
): Promise<ContractorAttendanceCount>
```

#### 초기화 규칙
- 모든 카운트 필드는 0으로 초기화
- `targetDay`는 입력된 시간을 해당 현장 타임존 기준 일자로 변환
- `targetDayUTC`는 UTC 기준으로 저장

### 3. 출근 통계 증가
```typescript
async increaseContractorAttendanceCount(
  params: UpdateContractorAttendanceCountDto,
  queryRunner?: QueryRunner
): Promise<ContractorAttendanceCount>
```

#### 증가 로직
- 기존 통계에 새로운 값을 더함 (덮어쓰기가 아님)
- 역할별, 연령별, 출근 유형별 세분화된 통계 관리
- 원자적 업데이트 보장

### 4. 출근 통계 조건부 업데이트
```typescript
async updateContractorAttendanceCountByFindParams(
  updateParams: UpdateContractorAttendanceCountDto,
  findParams: FindContractorAttendanceCountDto,
  queryRunner?: QueryRunner
): Promise<ContractorAttendanceCount>
```

#### 사용 사례
- 퇴근 처리시 통계 업데이트
- 사고 발생시 사고 카운트 증가
- 특정 조건의 통계만 선별적 업데이트

## 📊 통계 분류 체계

### 1. 역할별 분류
```typescript
// 관리자 계층 (ADMINISTRATOR, MANAGER, OWNER, CO_OWNER)
administratorCounting += 1;
firstAttendanceAdministratorCounting += 1; // 최초 출근시
elderlyAdministratorCounting += 1; // 65세 이상시

// 일반 작업자 (COMMON_MEMBER)  
commonMemberCounting += 1;
firstAttendanceCommonMemberCounting += 1; // 최초 출근시
elderlyCommonMemberCounting += 1; // 65세 이상시

// 관찰자 (VIEWER)
// 카운트하지 않음
```

### 2. 출근 유형별 분류
- **최초 출근**: `isFirstAttendance: true`인 경우
- **권한 있는 출근**: 기존 권한으로 출근하는 경우
- **퇴근 완료**: `leaveWorkTime`이 설정된 경우

### 3. 연령별 분류
```typescript
// 65세 이상 고령자 체크
if (birthDay && differenceInYears(new Date(), new Date(birthDay)) >= 65) {
  elderlyAdministratorCounting += 1; // 또는 elderlyCommonMemberCounting
}
```

### 4. 사고 관련 분류
- **일반 퇴근**: 정상적인 퇴근 처리
- **사고 퇴근**: `attendanceAccident: true`인 경우

## 🕐 시간 처리 패턴

### 타임존 정규화
```typescript
// 입력 시간을 현장 타임존 기준으로 변환
const targetDay = moment
  .tz(params.attendanceTime, tongPlace.timeZoneLocale)
  .startOf('day')  // 해당 일자의 00:00:00으로 정규화
  .toDate();

// UTC 버전도 별도 저장
const targetDayUTC = moment(targetDay).startOf('day').toDate();
```

### 일별 통계 관리
- 각 통계 레코드는 특정 날짜에 대응
- 동일한 날짜에 여러 번 출근해도 통계는 누적
- 자정을 기준으로 일자 구분

## 🔄 데이터 플로우

### 출근 승인시 통계 업데이트 플로우
```mermaid
graph TD
    A[출근 승인 요청] --> B[해당 날짜 통계 조회]
    B --> C[통계 레코드 존재?]
    C -->|No| D[새 통계 레코드 생성]
    C -->|Yes| E[기존 통계 레코드 조회]
    D --> F[역할별 카운트 증가]
    E --> F
    F --> G[나이 체크 후 고령자 카운트]
    G --> H[최초 출근 체크]
    H --> I[통계 저장]
```

### 퇴근 처리시 통계 업데이트 플로우
```mermaid
graph TD
    A[퇴근 처리 요청] --> B[해당 출근 기록 조회]
    B --> C[퇴근 시간 업데이트]
    C --> D[퇴근 통계 증가]
    D --> E[사고 여부 체크]
    E -->|사고| F[사고 퇴근 카운트 증가]
    E -->|정상| G[일반 퇴근 카운트 증가]
    F --> H[통계 저장]
    G --> H
```

## 🔍 조회 패턴

### 기본 조회 필드
```typescript
// constants/contractor-attendance-count.default-select.ts
// 성능 최적화를 위한 필요한 필드만 선택적 조회
export const CONTRACTOR_ATTENDANCE_COUNT_DEFAULT_SELECT = [
  'uuid',
  'targetDay', 
  'targetDayUTC',
  'counting',
  'administratorCounting',
  'commonMemberCounting',
  // ... 기타 필수 필드들
];
```

### 동적 쿼리 조건
```typescript
// FindContractorAttendanceCountDto 기반 유연한 조회
const findOptions: FindOneOptions<ContractorAttendanceCount> = {
  where: {
    targetDay: params.targetDay,
    contractorUUID: params.contractorUUID,
    tongPlaceUUID: params.tongPlaceUUID,
  },
  select: CONTRACTOR_ATTENDANCE_COUNT_DEFAULT_SELECT,
};
```

## 🚀 성능 최적화

### 1. 인덱스 전략
- 복합 기본키 (`contractorUUID`, `tongPlaceUUID`, `targetDay`)
- 날짜 기반 조회 최적화

### 2. 트랜잭션 관리
```typescript
// 선택적 트랜잭션 지원
if (queryRunner) {
  return await queryRunner.manager.findOne(ContractorAttendanceCount, findOptions);
} else {
  return await this.contractorAttendanceCountRepository.findOne(findOptions);
}
```

### 3. 배치 처리 고려
- 대량 통계 업데이트시 배치 처리 가능한 구조
- 통계 집계 작업의 비동기 처리 지원

## 🔗 통합 패턴

### 상위 모듈과의 연동
```typescript
// attendance-counts 모듈에서 활용
const contractorAttendanceCount = 
  await this.contractorAttendanceCountsService.findOneContractorAttendanceCount(
    findParams,
    queryRunner
  );
```

### 다른 통계 모듈과의 일관성
- `PartnerCompanyAttendanceCount`와 동일한 패턴
- `TongPlaceAttendanceCount`와 동일한 패턴
- 통계 필드 구조 표준화

## 💡 개발 가이드라인

### 새로운 통계 필드 추가시
1. `HongTongAttendanceCountEntity` 기본 클래스 수정
2. 모든 `*AttendanceCount` 엔티티에 자동 반영
3. DTO 클래스들 업데이트
4. 업데이트 로직에 새 필드 처리 추가

### 성능 고려사항
- 통계 조회시 필요한 필드만 선택
- 대량 데이터 처리시 페이징 적용
- 집계 작업은 데이터베이스 레벨에서 수행

### 테스트 전략
- 역할별 카운트 정확성 테스트
- 타임존 변환 테스트
- 트랜잭션 롤백 테스트
- 동시성 처리 테스트

## 📈 확장성 고려사항

### 1. 새로운 역할 타입 추가
현재 역할 분류 시스템을 확장하여 새로운 역할 타입을 쉽게 추가할 수 있습니다.

### 2. 세분화된 통계
부서별, 팀별, 프로젝트별 등 더 세분화된 통계 축 추가 가능합니다.

### 3. 실시간 대시보드
현재 구조는 실시간 대시보드나 리포팅 시스템과 쉽게 연동할 수 있습니다.

## 🔄 연관 모듈

- **attendance-counts**: 통합 출근 통계 서비스
- **contractor-attendances**: 개별 시공사 출근 기록
- **partner-company-attendance-counts**: 협력사 통계 (동일 패턴)
- **tong-place-attendance-counts**: 현장 통계 (동일 패턴)
- **attendances**: 출근 승인 프로세스

이 모듈은 현장통 시스템의 통계 엔진에서 시공사 차원의 데이터를 담당하며, 정확하고 일관된 출근 통계를 통해 비즈니스 인사이트와 현장 관리 기능을 지원합니다.