# Contractor Attendance Infos Constants

## 개요

개인 근로자(Contractor) 출석 정보 조회 시 사용되는 TypeORM 선택 상수들을 정의하는 모듈입니다. 데이터베이스 조회 성능 최적화와 필요한 필드만 선택적으로 가져오기 위한 선택자 패턴을 구현합니다.

## 아키텍처 위치

```
src/handler/contractor-attendance-infos/constants/
├── contractor-attendance-info.default-select.ts    # 기본 필드 선택자
├── contractor-attendance-info.relation-select.ts   # 관계 포함 선택자
```

**우선순위**: P1 (핵심 비즈니스 기능)  
**도메인**: Attendance Management  
**레이어**: Configuration Layer (설정/상수)

## 핵심 구성 요소

### 1. ContractorAttendanceInfoDefaultSelect

**파일**: `contractor-attendance-info.default-select.ts`  
**타입**: `FindOptionsSelect<ContractorAttendanceInfo>`  
**목적**: 기본 필드 선택을 위한 TypeORM 쿼리 옵션

#### 선택 필드 목록

```typescript
{
  uuid: true,                    // 고유 식별자
  createdAt: true,              // 생성 일시
  updatedAt: true,              // 수정 일시
  deletedAt: true,              // 삭제 일시 (Soft Delete)
  firstAttendanceTime: true,    // 첫 출근 시간
  lastAttendanceTime: true,     // 마지막 출근 시간
  affiliatedCompany: true,      // 소속 회사
  attendanceApproved: true,     // 출근 승인 여부
  isFirstAttendance: true,      // 최초 출근 여부
  role: true,                   // 사용자 역할
  userUUID: true,               // 사용자 UUID (PK)
  contractorUUID: true,         // 근로자 UUID (PK)
  tongPlaceUUID: true,          // 현장 UUID (PK)
}
```

#### 특징

1. **기본 메타 필드**
   - 표준 Remo 엔티티 필드 (`uuid`, `createdAt`, `updatedAt`, `deletedAt`)
   - Soft Delete 지원을 위한 `deletedAt` 포함

2. **비즈니스 핵심 필드**
   - 출석 시간 정보 (`firstAttendanceTime`, `lastAttendanceTime`)
   - 승인 관련 필드 (`attendanceApproved`, `isFirstAttendance`)

3. **식별/필터링 필드**
   - 복합 기본 키 필드들 (`userUUID`, `contractorUUID`, `tongPlaceUUID`)
   - 역할 기반 필터링 (`role`)

### 2. ContractorAttendanceInfoWithTeamAndJobTitleSelect

**파일**: `contractor-attendance-info.relation-select.ts`  
**타입**: `FindOptionsSelect<ContractorAttendanceInfo>`  
**목적**: 관계 엔티티 포함 조회를 위한 확장된 선택자

#### 구성 요소

```typescript
{
  ...ContractorAttendanceInfoDefaultSelect,  // 기본 필드 상속
  team: TeamDefaultSelect,                   // 팀 정보 포함
  jobTitle: JobTitleDefaultSelect,           // 직책 정보 포함
}
```

#### 포함되는 관계 데이터

1. **Team 정보** (`TeamDefaultSelect`)
   - 팀 기본 정보 (팀명, UUID, 생성일시 등)
   - 팀 소속 관리를 위한 필수 정보

2. **JobTitle 정보** (`JobTitleDefaultSelect`)
   - 직책/직종 정보 (직책명, 코드, 설명 등)
   - 권한 관리 및 역할 분류를 위한 정보

## 기술적 구현

### TypeORM 선택자 패턴

```typescript
// 기본 사용
const basicInfo = await repository.find({
  select: ContractorAttendanceInfoDefaultSelect
});

// 관계 포함 사용
const detailedInfo = await repository.find({
  select: ContractorAttendanceInfoWithTeamAndJobTitleSelect,
  relations: ['team', 'jobTitle']
});
```

### 성능 최적화 전략

1. **필드 선택적 로딩**
   - 필요한 필드만 선택하여 네트워크 트래픽 감소
   - 데이터베이스 I/O 최적화

2. **관계 데이터 최적화**
   - 필요시에만 관계 데이터 포함
   - N+1 쿼리 문제 방지

3. **캐싱 친화적**
   - 일관된 선택 패턴으로 캐시 효율성 증대

## 사용 패턴

### 기본 조회

```typescript
// 서비스 계층에서 기본 정보만 필요한 경우
async findContractorAttendanceBasicInfo(userUUID: string) {
  return await this.repository.findOne({
    where: { userUUID },
    select: ContractorAttendanceInfoDefaultSelect
  });
}
```

### 상세 조회 (관계 포함)

```typescript
// 관리자 페이지에서 상세 정보가 필요한 경우
async findContractorAttendanceDetailedInfo(userUUID: string) {
  return await this.repository.findOne({
    where: { userUUID },
    select: ContractorAttendanceInfoWithTeamAndJobTitleSelect,
    relations: ['team', 'jobTitle']
  });
}
```

### API 응답 최적화

```typescript
// Controller에서 응답 데이터 제어
@Get('/basic-info')
async getBasicInfo(@Query() query: FindInfoDto) {
  return await this.service.findMany({
    select: ContractorAttendanceInfoDefaultSelect,
    where: query
  });
}

@Get('/detailed-info')
async getDetailedInfo(@Query() query: FindInfoDto) {
  return await this.service.findMany({
    select: ContractorAttendanceInfoWithTeamAndJobTitleSelect,
    relations: ['team', 'jobTitle'],
    where: query
  });
}
```

## 비즈니스 로직

### 데이터 접근 제어

1. **역할 기반 필터링**
   - `role` 필드를 통한 권한별 데이터 접근 제어
   - 관리자/일반 사용자별 다른 정보 제공

2. **현장별 정보 분리**
   - `tongPlaceUUID`를 통한 현장별 데이터 격리
   - 다중 현장 관리 지원

3. **승인 상태 관리**
   - `attendanceApproved`를 통한 승인 대기/완료 구분
   - `isFirstAttendance`를 통한 신규 근로자 식별

### 사용 시나리오

1. **관리자 대시보드**
   - 기본 정보로 목록 표시
   - 상세보기 시 관계 정보 포함

2. **모바일 앱**
   - 네트워크 효율성을 위해 기본 정보만 사용
   - 필요시 추가 API 호출

3. **보고서 생성**
   - 통계용으로 최소 필드만 선택
   - 대량 데이터 처리 시 성능 최적화

## 연관 컴포넌트

### 상위 의존성
- `ContractorAttendanceInfo` (엔티티)
- `TeamDefaultSelect` (팀 선택자)
- `JobTitleDefaultSelect` (직책 선택자)

### 관련 모듈
- `../entities/` - 엔티티 정의
- `teams/constants/` - 팀 선택자
- `job-titles/constants/` - 직책 선택자

### 사용하는 모듈
- Service 계층에서 데이터 조회 시 사용
- Controller 계층에서 응답 데이터 제어 시 사용

## 확장 가능성

### 추가 선택자 패턴

```typescript
// 통계용 선택자 (최소 필드)
export const ContractorAttendanceInfoStatsSelect = {
  uuid: true,
  firstAttendanceTime: true,
  lastAttendanceTime: true,
  attendanceApproved: true,
  role: true,
  contractorUUID: true,
  tongPlaceUUID: true,
};

// 관리자용 선택자 (모든 필드)
export const ContractorAttendanceInfoAdminSelect = {
  ...ContractorAttendanceInfoWithTeamAndJobTitleSelect,
  // 추가 관리자 전용 필드들...
};
```

### 동적 선택자 생성

```typescript
// 조건부 선택자 생성 함수
export function createDynamicSelect(
  includeTeam: boolean = false,
  includeJobTitle: boolean = false
): FindOptionsSelect<ContractorAttendanceInfo> {
  const baseSelect = { ...ContractorAttendanceInfoDefaultSelect };
  
  if (includeTeam) {
    baseSelect.team = TeamDefaultSelect;
  }
  
  if (includeJobTitle) {
    baseSelect.jobTitle = JobTitleDefaultSelect;
  }
  
  return baseSelect;
}
```

## 성능 고려사항

### 쿼리 최적화

1. **인덱스 활용**
   - 선택된 필드들이 적절한 인덱스를 활용하도록 설계
   - 복합 인덱스 고려

2. **메모리 사용량**
   - 필요한 필드만 선택하여 메모리 효율성 증대
   - 대량 데이터 조회 시 OOM 방지

3. **네트워크 트래픽**
   - 불필요한 데이터 전송 방지
   - 모바일 환경에서 데이터 절약

### 모니터링 포인트

- 각 선택자별 사용 빈도 분석
- 쿼리 실행 시간 모니터링
- 메모리 사용량 추적

## 코딩 표준

### 명명 규칙
- 선택자명: `{Entity}DefaultSelect`, `{Entity}With{Relations}Select`
- 파일명: `{entity-name}.{purpose}-select.ts`

### 구조화 원칙
- 기본 선택자를 기반으로 확장하는 패턴
- 관계 데이터는 명시적으로 포함 여부 결정
- 재사용 가능한 모듈화된 구조

---

*이 문서는 현장통 프로젝트의 개인 근로자 출석 정보 상수에 대한 기술 문서입니다. 새로운 선택자 추가나 수정 시 이 문서를 함께 업데이트해 주세요.*