# 사용자 엔티티 모듈 (Users Entities)

## 개요
사용자 관리를 위한 데이터베이스 엔티티 및 인터페이스 모듈로, 현장통 시스템의 핵심 사용자 데이터 모델을 정의합니다.

**위치**: `./src/handler/users/entities/`  
**우선순위**: P1 (핵심 비즈니스 기능)  
**파일 수**: 2개  

## 아키텍처 개요

### 기술 스택
- **ORM 프레임워크**: TypeORM v0.3.11
- **데이터베이스**: MySQL 8.0+
- **기본 엔티티**: RemoBaseParanoidEntity (soft delete 지원)
- **API 문서화**: @nestjs/swagger
- **지연 로딩**: Promise 기반 관계 로딩

### 의존성 관계
```
users/entities/
├── Internal Dependencies:
│   ├── ../enum/user-state.enum.ts (USER_STATE)
│   └── ../enum/user-type.enum.ts (USER_TYPE)
├── System Dependencies:
│   ├── ../../../base/remoBaseEntity.ts (RemoBaseParanoidEntity)
│   └── ../../../utils/MarkDownUtils.ts (lineBreakFromMD)
├── Domain Dependencies:
│   ├── ../../profiles/entities/profile.entity.ts
│   ├── ../../contractors/entities/contractor.entity.ts
│   ├── ../../partner-companies/entities/partner-company.entity.ts
│   ├── ../../teams/entities/team.entity.ts
│   ├── ../../tong-places/entities/tong-place.entity.ts
│   ├── ../../*-permissions/entities/*.entity.ts (권한 관리)
│   ├── ../../*-attendances/entities/*.entity.ts (출석 관리)
│   ├── ../../*-permission-profiles/entities/*.entity.ts (권한 프로필)
│   └── ../../files/entities/file.entity.ts (파일 관리)
└── External Dependencies:
    ├── @nestjs/swagger (API 문서화)
    └── typeorm (ORM 기능)
```

## 핵심 구성요소

### 1. 사용자 인터페이스 (`user.interface.ts`)

```typescript
export interface IUser {
  phone: string;              // 전화번호 (고유 식별자)
  password?: string;          // 암호화된 비밀번호 (선택적)
  locale: string;             // 지역/언어 설정
  state: USER_STATE;          // 사용자 상태
  deviceToken?: string;       // Android FCM 토큰
  appleDeviceToken?: string;  // iOS FCM 토큰
  webDeviceToken?: string;    // Web FCM 토큰
}
```

**설계 원칙**:
- 전화번호를 기본 식별자로 사용
- 다중 디바이스 토큰 지원 (Android, iOS, Web)
- 상태 기반 사용자 라이프사이클 관리

### 2. 사용자 엔티티 (`user.entity.ts`)

#### 기본 속성
```typescript
@Entity()
export class User extends RemoBaseParanoidEntity implements IUser {
  // 기본 식별 정보
  @Column({ nullable: false, unique: true })
  phone: string;              // 전화번호 (ID)
  
  @Column({ nullable: true })
  password: string;           // 비밀번호 (해시화됨)
  
  @Column({ nullable: false })
  locale: string;             // 지역 설정
  
  @Column({ nullable: false, default: USER_STATE.NEED_PASSWORD_SET })
  state: USER_STATE;          // 사용자 상태
  
  // 디바이스 토큰들
  @Column({ nullable: true })
  deviceToken: string;        // Android FCM
  
  @Column({ nullable: true })
  webDeviceToken: string;     // Web FCM
  
  @Column({ nullable: true })
  appleDeviceToken: string;   // iOS FCM
  
  // 관리자 권한
  @Column({ nullable: false, default: false })
  isAdmin: boolean;           // 백오피스 관리자 여부
  
  @Column({ type: 'varchar', length: 255, nullable: true })
  adminRole?: 'ADMIN' | 'SALES_MANAGER' | null;  // 관리자 권한 레벨
}
```

## 관계형 데이터 구조

### 1. 일대일 관계 (1:1)

#### 프로필 관계
```typescript
@OneToOne(() => Profile, (profile) => profile.owner)
profile: Profile;
```

#### 시공사 소유 관계
```typescript
@OneToOne(() => Contractor, (contractor) => contractor.owner)
@JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
contractor: Promise<Contractor>;
```

### 2. 일대다 관계 (1:N)

#### 소유 관계들
```typescript
// 협력사 소유
@OneToMany(() => PartnerCompany, (partnerCompany) => partnerCompany.owner)
partnerCompanyList: Promise<PartnerCompany[]>;

// 팀 소유
@OneToMany(() => Team, (team) => team.owner)
teamList: Promise<Team[]>;

// 현장 소유
@OneToMany(() => TongPlace, (tongPlace) => tongPlace.owner)
tongPlaceList: Promise<TongPlace[]>;
```

#### 권한 관계들 (이중 구조)
각 도메인별로 **사용자(user)**와 **제공자(provider)** 역할 분리:

```typescript
// 시공사 권한 (사용자 역할)
@OneToMany(() => ContractorPermission, (cp) => cp.user)
userContractorPermissionList: Promise<ContractorPermission[]>;

// 시공사 권한 (권한 부여자 역할)
@OneToMany(() => ContractorPermission, (cp) => cp.provider)
providerContractorPermissionList: Promise<ContractorPermission[]>;
```

이 패턴이 다음 도메인들에도 동일하게 적용:
- **PartnerCompanyPermission**: 협력사 권한
- **TeamPermission**: 팀 권한  
- **TongPlacePermission**: 현장 권한

#### 출석 관계들
```typescript
// 시공사 출석
@OneToMany(() => ContractorAttendance, (ca) => ca.user)
contractorAttendanceList: Promise<ContractorAttendance[]>;

// 협력사 출석
@OneToMany(() => PartnerCompanyAttendance, (pca) => pca.user)
partnerCompanyAttendanceList: Promise<PartnerCompanyAttendance[]>;

// 팀 출석
@OneToMany(() => TeamAttendance, (ta) => ta.user)
teamAttendanceList: Promise<TeamAttendance[]>;

// 현장 출석
@OneToMany(() => TongPlaceAttendance, (tpa) => tpa.user)
tongPlaceAttendanceList: Promise<TongPlaceAttendance[]>;
```

#### 권한 프로필 관계들
```typescript
// 시공사 권한 프로필
@OneToMany(() => ContractorPermissionProfile, (cpp) => cpp.user)
contractorPermissionProfileList: Promise<ContractorPermissionProfile[]>;

// 협력사 권한 프로필
@OneToMany(() => PartnerCompanyPermissionProfile, (pcpp) => pcpp.user)
partnerCompanyPermissionProfileList: Promise<PartnerCompanyPermissionProfile[]>;

// 팀 권한 프로필
@OneToMany(() => TeamPermissionProfile, (tpp) => tpp.user)
teamPermissionProfileList: Promise<TeamPermissionProfile[]>;

// 현장 권한 프로필
@OneToMany(() => TongPlacePermissionProfile, (tppp) => tppp.user)
tongPlacePermissionProfileList: Promise<TongPlacePermissionProfile[]>;
```

#### 기타 관계들
```typescript
// 개인 파일
@OneToMany(() => File, (file) => file.user)
fileList: File[];  // 즉시 로딩

// 현장 생성 요청 (요청자)
@OneToMany(() => CreateTongPlacesTransactionEntity, (ctp) => ctp.requester)
requestCreateTongPlaceTransactions: CreateTongPlacesTransactionEntity[];

// 현장 생성 요청 (검토자)
@OneToMany(() => CreateTongPlacesTransactionEntity, (ctp) => ctp.reviewer)
reviewCreateTongPlaceTransactions: CreateTongPlacesTransactionEntity[];
```

## 비즈니스 로직

### 1. 사용자 상태 관리
```
초기 상태: NEED_PASSWORD_SET (비밀번호 설정 필요)
    ↓
ACCOUNT_INITIALIZED (계정 초기화)
    ↓
PROFILE_SETTING_INITIALIZED (프로필 생성)
    ↓
TERMS_OF_SERVICE_AGREEMENT (약관 동의)
    ↓
SIGNATURE_INITIALIZED_AND_COMPLETED (가입 완료)
```

**특별 상태**:
- `PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE`: 당일 출근 승인자
- `TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE`: 당일 출근 승인자 약관 동의
- `REMOVED`: 탈퇴한 사용자

### 2. 권한 레벨 시스템
```typescript
// 관리자 권한 (isAdmin = true)
adminRole: 'ADMIN' | 'SALES_MANAGER'

// 일반 권한 (permission 엔티티에서 관리)
USER_TYPE: OWNER | CO_OWNER | MANAGER | VIEWER | COMMON_MEMBER
```

### 3. 다중 FCM 토큰 관리
- **deviceToken**: Android 앱
- **appleDeviceToken**: iOS 앱  
- **webDeviceToken**: 웹 애플리케이션

각 플랫폼별로 독립적인 푸시 알림 발송 가능

## 기술적 특징

### 1. Soft Delete 지원
```typescript
extends RemoBaseParanoidEntity
```
- 물리적 삭제 대신 `deletedAt` 타임스탬프 사용
- 데이터 복구 및 감사 추적 가능

### 2. Promise 기반 지연 로딩
```typescript
contractor: Promise<Contractor>;
partnerCompanyList: Promise<PartnerCompany[]>;
```
- 필요시에만 관련 데이터 로딩
- 성능 최적화 및 N+1 쿼리 방지

### 3. UUID 기반 관계 설정
```typescript
@JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
```
- 보안성 향상 (순차적 ID 노출 방지)
- 분산 시스템 호환성

### 4. API 문서화 통합
```typescript
@ApiProperty({
  description: `설명`,
  required: true,
  nullable: false,
  type: () => RelatedEntity
})
```

## 데이터베이스 설계

### 1. 인덱스 전략
```sql
-- 기본 인덱스
PRIMARY KEY (id)
UNIQUE INDEX (uuid)
UNIQUE INDEX (phone)    -- 사용자 식별자

-- 검색 인덱스  
INDEX (state)           -- 상태별 검색
INDEX (isAdmin)         -- 관리자 필터링
INDEX (adminRole)       -- 관리자 권한별 검색
INDEX (locale)          -- 지역별 검색

-- 관계 인덱스
INDEX (contractorUUID)
INDEX (deletedAt)       -- Soft delete 성능
```

### 2. 제약 조건
```sql
-- 필수 필드
phone NOT NULL
locale NOT NULL  
state NOT NULL
isAdmin NOT NULL DEFAULT false

-- 고유 제약
UNIQUE (phone)
UNIQUE (uuid)

-- 열거형 제약
state IN ('NEED_PASSWORD_SET', 'ACCOUNT_INITIALIZED', ...)
adminRole IN ('ADMIN', 'SALES_MANAGER', NULL)
```

### 3. 외래 키 관계
```sql
-- 일대일 관계
contractor_uuid → contractors.uuid
profile_id → profiles.id

-- 일대다 관계 (역방향)
users.id ← partner_companies.owner_id
users.id ← teams.owner_id
users.id ← tong_places.owner_id
```

## 통합 지점

### 1. 인증 시스템 연동
- **JWT 토큰**: user.uuid 기반 클레임
- **권한 검증**: 다층 권한 구조
- **디바이스 관리**: 플랫폼별 FCM 토큰

### 2. 출석 관리 시스템 연동
- **다중 소속**: 시공사, 협력사, 팀, 현장 출석
- **권한 기반 출석**: 사용자 권한에 따른 출석 가능 현장
- **실시간 상태**: 출석 상태별 사용자 관리

### 3. 문서 관리 시스템 연동
- **개인 파일**: 신분증, 자격증 등
- **권한별 문서**: 접근 권한에 따른 문서 가시성
- **승인 워크플로우**: 문서 승인 과정의 사용자 역할

### 4. 알림 시스템 연동
- **다중 디바이스**: 모든 등록된 디바이스에 알림
- **맞춤형 알림**: 사용자 권한/소속에 따른 알림
- **실시간 통신**: WebSocket 연결 사용자 관리

## 보안 고려사항

### 1. 개인정보 보호
- **비밀번호 해싱**: bcrypt 사용
- **전화번호 암호화**: 고유 식별자 보호 필요
- **토큰 관리**: FCM 토큰 정기 갱신

### 2. 접근 제어
- **권한 기반**: 다층 권한 구조
- **리소스 소유권**: 명확한 소유 관계 정의
- **관리자 분리**: 백오피스와 일반 관리자 구분

### 3. 감사 추적
- **Soft Delete**: 삭제된 데이터 추적
- **상태 변화**: 사용자 상태 변경 로그
- **권한 변경**: 권한 부여/회수 기록

## 성능 최적화

### 1. 쿼리 최적화
```typescript
// 선택적 로딩
const user = await userRepository.findOne({
  where: { uuid },
  select: ['uuid', 'phone', 'state'], // 필요한 필드만
  relations: ['profile'] // 필요한 관계만
});
```

### 2. 지연 로딩 활용
```typescript
// 필요시에만 로딩
const contractor = await user.contractor;
const permissions = await user.userContractorPermissionList;
```

### 3. 캐싱 전략
- **사용자 세션**: Redis 캐싱
- **권한 정보**: 메모리 캐싱
- **FCM 토큰**: 디바이스별 캐싱

## 재구성 가이드라인

### 1. 새로운 관계 추가 시
- Promise 기반 지연 로딩 사용
- API 문서화 추가
- 인덱스 성능 고려

### 2. 권한 시스템 확장 시
- user/provider 이중 구조 유지
- 권한 프로필 패턴 준수
- 계층적 권한 구조 고려

### 3. 상태 관리 확장 시
- 기존 플로우와 호환성 유지
- 상태 전이 규칙 명확화
- 예외 상태 처리 방안

---

✅ **Created documentation**: `./docs/src/handler/users/entities/README.md`