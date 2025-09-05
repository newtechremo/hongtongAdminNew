# 권한 시스템 DTO 모듈 (permissions/dto)

## 개요

권한 시스템의 데이터 전송 객체(DTO) 컬렉션으로, 권한 및 권한 프로필의 생성, 조회, 수정을 위한 API 인터페이스를 정의합니다. 현장통 시스템의 핵심 보안 계층인 권한 관리의 데이터 구조를 담당합니다.

## 아키텍처 개요

### 계층적 구조
```
BaseDTO
├── CreatePermissionDto → CreateContractorPermissionDto
├── CreatePermissionProfileDto → CreateContractorPermissionProfileDto
├── FindPermissionDto → FindContractorPermissionDto
└── UpdatePermissionDto (공통 업데이트 로직)
```

### 도메인별 확장
- **Contractor** (시공사): 개인 근로자 권한
- **PartnerCompany** (협력사): 협력업체 권한  
- **TongPlace** (현장): 현장별 권한
- **Team** (팀): 팀 단위 권한

## 파일 구조 및 기능

### 1. 권한 생성 (create-permission.dto.ts)

#### 기본 Permission 생성
```typescript
export class CreatePermissionDto {
  state?: PERMISSION_STATE;     // 권한 상태 (요청중/승인/거절)
  role: TRole;                  // 사용자 역할 (OWNER/MANAGER/USER)
  userUUID: string;             // 사용자 식별자
  providerUUID?: string;        // 제공자 식별자
  jobTitleUUID?: string;        // 직책 식별자
  teamUUID?: string;            // 팀 식별자
}
```

#### 도메인별 확장 클래스
- `CreateContractorPermissionDto`: 시공사 권한 (+ contractorUUID)
- `CreatePartnerCompanyPermissionDto`: 협력사 권한 (+ partnerCompanyUUID)  
- `CreateTongPlacePermissionDto`: 현장 권한 (+ tongPlaceUUID)
- `CreateTeamPermissionDto`: 팀 권한 (teamUUID 필수)

#### 특징
- 생성자 패턴으로 타입 안전성 보장
- class-validator 데코레이터로 입력 검증
- Swagger 문서화를 위한 ApiProperty 포함
- Enum 값의 GFM 테이블 자동 생성

### 2. 권한 프로필 생성 (create-permission-profile.dto.ts)

#### 기본 PermissionProfile 생성
```typescript
export class CreatePermissionProfileDto {
  userUUID: string;             // 사용자 식별자
  state?: PERMISSION_STATE;     // 권한 상태
  affiliation?: string;         // 소속
  jobTitleUUID?: string;        // 직책 식별자
  teamUUID?: string;            // 팀 식별자
}
```

#### 도메인별 확장
- `CreateContractorPermissionProfileDto`: 시공사 권한 프로필
- `CreatePartnerCompanyPermissionProfileDto`: 협력사 권한 프로필
- `CreateTongPlacePermissionProfileDto`: 현장 권한 프로필 (복합 키 지원)
- `CreateTeamPermissionProfileDto`: 팀 권한 프로필

#### TongPlace 특수 구조
```typescript
export class CreateTongPlacePermissionProfileDto {
  tongPlaceUUID: string;        // 현장 식별자 (필수)
  contractorUUID?: string;      // 시공사 식별자 (선택)
  partnerCompanyUUID?: string;  // 협력사 식별자 (선택)
  // 현장 권한은 시공사 또는 협력사와 연결 가능
}
```

### 3. 권한 조회 (find-permission.dto.ts)

#### 기본 조회 DTO
```typescript
export class FindPermissionDto {
  userUUID: string;
  role?: TRole;
  state?: PERMISSION_STATE;
}
```

#### 확장된 조회 기능
- **페이지네이션 지원**: `FindContractorPermissionListDto extends PageNation`
- **키워드 검색**: `SearchContractorPermissionListDto`
- **복수 리소스 조회**: `FindContractorPermissionListWithContractorUUIDListDto`
- **관계 포함 조회**: `FindTongPlacePermissionListWithRelationsDto`

#### 특수 조회 DTO
```typescript
export class FindContractorUsersParticipatedTongPlacePermission {
  // 현장 참여 시공사 사용자 조회
  userUUID: string;
  contractorUUID: string;
  roles: TRole[];
}

export class FindTongPlacePermissionProfilesWhenNeedRoleCheckFromRoleCheckGuardDto {
  // 역할 검증이 필요한 현장 권한 프로필 조회
  tongPlaceUUID: string;
  userUUID: string;
  preparedTask: TRoleGuardCheckNeedItem;
}
```

### 4. 권한 프로필 조회 (find-permission-profile.dto.ts)

#### 기본 프로필 조회
```typescript
export class FindPermissionProfileDto {
  userUUID?: string;
}
```

#### 도메인별 확장
- `FindContractorPermissionProfileDto`
- `FindPartnerCompanyPermissionProfileDto`
- `FindTongPlacePermissionProfileDto` (복합 검색 지원)
- `FindTeamPermissionProfileDto`

#### 특수 용도 DTO
```typescript
export class FindContractorPermissionProfileForSendEmergencySirenDto {
  userUUID: string;
  contractorUUID: string;
  // 비상 사이렌 발송용 권한 프로필 조회
}
```

### 5. 개인 권한 조회 (find-my-permission.dto.ts)

#### 내 권한 조회 기반 클래스
```typescript
export class FindMyPermissionBaseDto {
  myUUID: string;               // 내 사용자 UUID
}
```

#### 도메인별 내 권한 조회
- `FindMyContractorPermissionProfileDto`
- `FindMyPartnerCompanyPermissionProfileDto`
- `FindMyTongPlacePermissionProfileDto`

### 6. 키워드 검색 DTO

#### 권한 검색 (getPermissionByKeywordQuery.dto.ts)
```typescript
export class GetContractorPermissionQueryDto extends PageNation {
  contractorUUID: string;
  searchUserType?: SEARCH_PERMISSION_USER_TYPE;
  keyword?: string;
}
```

#### 권한 프로필 검색 (getPermissionProfileByKeywordQuery.dto.ts)
```typescript
export class GetPermissionProfileQueryDto extends PageNation {
  keyword?: string;
  state?: PermissionStateType;
}
```

#### 특수 검색 기능
- **작업자 조회**: `GetWorkerTongPlacePermissionProfileQueryDto`
- **파일 포함 조회**: `GetWorkerTongPlacePermissionProfileWithFileQueryDto`
- **승인선 권한자 조회**: `GetApprovalLineAuthorizedPersonQueryDto`

### 7. 권한 업데이트 (update-permission.dto.ts)

#### 기본 권한 업데이트
```typescript
export class UpdatePermissionDto {
  state?: PERMISSION_STATE;
  role?: TRole;
  providerUUID?: string;
  jobTitleUUID?: string;
  teamUUID?: string;
}
```

### 8. 권한 프로필 업데이트 (update-permission-profile.dto.ts)

#### 포괄적 프로필 업데이트
```typescript
export class UpdatePermissionProfileDto {
  state?: PERMISSION_STATE;
  affiliation?: string;
  phone?: CreateAccountDto;
  name?: string;
  birthDay?: Date;
  gender?: GENDER_ENUM;
  // ... 40+ 개의 사용자 프로필 필드
}
```

#### 파일 업로드 지원
```typescript
export class UpdatePermissionProfileBodyDto extends UpdatePermissionProfileDto {
  otherFiles?: string[];           // 기타 서류
  otherFile_thumbnails?: string[]; // 썸네일
  deleteFileUUIDList?: string[];   // 삭제할 파일 목록
}
```

### 9. 특수 기능 DTO

#### 프로필 동기화 (synchronization-all-profile.dto.ts)
```typescript
export class SynchronizationAllProfileDto {
  userUUID: string;
  tongPlaceUUID: string;
  scopeParamList: Array<SynchronizationProfileScopeDto>;
}
```

#### 역할 업데이트 (update-permission-role.dto.ts)
```typescript
export class UpdatePartnerCompanyRoleDto {
  userUUID: string;
  partnerCompanyUUID: string;
  tongPlaceUUID: string;
}
```

#### 공지사항 연동 (find-permission-with-announcement.dto.ts)
```typescript
export class FindPermissionWithUserUUIDListAndAnnouncementDto {
  userUUIDList: string[];
  announcement: AnnouncementDocument;
}
```

## 기술적 특징

### 1. 검증 시스템
- **class-validator**: UUID, Enum, String 길이 검증
- **Transform**: 데이터 타입 변환 (Boolean, Number)
- **Custom Validator**: 전화번호(`@IsLocaleMobile`) 등

### 2. 문서화 시스템
- **Swagger Integration**: 모든 DTO에 ApiProperty 포함
- **GFM Table 생성**: Enum 값을 마크다운 테이블로 자동 생성
- **다국어 설명**: 한글 설명과 영문 필드명 병행

### 3. 생성자 패턴
```typescript
constructor(params?: {
  userUUID: string;
  contractorUUID: string;
  state?: PERMISSION_STATE;
}) {
  if (params) {
    this.userUUID = params.userUUID;
    this.contractorUUID = params.contractorUUID;
    this.state = params.state;
  }
}
```

### 4. 상속 구조 활용
- **기본 클래스**: 공통 필드 정의
- **도메인 확장**: 특화된 필드 추가
- **OmitType 활용**: 특정 필드 제외 (`FindPermissionWithOutRoleDto`)

## 통합 관계

### 다른 모듈과의 연동
1. **guard/dto/role-guard.dto**: 역할 기반 접근 제어
2. **users/enum/user-type.enum**: 사용자 타입 정의
3. **settings/QuotaManager**: 권한 상태 상수
4. **base/pageNation**: 페이지네이션 기능
5. **announcements/schemas**: 공지사항 연동

### 데이터 플로우
```
API Request → DTO Validation → Service Logic → Database Query
    ↓
CreatePermissionDto → PermissionsService → Permission Entity
```

## 권한 상태 관리

### PERMISSION_STATE Enum
- **REQUESTED**: 권한 승인 요청 중
- **ALLOWED**: 권한 승인 완료
- **DISALLOWED**: 권한 거절

### USER_TYPE (Role) Enum
- **OWNER**: 최고 권한자
- **CO_OWNER**: 공동 소유자
- **MANAGER**: 관리자
- **USER**: 일반 사용자

## 보안 고려사항

### 1. 입력 검증
- UUID v4 형식 강제
- 문자열 길이 제한 (최대 1000자)
- Enum 값 범위 검증

### 2. 권한 분리
- 도메인별 권한 격리
- 역할 기반 접근 제어
- 팀/직책별 세분화된 권한

### 3. 파일 업로드 보안
- 파일 타입 제한
- 썸네일 자동 생성
- 삭제 권한 검증

## 성능 최적화

### 1. 페이지네이션
- `PageNation` 기본 클래스 활용
- `withCount` 옵션으로 조건부 카운트 쿼리

### 2. 관계 최적화
- `FindOptionsRelations` 활용
- 지연 로딩 지원

### 3. 검색 최적화
- 키워드 인덱스 활용
- 복합 필터 지원

## 개발자 가이드

### 새로운 권한 타입 추가 시
1. 기본 DTO에서 상속
2. 도메인별 UUID 필드 추가
3. Swagger 문서화 포함
4. 생성자 패턴 구현

### DTO 명명 규칙
- `Create{Domain}Permission{Type}Dto`
- `Find{Domain}Permission{Type}Dto`
- `Update{Domain}Permission{Type}Dto`
- `Get{Domain}Permission{Type}QueryDto`

### 검증 규칙 추가
```typescript
@ApiProperty({ description: '설명' })
@IsOptional()
@IsUUID(4)
@IsString()
fieldName?: string;
```

## 문제 해결

### 일반적인 이슈
1. **순환 참조**: 타입 정의 시 `() => Type` 사용
2. **Enum 문서화**: `generateGFMTable` 활용
3. **파일 업로드**: `multipart/form-data` 형식 지원

### 디버깅 팁
- DTO 변환 실패 시 class-transformer 로그 확인
- 검증 실패 시 class-validator 에러 메시지 분석
- Swagger UI에서 API 스펙 확인

이 모듈은 현장통 시스템의 권한 관리 핵심으로, 안전하고 유연한 권한 제어를 위한 포괄적인 DTO 구조를 제공합니다.

✅ Created documentation: ./docs/src/handler/permissions/dto/README.md