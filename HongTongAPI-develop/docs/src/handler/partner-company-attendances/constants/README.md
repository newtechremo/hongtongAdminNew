# Partner Company Attendances Constants Documentation

## Overview

이 폴더는 협력업체 출석 관련 데이터베이스 쿼리 시 사용되는 **상수 정의**를 포함하고 있습니다. TypeORM의 `FindOptionsSelect` 타입을 활용하여 일관된 필드 선택 패턴을 제공합니다.

## Component Information

- **Path**: `./src/handler/partner-company-attendances/constants`
- **Type**: Configuration Module (Constants)
- **Priority**: P1 (Core Business Functionality)
- **Domain**: 협력업체 출석 관리 (Partner Company Attendance Management)

## Architecture

### 계층 구조
```
constants/
├── partner-company-attendance.default-select.ts    # 기본 필드 선택 정의
└── partner-company-attendance.relation-select.ts   # 관계 포함 필드 선택 정의
```

### 의존성 매트릭스
```
partner-company-attendance.relation-select.ts
├── → partner-company-attendance.default-select.ts
├── → users/constants/user.default-select.ts
├── → teams/constants/team.default-select.ts
├── → job-titles/constants/job-title.default-select.ts
├── → partner-companies/constants/partner-company.default-select.ts
├── → tong-places/constants/tong-place.default-select.ts
└── → entities/partner-company-attendance.entity.ts
```

## Core Implementation

### 1. 기본 필드 선택 (Default Select)

**파일**: `partner-company-attendance.default-select.ts`

#### 기본 선택 필드 (`PartnerCompanyAttendanceDefaultSelect`)
```typescript
// 핵심 출석 데이터 필드
- uuid: 고유 식별자
- createdAt, updatedAt, deletedAt: 감사 추적 필드
- attendanceDateLocal: 로컬 시간대 출근 날짜
- attendanceTime: 출근 시각
- attendanceDateUTC: UTC 출근 날짜 (검색용)
- leaveWorkTime: 퇴근 시각
- leaveWorkDateUTC: UTC 퇴근 날짜 (검색용)
- affiliatedCompany: 소속 회사명
- note: 출석 비고 (무사고, 시스템 퇴근 등)
- attendanceApproved: 출근 승인 여부
- isFirstAttendance: 최초 출근 여부
- role: 사용자 역할
- timeZone: 시간대 정보
```

#### PK 포함 선택 (`PartnerCompanyAttendanceWithPKSelect`)
```typescript
// 기본 필드 + 관계 키 필드
- ...PartnerCompanyAttendanceDefaultSelect
- user: 사용자 UUID
- partnerCompany: 협력업체 UUID  
- tongPlace: 현장 UUID
```

### 2. 관계 포함 선택 (Relation Select)

**파일**: `partner-company-attendance.relation-select.ts`

#### 전체 관계 선택 (`PartnerCompanyAttendanceWithRelationSelect`)
```typescript
// 모든 관련 엔티티 포함
- ...PartnerCompanyAttendanceDefaultSelect
- partnerCompany: PartnerCompanyDefaultSelect
- user: UserWithProfileWithOutPasswordSelect  
- team: TeamDefaultSelect
- jobTitle: JobTitleDefaultSelect
- tongPlace: TongPlaceDefaultSelect
```

#### 사용자-팀 선택 (`PartnerCompanyAttendanceWithUserTeamSelect`)
```typescript
// 사용자와 팀 정보만 포함 (경량화된 쿼리)
- ...PartnerCompanyAttendanceWithPKSelect
- user: UserWithoutPasswordSelect
- team: TeamDefaultSelect
```

## Business Logic & Rules

### 필드 선택 전략
1. **성능 최적화**: 필요한 필드만 선택하여 쿼리 성능 향상
2. **관계 관리**: 관계형 데이터 로딩 시 N+1 문제 방지
3. **보안**: 민감 정보(비밀번호 등) 제외
4. **타임존 지원**: 로컬/UTC 시간 모두 제공

### 사용 패턴
- **기본 쿼리**: `PartnerCompanyAttendanceDefaultSelect` 사용
- **상세 조회**: `PartnerCompanyAttendanceWithRelationSelect` 사용  
- **검색 결과**: `PartnerCompanyAttendanceWithUserTeamSelect` 사용
- **관계 키만**: `PartnerCompanyAttendanceWithPKSelect` 사용

## Integration Points

### Database Layer
- **TypeORM FindOptionsSelect**: 타입 안전한 필드 선택
- **Entity Relations**: 협력업체-사용자-현장-팀-직책 관계 지원
- **Performance**: 선택적 필드 로딩으로 성능 최적화

### Service Layer
```typescript
// 사용 예시
const attendances = await this.repository.find({
  select: PartnerCompanyAttendanceWithRelationSelect,
  where: { ... },
  relations: ['user', 'partnerCompany', 'tongPlace', 'team', 'jobTitle']
});
```

### API Layer
- **응답 타입**: DTO 생성 시 선택된 필드와 매핑
- **검색 기능**: 관계 정보 포함/제외 선택 가능
- **페이지네이션**: 최적화된 필드 선택으로 성능 향상

## Technical Specifications

### TypeORM Integration
```typescript
type FindOptionsSelect<Entity> = {
  [P in keyof Entity]?: boolean | FindOptionsSelect<Entity[P]>;
}
```

### 관계 엔티티 참조
- `User`: 사용자 정보 (프로필 포함, 비밀번호 제외)
- `PartnerCompany`: 협력업체 기본 정보
- `TongPlace`: 현장 기본 정보  
- `Team`: 팀 기본 정보
- `JobTitle`: 직책/직종 정보

### 성능 특성
- **메모리 효율성**: 필요 필드만 로드
- **네트워크 효율성**: 불필요한 데이터 전송 방지
- **쿼리 최적화**: 선택적 JOIN 실행

## Reconstruction Guidelines

### 새로운 선택 패턴 추가
1. **명명 규칙**: `PartnerCompanyAttendance[용도]Select` 형식 사용
2. **재사용성**: 기존 선택 패턴 확장 (`...기본선택`)
3. **관계 관리**: 필요한 관계만 포함하여 성능 고려
4. **타입 안전성**: TypeORM 타입 활용

### 유지보수 포인트
1. **엔티티 변경 시**: 선택 필드 동기화 필요
2. **성능 모니터링**: 쿼리 실행 계획 확인
3. **관계 추가 시**: 새로운 선택 패턴 고려
4. **API 변경 시**: 응답 DTO와 선택 필드 매핑 확인

### 코드 품질 기준
- **일관성**: 다른 도메인의 select 패턴과 일치
- **명확성**: 선택 목적이 명확한 네이밍
- **효율성**: 불필요한 필드 제외
- **확장성**: 새로운 요구사항 대응 가능

## Domain Context

이 상수들은 **협력업체 출석 관리 도메인**의 핵심 구성요소로, 현장통 시스템에서 협력업체 소속 근로자들의 출입 기록을 효율적으로 관리하기 위한 데이터 선택 패턴을 제공합니다. 

### 비즈니스 가치
- **정확한 근태 관리**: 협력업체별 출입 시간 추적
- **현장 안전 관리**: 현장 내 인원 현황 파악
- **노무 관리**: 근로시간 및 출근 승인 관리
- **통계 분석**: 출석 데이터 기반 인사이트 제공