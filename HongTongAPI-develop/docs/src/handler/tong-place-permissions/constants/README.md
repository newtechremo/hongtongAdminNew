# Tong Place Permissions - Constants 분석

## 📋 컴포넌트 개요
- **경로**: `./src/handler/tong-place-permissions/constants`
- **타입**: FOLDER (P1 - 핵심 비즈니스 기능)
- **목적**: 현장 권한 조회 시 필드 선택 상수 정의
- **관련 도메인**: 권한 관리 시스템의 현장 권한 데이터 선택 최적화

## 🏗️ 기술 아키텍처

### 파일 구조
```
constants/
├── tong-place-permission.default-select.ts    # 기본 필드 선택 상수
└── tong-place-permission.relation-select.ts   # 관계 포함 필드 선택 상수
```

### 핵심 구성 요소

#### 1. Default Select Constants
- **파일**: `tong-place-permission.default-select.ts`
- **용도**: 기본 권한 필드 선택 패턴 정의
- **타입**: `FindOptionsSelect<TongPlacePermission>`

#### 2. Relation Select Constants  
- **파일**: `tong-place-permission.relation-select.ts`
- **용도**: 관계 엔티티 포함 필드 선택 패턴 정의
- **타입**: `FindOptionsSelect<TongPlacePermission>`

## 📊 의존성 분석

### 내부 의존성
```typescript
// 기본 설정
TongPlacePermission ← '../entities/tong-place-permission.entity'

// 관련 도메인 Select 상수
TongPlaceDefaultSelect ← '../../tong-places/constants/tong-place.default-select'
JobTitleDefaultSelect ← '../../job-titles/constants/job-title.default-select'
TeamDefaultSelect ← '../../teams/constants/team.default-select'
UserWithProfileWithOutPasswordSelect ← '../../users/constants/user.relation-select'
```

### 외부 의존성
- **TypeORM**: `FindOptionsSelect` 타입 정의

## 🔧 핵심 구현 로직

### 1. Default Select 패턴 (`tong-place-permission.default-select.ts`)

#### TongPlacePermissionDefaultSelect (`tong-place-permission.default-select.ts:4`)
```typescript
export const TongPlacePermissionDefaultSelect: FindOptionsSelect<TongPlacePermission> = {
  uuid: true,         // 고유 식별자
  createdAt: true,    // 생성일시
  updatedAt: true,    // 수정일시
  deletedAt: true,    // 삭제일시 (Soft Delete)
  state: true,        // 권한 상태
  role: true,         // 역할
};
```

#### TongPlacePermissionWithPKSelect (`tong-place-permission.default-select.ts:14`)
```typescript
export const TongPlacePermissionWithPKSelect: FindOptionsSelect<TongPlacePermission> = {
  ...TongPlacePermissionDefaultSelect,
  user: true,         // 사용자 정보 (PK만)
  tongPlace: true,    // 현장 정보 (PK만)
};
```

#### TongPlacePermissionTokenSelect (`tong-place-permission.default-select.ts:21`)
```typescript
export const TongPlacePermissionTokenSelect: FindOptionsSelect<TongPlacePermission> = {
  role: true,         // 역할 정보
  tongPlace: {
    uuid: true,       // 현장 UUID만
  },
};
```
- **용도**: JWT 토큰 생성/검증 시 최소 필요 정보만 조회

#### TongPlacePermissionRoleCheckSelect (`tong-place-permission.default-select.ts:29`)
```typescript
export const TongPlacePermissionRoleCheckSelect: FindOptionsSelect<TongPlacePermission> = {
  uuid: true,         // 권한 식별자
  role: true,         // 역할
  user: true,         // 사용자 (PK)
  state: true,        // 권한 상태
  tongPlace: true,    // 현장 (PK)
};
```
- **용도**: 권한 검증 시 필요한 핵심 정보만 조회

### 2. Relation Select 패턴 (`tong-place-permission.relation-select.ts`)

#### TongPlacePermissionWithTongPlaceSelect (`tong-place-permission.relation-select.ts:9`)
```typescript
export const TongPlacePermissionWithTongPlaceSelect: FindOptionsSelect<TongPlacePermission> = {
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  state: true,
  role: true,
  tongPlace: TongPlaceDefaultSelect,  // 현장 상세 정보
};
```

#### TongPlacePermissionFindTongPlacePermissionListSelect (`tong-place-permission.relation-select.ts:19`)
```typescript
export const TongPlacePermissionFindTongPlacePermissionListSelect: FindOptionsSelect<TongPlacePermission> = {
  ...TongPlacePermissionDefaultSelect,
  tongPlace: TongPlaceDefaultSelect,                    // 현장 정보
  user: UserWithProfileWithOutPasswordSelect,          // 사용자 + 프로필 (비밀번호 제외)
  provider: UserWithProfileWithOutPasswordSelect,      // 제공자 정보
  jobTitle: JobTitleDefaultSelect,                      // 직책 정보
  team: TeamDefaultSelect,                              // 팀 정보
};
```
- **용도**: 권한 목록 조회 시 모든 관련 정보 포함

#### TongPlacePermissionFindTongPlacePermissionForSendInitStateSelect (`tong-place-permission.relation-select.ts:28`)
```typescript
export const TongPlacePermissionFindTongPlacePermissionForSendInitStateSelect: FindOptionsSelect<TongPlacePermission> = {
  ...TongPlacePermissionDefaultSelect,
  user: UserWithProfileWithOutPasswordSelect,          // 알림 발송용 사용자 정보
};
```
- **용도**: 초기 상태 알림 발송 시 사용자 정보만 추가 조회

## 📝 비즈니스 로직

### 성능 최적화 전략
1. **선택적 필드 로딩**: 필요한 필드만 조회하여 네트워크 비용 최소화
2. **관계 최적화**: 불필요한 관계 로딩 방지
3. **용도별 분리**: API 엔드포인트 특성에 맞는 최적화된 Select 패턴

### 사용 시나리오별 분류
1. **인증/인가** (`TokenSelect`, `RoleCheckSelect`)
   - 최소한의 정보로 빠른 권한 검증
   - JWT 토큰 페이로드 최적화

2. **목록 조회** (`FindTongPlacePermissionListSelect`)
   - 관리자 화면에서 권한 목록 표시
   - 모든 관련 정보 포함

3. **알림 발송** (`FindTongPlacePermissionForSendInitStateSelect`)
   - 권한 상태 변경 시 사용자 알림
   - 사용자 정보만 추가 로딩

4. **기본 조회** (`DefaultSelect`, `WithPKSelect`)
   - 권한 정보만 필요한 일반적인 조회
   - PK 관계 포함/미포함 선택

## 🔗 다른 컴포넌트와의 통합

### Service Layer 연동
```typescript
// 서비스에서 사용 예시
async findPermissionForToken(userUUID: string, tongPlaceUUID: string) {
  return await this.repository.findOne({
    where: { userUUID, tongPlaceUUID },
    select: TongPlacePermissionTokenSelect  // 토큰용 최소 정보
  });
}

async findPermissionList(tongPlaceUUID: string) {
  return await this.repository.find({
    where: { tongPlaceUUID },
    select: TongPlacePermissionFindTongPlacePermissionListSelect,  // 전체 정보
    relations: ['tongPlace', 'user', 'user.profile', 'jobTitle', 'team']
  });
}
```

### Repository Pattern 연동
- **Find Options**: TypeORM `select` 옵션과 직접 호환
- **Query Builder**: 복잡한 쿼리에서도 `.select()` 메소드로 활용
- **Relations**: `select`와 `relations` 옵션의 조합으로 최적화

## 📋 기술 사양

### TypeORM Select 최적화
1. **네트워크 최적화**: 불필요한 데이터 전송 방지
2. **메모리 최적화**: 메모리 사용량 최소화
3. **쿼리 최적화**: DB 부하 감소

### 보안 고려사항
```typescript
// 비밀번호 필드 제외 패턴
user: UserWithProfileWithOutPasswordSelect  // 비밀번호 자동 제외
```

### 확장성 패턴
- **상속 구조**: 기본 Select를 확장하여 필요한 필드 추가
- **모듈화**: 도메인별 Select 상수 분리
- **재사용성**: 공통 패턴의 상수화

## 🔄 재구성 가이드라인

### 새로운 Select 상수 추가
```typescript
// 예: API별 특화 Select 추가
export const TongPlacePermissionForMobileSelect: FindOptionsSelect<TongPlacePermission> = {
  ...TongPlacePermissionDefaultSelect,
  user: {
    uuid: true,
    profile: {
      name: true,
      phone: true,
    }
  },
  tongPlace: {
    uuid: true,
    name: true,
  }
};
```

### Select 상수 네이밍 규칙
```typescript
// 패턴: {Entity}{Purpose}Select
TongPlacePermission{For/With}{Context}Select

// 예시
TongPlacePermissionForNotificationSelect    // 알림용
TongPlacePermissionWithFullDetailsSelect    // 전체 상세
TongPlacePermissionForExportSelect          // 내보내기용
```

### 성능 모니터링 지점
1. **쿼리 실행 시간**: 각 Select 패턴별 성능 측정
2. **메모리 사용량**: 객체 크기 모니터링
3. **네트워크 트래픽**: 응답 데이터 크기 추적

## ⚠️ 주의사항 및 베스트 프랙티스

### 관계 로딩 최적화
```typescript
// ❌ 비효율적인 패턴
select: { user: true }  // 사용자의 모든 필드 로딩

// ✅ 최적화된 패턴  
select: { 
  user: UserWithProfileWithOutPasswordSelect  // 필요한 필드만 선택
}
```

### Select와 Relations의 조합
```typescript
// Select 상수 사용 시 Relations도 함께 지정
{
  select: TongPlacePermissionFindTongPlacePermissionListSelect,
  relations: ['tongPlace', 'user', 'user.profile', 'jobTitle', 'team']
}
```

### 보안 필드 제외
- 비밀번호, 토큰 등 민감한 정보는 Select에서 명시적으로 제외
- 사용자 정보 조회 시 항상 `WithOutPassword` 패턴 사용

## 📚 관련 문서
- [Tong Place Permissions Entity](../entities/)
- [Tong Place Permissions Service](../tong-place-permissions.service.ts)
- [Users Constants](../../users/constants/)
- [Tong Places Constants](../../tong-places/constants/)
- [Job Titles Constants](../../job-titles/constants/)
- [Teams Constants](../../teams/constants/)
- [TypeORM Select Documentation](https://typeorm.io/select-query-builder)

---

*이 문서는 현장 권한 조회 최적화를 위한 Select 상수들의 완전한 기술 사양을 제공합니다. 각 사용 시나리오에 맞는 최적화된 데이터베이스 조회 패턴으로 성능과 보안을 동시에 보장합니다.*