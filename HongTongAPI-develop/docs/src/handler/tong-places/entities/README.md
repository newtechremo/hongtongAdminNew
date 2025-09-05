# TongPlace Entities Documentation

## Overview

The `src/handler/tong-places/entities` folder contains the core data models for the TongPlace (현장) domain, which represents construction sites/workplaces in the HongTong system. This is a P1 priority component that serves as the central entity coordinating all construction site operations.

## Architecture Context

### Domain Positioning
- **Priority**: P1 (Core business functionality)
- **Domain**: TongPlace Core - Central workplace management entity
- **System Role**: Hub entity that connects contractors, partner companies, attendances, permissions, and safety management
- **Database Strategy**: Primary MySQL entity with MongoDB document support
- **Relationships**: Highly connected with 15+ related entities

### Technical Implementation
- **Framework**: TypeORM with MySQL
- **Base Class**: `RemoBaseParanoidVersioningEntity` (soft delete + versioning)
- **Patterns**: Promise-based lazy loading, comprehensive relationship mapping
- **Validation**: TypeORM column validation with business constraints
- **Documentation**: Swagger/OpenAPI with detailed Korean descriptions

## File Structure (2 files)

```
entities/
├── tong-place.entity.ts      # Main TongPlace entity (463 lines)
└── tong-place.interface.ts   # ITongPlace interface definition (36 lines)
```

## Core Entity Analysis

### 1. TongPlace Entity (Main Entity)

**Purpose**: Central entity representing construction sites with comprehensive business logic and relationships

**Base Class Hierarchy**:
```
TongPlace 
  extends RemoBaseParanoidVersioningEntity
    extends RemoBaseParanoidEntity  
      extends RemoBaseEntity
        extends BaseEntity
```

**Inherited Fields**:
- `id`: Primary key (auto-increment)
- `uuid`: Unique identifier (UUID v4)
- `createdAt`, `updatedAt`: Timestamps
- `deletedAt`: Soft delete support
- `version`: Optimistic locking version

### 2. Core Business Fields

#### State Management (3 state fields)
```typescript
// 1. 운영 상태 (공사 진행 상태)
state: TongPlaceStateType;
// NOT_STARTED → IN_OPERATION → COMPLETED/STOPPED

// 2. 허용 상태 (승인 상태)  
allowState: PERMISSION_STATE;
// REQUESTED → ALLOWED/DISALLOWED

// 3. 초기화 상태 (템플릿 데이터 초기화)
initializationState: number;
// CREATED → INITIALIZING → COMPLETED
```

#### Basic Information (8 core fields)
```typescript
industryClassification: TONG_PLACE_INDUSTRY;    // 건설/산업 구분
name: string;                                   // 현장명 (필수)
placeClassification: TONG_PLACE_CONTRACTOR;     // 시공사 구분
constructionType: TONG_PLACE_TYPE;             // 건축/토목/플랜트/기타
constructionAmount: number;                     // 공사금액(백만원)
tongPlaceNumber: string;                        // 현장 전화번호
locale: string;                                 // 지역설정 (기본: ko-KR)
timeZoneLocale: TIME_ZONE;                     // 타임존 (기본: Asia/Seoul)
```

#### Construction Period & Location (7 fields)
```typescript
constructionStartDate: Date;        // 공사 시작일 (필수)
constructionEndDate: Date;          // 공사 종료일 (필수)
address: string;                    // 현장 주소 (필수)
addressDetail?: string;             // 상세 주소
longitude?: number;                 // 경도 (decimal 11,8)
latitude?: number;                  // 위도 (decimal 10,8)
```

#### Business Registration (6 fields)
```typescript
contractorName?: string;                      // 시공사명
affiliatedCompany?: string;                   // 단독현장 소속명
businessRegisterNumber?: string;              // 현장 사업자등록번호
dunsNumber?: string;                         // 현장 D-U-N-S 번호
workersCompensationClaimNumber?: string;     // 산재 개시 번호
```

#### Media & Configuration (3 fields)
```typescript
placeImg?: string;                    // 현장 사진 URL
businessRegisterNumberImg?: string;   // 사업자등록증 이미지 URL  
useSystemLeave: boolean;             // 시스템 퇴근 사용 여부 (기본: true)
```

### 3. Relationship Mapping (15+ relationships)

#### Core Ownership Relationship
```typescript
// 현장 소유자 (1:N)
@ManyToOne(() => User, (owner) => owner.tongPlaceList)
owner: User;
ownerUUID: string;  // 외래키
```

#### Permission & Access Control (3 relationships)
```typescript
// 1. 현장 권한 관리 (1:N)
@OneToMany(() => TongPlacePermission, (permission) => permission.tongPlace)
tongPlacePermissionList: Promise<TongPlacePermission[]>;

// 2. 권한 프로필 (1:N)  
@OneToMany(() => TongPlacePermissionProfile, (profile) => profile.tongPlace)
tongPlacePermissionProfileList: Promise<TongPlacePermissionProfile[]>;

// 3. 현장 팀 (1:N)
@OneToMany(() => TongPlaceTeam, (team) => team.tongPlace)
tongPlaceTeamList: Promise<TongPlaceTeam[]>;
```

#### Attendance Management (2 relationships)
```typescript
// 1. 출근 기록 (1:N)
@OneToMany(() => TongPlaceAttendance, (attendance) => attendance.tongPlace)
tongPlaceAttendanceList: Promise<TongPlaceAttendance[]>;

// 2. 출근 통계 (1:N)
@OneToMany(() => TongPlaceAttendanceCount, (count) => count.tongPlace)
tongPlaceAttendanceCountList: Promise<TongPlaceAttendanceCount[]>;
```

#### Construction Partners (3 relationships)
```typescript
// 1. 시공사 (N:1)
@ManyToOne(() => Contractor, (contractor) => contractor.tongPlaceList)
contractor: Promise<Contractor>;

// 2. 컨소시움 (N:1)
@ManyToOne(() => Consortium, (consortium) => consortium.tongPlaceList)  
consortium: Promise<Consortium>;

// 3. 협력업체 참여 (1:N)
@OneToMany(() => PartnerCompanyJoinToTongPlace, (join) => join.tongPlace)
partnerCompanyJoinToTongPlaceList: Promise<PartnerCompanyJoinToTongPlace>[];
```

#### Job & Risk Management (2 relationships)
```typescript
// 1. 현장 직책 (1:N)
@OneToMany(() => TongPlaceJobTitle, (jobTitle) => jobTitle.tongPlace)
tongPlaceJobTitleList: Promise<TongPlaceJobTitle[]>;

// 2. 위험 카테고리 (1:N)
@OneToMany(() => TongPlaceRiskMajorCategory, (category) => category.tongPlace)  
majorCategories: TongPlaceRiskMajorCategory[];
```

#### Business Process (3 relationships)
```typescript
// 1. 결제 관리 (1:N)
@OneToMany(() => Payment, (payment) => payment.subscriber)
payments: Promise<Payment>;

// 2. 승인 라인 (1:N)
@OneToMany(() => ApprovalLine, (line) => line.tongPlace)
approvalLineList: Promise<ApprovalLine[]>;

// 3. 현장 생성 트랜잭션 (1:1)
@OneToOne(() => CreateTongPlacesTransactionEntity)
createTongPlaceTransaction: CreateTongPlacesTransactionEntity | string;
```

### 4. ITongPlace Interface

**Purpose**: TypeScript 인터페이스로 TongPlace의 핵심 비즈니스 필드 정의

**Key Features**:
- 관계 필드 제외한 순수 비즈니스 데이터만 포함
- 타입 안전성 보장
- 다른 모듈에서 TongPlace 타입 참조 시 사용

**Interface Structure**:
```typescript
export interface ITongPlace {
  // 상태 관리
  state: TongPlaceStateType;
  allowState: PERMISSION_STATE;
  allowStateSorting: number;
  initializationState: number;
  
  // 기본 정보
  industryClassification: TONG_PLACE_INDUSTRY;
  name: string;
  placeClassification: TONG_PLACE_CONTRACTOR;
  constructionType: TONG_PLACE_TYPE;
  constructionAmount: number;
  
  // 위치 및 연락처  
  address: string;
  addressDetail?: string;
  longitude?: number;
  latitude?: number;
  tongPlaceNumber: string;
  locale: string;
  timeZoneLocale: TIME_ZONE;
  
  // 기간 및 설정
  constructionStartDate: Date;
  constructionEndDate: Date;  
  useSystemLeave: boolean;
  
  // 비즈니스 등록 정보
  contractorName?: string;
  affiliatedCompany?: string;
  businessRegisterNumber?: string;
  dunsNumber?: string;
  workersCompensationClaimNumber?: string;
  
  // 미디어
  placeImg?: string;
  businessRegisterNumberImg?: string;
}
```

## Business Logic Patterns

### 1. State Machine Pattern
```typescript
// 현장 상태 전이 로직
NOT_STARTED → IN_OPERATION → COMPLETED
           ↘     ↓        ↗
             STOPPED ────┘
             
// 날짜 기반 자동 상태 변경
// constructionStartDate 도달 시: NOT_STARTED → IN_OPERATION  
// constructionEndDate 초과 시: IN_OPERATION → COMPLETED
// 중단 요청 시: 현재상태 → STOPPED
```

### 2. Permission State Management
```typescript
// 승인 상태 관리 패턴
REQUESTED (기본값) → ALLOWED (승인) 
                  → DISALLOWED (거부)
                  
// allowStateSorting으로 정렬 최적화
// REQUESTED:0, ALLOWED:1, DISALLOWED:2
```

### 3. Initialization State Tracking
```typescript
// 템플릿 데이터 초기화 진행상태
CREATED → INITIALIZING → COMPLETED

// 초기화 완료 전까지는 제한된 기능만 사용 가능
```

### 4. Geographic Data Management
```typescript
// 고정밀 좌표 데이터
longitude: decimal(11,8)  // ±180도, 소수점 8자리
latitude: decimal(10,8)   // ±90도, 소수점 8자리

// MongoDB 2dsphere 인덱스와 동기화
// tongPlaceCoordinated: [longitude, latitude]
```

## Database Design Patterns

### 1. Cascade Delete Strategy
```typescript
// 시공사 삭제 시 현장도 함께 삭제
@ManyToOne(() => Contractor, {onDelete: 'CASCADE'})
contractor: Promise<Contractor>;
```

### 2. Promise-based Lazy Loading
```typescript
// 성능 최적화를 위한 지연 로딩
tongPlacePermissionList: Promise<TongPlacePermission[]>;
// 필요 시에만 관계 데이터 로드
```

### 3. Soft Delete Support
```typescript
// RemoBaseParanoidVersioningEntity 상속으로
// deletedAt 필드 자동 관리
// 실제 삭제 대신 논리적 삭제
```

### 4. Version Control
```typescript
// Optimistic Locking으로 동시 수정 방지
// version 필드 자동 증가
```

## Integration Points

### 1. MongoDB Document Sync
- MySQL TongPlace ↔ MongoDB TongPlaceDocument 동기화
- 좌표 데이터: MySQL decimal ↔ MongoDB 2dsphere
- 문서 기반 위험성평가 데이터 관리

### 2. File Storage Integration
- `placeImg`: S3 CloudFront URL
- `businessRegisterNumberImg`: S3 CloudFront URL
- URL 길이 제한: `URL_LENGTH_CONSTANT`

### 3. Payment System Integration
- 현장별 구독 플랜 관리
- 결제 내역 추적
- 할당량 관리 연동

### 4. Permission System Integration
- 계층적 권한 구조: TongPlace → Team → User
- 역할 기반 접근 제어 (RBAC)
- 승인 워크플로우 지원

## Performance Considerations

### 1. Relationship Loading Strategy
```typescript
// 기본: 지연 로딩 (Promise<T>)
tongPlacePermissionList: Promise<TongPlacePermission[]>;

// 즉시 로딩이 필요한 경우만 명시적 join
// 대부분의 관계는 필요 시에만 로드
```

### 2. Index Strategy
- Primary: `id` (auto-increment)
- Unique: `uuid` (UUID v4)
- Foreign Keys: `ownerUUID`, `contractorUUID` 등
- Composite: `allowState + allowStateSorting` (정렬 최적화)

### 3. Query Optimization
- `allowStateSorting` 필드로 상태별 정렬 최적화
- 날짜 범위 쿼리 최적화 (`constructionStartDate`, `constructionEndDate`)
- 지역 검색 최적화 (`longitude`, `latitude`)

## Security Features

### 1. Access Control
- UUID 기반 리소스 식별 (id 노출 방지)
- 소유자 기반 접근 제어 (`ownerUUID`)
- 상태 기반 기능 제한 (`allowState`, `initializationState`)

### 2. Data Validation
- 필수 필드 NOT NULL 제약조건
- 문자열 길이 제한 (`NAME_LENGTH_CONSTANT`, `URL_LENGTH_CONSTANT`)
- 좌표 범위 검증 (longitude: ±180, latitude: ±90)

### 3. Audit Trail
- 생성/수정 시각 자동 기록
- 버전 관리로 변경 이력 추적
- 소프트 삭제로 데이터 보존

## Development Guidelines

### 1. Entity Modification
```typescript
// 새로운 필드 추가 시
@Column({ nullable: true, default: 'DEFAULT_VALUE' })
newField?: string;

// 관계 추가 시
@OneToMany(() => NewEntity, (entity) => entity.tongPlace)
@JoinColumn({ referencedColumnName: 'uuid', name: 'entityUUID' })
newEntityList: Promise<NewEntity[]>;
```

### 2. Migration Strategy
- 새 필드는 nullable 또는 default 값 설정
- 기존 데이터 호환성 유지
- 단계적 배포 전략 (nullable → required)

### 3. Performance Guidelines
- 관계 로딩은 필요 시에만 (`Promise<T>` 활용)
- N+1 쿼리 방지 (join 전략 신중 사용)
- 인덱스 최적화 고려

## Error Handling

### 1. TypeORM Exceptions
- Foreign Key 제약조건 위반
- Unique 제약조건 위반 (UUID 중복)
- NOT NULL 제약조건 위반

### 2. Business Logic Errors
- 잘못된 상태 전이 시도
- 권한 없는 수정 시도
- 날짜 논리 오류 (시작일 > 종료일)

## Reconstruction Guidelines

### 1. New TongPlace Entity Creation
1. ITongPlace 인터페이스 먼저 수정
2. TongPlace 엔티티에 새 필드 추가
3. 관련 DTO 업데이트
4. 마이그레이션 스크립트 작성
5. 테스트 코드 업데이트

### 2. Relationship Modification
1. 기존 관계 영향도 분석
2. CASCADE 설정 검토
3. 성능 영향도 측정
4. 단계적 배포 계획

### 3. State Management Enhancement
1. 상태 전이 로직 문서화
2. 새로운 상태 추가 시 기존 로직 호환성 확인
3. 상태별 권한 제어 로직 업데이트

### 4. Performance Optimization
1. 쿼리 패턴 분석
2. 인덱스 전략 검토
3. 관계 로딩 전략 최적화
4. 캐싱 전략 고려

이 TongPlace 엔티티는 현장통 시스템의 중심축 역할을 하며, 건설 현장의 모든 측면을 포괄하는 포괄적인 데이터 모델을 제공합니다. 안정성과 확장성을 고려한 설계로 복잡한 비즈니스 요구사항을 효과적으로 지원합니다.