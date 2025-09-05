# Partner Company Attendances Entities Documentation

## Overview

이 폴더는 협력업체 출석 관리의 **데이터 모델** 정의를 포함하고 있습니다. TypeORM을 사용하여 MySQL 데이터베이스의 테이블 구조와 관계를 정의하며, 협력업체 소속 근로자들의 출입 기록을 관리합니다.

## Component Information

- **Path**: `./src/handler/partner-company-attendances/entities`
- **Type**: Data Model (Entity)
- **Priority**: P1 (Core Business Functionality)
- **Domain**: 협력업체 출석 관리 (Partner Company Attendance Management)

## Architecture

### 데이터베이스 스키마
```sql
Table: partner_company_attendances
├── Composite Primary Key:
│   ├── userUUID (UUID, FK -> users.uuid)
│   ├── partnerCompanyUUID (UUID, FK -> partner_companies.uuid)
│   └── tongPlaceUUID (UUID, FK -> tong_places.uuid)
├── Attendance Data:
│   ├── attendanceDateLocal (STRING, 로컬 날짜)
│   ├── attendanceTime (DATETIME, 출근 시각)
│   ├── attendanceDateUTC (STRING, UTC 날짜)
│   ├── leaveWorkTime (DATETIME, 퇴근 시각)
│   └── leaveWorkDateUTC (STRING, UTC 퇴근 날짜)
├── Business Data:
│   ├── affiliatedCompany (STRING, 소속 회사)
│   ├── note (ENUM, 출석 비고)
│   ├── attendanceApproved (BOOLEAN, 승인 여부)
│   ├── isFirstAttendance (BOOLEAN, 최초 출근)
│   └── role (ENUM, 사용자 역할)
├── Optional Relations:
│   ├── jobTitleUUID (UUID, FK -> job_titles.uuid)
│   └── teamUUID (UUID, FK -> teams.uuid)
└── Inherited from HongTongAttendanceEntity:
    ├── uuid (UUID, 고유 식별자)
    ├── timeZone (STRING, 시간대)
    ├── createdAt (TIMESTAMP)
    ├── updatedAt (TIMESTAMP)
    └── deletedAt (TIMESTAMP, soft delete)
```

### 상속 계층구조
```
BaseEntity (TypeORM)
└── RemoBaseEntity (프로젝트 공통)
    └── RemoBaseWIthOutPKParanoidEntity (Soft Delete)
        └── HongTongAttendanceEntity (출석 공통)
            └── PartnerCompanyAttendance (협력업체 출석)
```

## Core Implementation

### Entity 정의

**파일**: `partner-company-attendance.entity.ts`

#### 복합 기본 키 (Composite Primary Key)
```typescript
@PrimaryColumn({ name: 'userUUID', type: 'uuid' })
user: User | (User & string) | string;

@PrimaryColumn({ name: 'partnerCompanyUUID', type: 'uuid' })
partnerCompany: PartnerCompany | (PartnerCompany & string) | string;

@PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
tongPlace: TongPlace | (TongPlace & string) | string;
```

#### 필수 관계 (Required Relations)
1. **User**: 출근한 사용자
   - `ManyToOne` 관계
   - `onDelete` 미설정 (사용자 삭제 시 출석 기록 보존)
   - Promise 기반 지연 로딩: `user.partnerCompanyAttendanceList`

2. **PartnerCompany**: 출근 기록될 협력업체
   - `ManyToOne` 관계
   - `onDelete: 'CASCADE'` (협력업체 삭제 시 출석 기록도 삭제)
   - Promise 기반 지연 로딩: `partnerCompany.partnerCompanyAttendanceList`

3. **TongPlace**: 출근한 현장
   - `ManyToOne` 관계
   - CASCADE 정책 미설정 (현장 독립적 관리)

#### 선택적 관계 (Optional Relations)
1. **JobTitle**: 직책/직종
   - `@ManyToOne(() => JobTitle)`
   - NULL 허용 (직책 미지정 가능)

2. **Team**: 소속 팀
   - `@ManyToOne(() => Team)`  
   - NULL 허용 (팀 미소속 가능)

## Business Logic & Rules

### 출석 데이터 관리
1. **복합 키 설계**: 한 사용자가 같은 협력업체로 같은 현장에 중복 출근 방지
2. **시간대 지원**: 로컬 시간과 UTC 시간 모두 저장
3. **승인 시스템**: 출근 기록의 승인/미승인 상태 관리
4. **최초 출근**: 신규 직원의 첫 출근 여부 추적

### 데이터 무결성
1. **참조 무결성**: 외래키 제약으로 관련 엔티티 존재 보장
2. **CASCADE 정책**: 협력업체 삭제 시 관련 출석 기록 자동 삭제
3. **Soft Delete**: 논리적 삭제로 이력 보존
4. **감사 추적**: 생성/수정 시간 자동 관리

### 비즈니스 규칙
1. **출근 승인**: `attendanceApproved` 필드로 관리자 승인 필요
2. **출석 비고**: `ATTENDANCE_NOTE` enum으로 표준화된 비고 관리
3. **소속 회사**: 협력업체와 별도로 실제 소속 회사명 기록 가능
4. **역할 기반**: 사용자의 현장 내 역할에 따른 권한 차등 적용

## Integration Points

### Database Layer
- **MySQL 테이블**: `partner_company_attendances`
- **인덱스 전략**: 복합 기본 키 + 날짜 필드 인덱스
- **외래키 제약**: 관련 엔티티와의 참조 무결성

### Service Layer
```typescript
// 출석 등록
const attendance = await this.repository.save({
  user: userUUID,
  partnerCompany: partnerCompanyUUID,
  tongPlace: tongPlaceUUID,
  attendanceTime: new Date(),
  attendanceDateLocal: formatLocalDate(date, timeZone),
  attendanceDateUTC: formatUTCDate(date),
  // ...
});

// 퇴근 처리
await this.repository.update(
  { user: userUUID, partnerCompany: partnerCompanyUUID, tongPlace: tongPlaceUUID },
  { 
    leaveWorkTime: new Date(),
    leaveWorkDateUTC: formatUTCDate(new Date())
  }
);
```

### API Layer
- **복합 키 조회**: 세 개의 UUID로 특정 출석 기록 식별
- **관계 데이터**: 사용자, 협력업체, 현장 정보 포함 응답
- **필터링**: 날짜, 승인 상태, 현장별 출석 기록 조회

## Technical Specifications

### TypeORM 설정
```typescript
@Entity()
export class PartnerCompanyAttendance extends HongTongAttendanceEntity {
  // 복합 기본 키 + 관계 정의
  @ManyToOne(() => User, (user) => user.partnerCompanyAttendanceList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | (User & string) | string;
}
```

### 타입 정의
- **Union Types**: `User | (User & string) | string`
  - Entity 객체 또는 UUID 문자열 모두 허용
  - 타입 안전성과 유연성 균형

### 관계 설정
- **지연 로딩**: Promise 기반 관계 로딩
- **JOIN 전략**: 필요 시에만 관련 엔티티 로드
- **CASCADE 정책**: 선택적 적용 (협력업체만 CASCADE)

## Reconstruction Guidelines

### 새로운 필드 추가
1. **마이그레이션**: TypeORM 마이그레이션 스크립트 생성
2. **인덱스 고려**: 검색 성능을 위한 인덱스 설계
3. **NULL 정책**: 기존 데이터 호환성 고려
4. **API 영향**: 응답 DTO 업데이트 필요

### 관계 수정
1. **외래키 제약**: 데이터 무결성 영향 검토
2. **CASCADE 정책**: 삭제 정책 신중히 설정
3. **성능 영향**: N+1 쿼리 문제 방지
4. **비즈니스 로직**: 서비스 레이어 업데이트

### 인덱스 최적화
1. **복합 인덱스**: 검색 패턴에 맞는 인덱스 설계
2. **날짜 인덱스**: 시간 범위 검색 최적화
3. **부분 인덱스**: 특정 조건 검색 최적화
4. **성능 모니터링**: 쿼리 실행 계획 분석

### 데이터 마이그레이션
```sql
-- 예시: 새 필드 추가
ALTER TABLE partner_company_attendances 
ADD COLUMN new_field VARCHAR(255) NULL;

-- 인덱스 추가
CREATE INDEX idx_attendance_date_utc 
ON partner_company_attendances(attendanceDateUTC);
```

## Domain Context

이 엔티티는 **협력업체 출석 관리 도메인**의 핵심 데이터 모델로, 현장통 시스템에서 협력업체 소속 근로자들의 출입 기록을 정확하고 효율적으로 관리합니다.

### 비즈니스 가치
- **정확한 근태 관리**: 협력업체별 근로자 출입 시간 정확한 기록
- **현장 안전 관리**: 현장 내 인원 현황 실시간 파악
- **노무 관리 지원**: 근로시간 계산 및 출근 승인 프로세스
- **법규 준수**: 건설업 안전관리 법규 요구사항 충족
- **통계 분석**: 출석 데이터 기반 현장 운영 효율성 분석

### 현장통 생태계에서의 역할
- **TongPlace**: 현장 중심의 출석 관리
- **PartnerCompany**: 협력업체 관리 시스템과 연동
- **User**: 통합 사용자 관리와 연계
- **Permission**: 역할 기반 접근 제어 지원