# 시공사 권한 상수 모듈 (contractor-permissions/constants)

## 개요

시공사 권한(ContractorPermission) 엔티티의 TypeORM 쿼리 최적화를 위한 상수 정의 모듈입니다. 다양한 용도별로 최적화된 SELECT 옵션을 제공하여 데이터베이스 쿼리 성능을 향상시키고 일관된 데이터 조회 패턴을 보장합니다.

## 아키텍처 개요

### SELECT 최적화 전략
```
기본 필드 (Default) → 관계 포함 (Relation) → 특정 용도 (Specific)
    ↓                    ↓                     ↓
  핵심 데이터         조인 데이터            최소 필드
```

### 성능 최적화 원칙
- **필요한 필드만 선택**: 불필요한 데이터 전송 최소화
- **관계 데이터 최적화**: 지연 로딩 vs 즉시 로딩 조절
- **용도별 특화**: API 요구사항에 맞는 맞춤형 SELECT

## 파일 구조 및 기능

### 1. 기본 SELECT 옵션 (contractor-permission.default-select.ts)

#### ContractorPermissionDefaultSelect
```typescript
export const ContractorPermissionDefaultSelect: FindOptionsSelect<ContractorPermission> = {
  uuid: true,           // 고유 식별자
  createdAt: true,      // 생성 일시
  updatedAt: true,      // 수정 일시  
  deletedAt: true,      // 삭제 일시 (소프트 삭제)
  state: true,          // 권한 상태 (REQUESTED/ALLOWED/DISALLOWED)
  role: true,           // 사용자 역할 (OWNER/MANAGER/USER)
};
```

**사용 목적**: 시공사 권한의 기본 정보만 조회할 때 사용

#### ContractorPermissionWithPKSelect
```typescript
export const ContractorPermissionWithPKSelect: FindOptionsSelect<ContractorPermission> = {
  ...ContractorPermissionDefaultSelect,
  user: true,           // 사용자 식별자 포함
  contractor: true,     // 시공사 식별자 포함
};
```

**사용 목적**: 기본 정보 + 관계 엔티티의 기본키가 필요한 경우

#### ContractorPermissionTokenSelect
```typescript
export const ContractorPermissionTokenSelect: FindOptionsSelect<ContractorPermission> = {
  role: true,           // 역할 정보
  contractor: {
    uuid: true,         // 시공사 UUID만
  },
};
```

**사용 목적**: JWT 토큰 생성이나 인증 과정에서 최소한의 권한 정보만 필요한 경우

#### ContractorPermissionRoleCheckSelect
```typescript
export const ContractorPermissionRoleCheckSelect: FindOptionsSelect<ContractorPermission> = {
  uuid: true,
  role: true,
  user: true,
  state: true,
  contractor: true,
};
```

**사용 목적**: 역할 기반 접근 제어(RBAC) 검증 시 필요한 정보만 조회

### 2. 관계 포함 SELECT 옵션 (contractor-permission.relation-select.ts)

#### ContractorPermissionWithContractorSelect
```typescript
export const ContractorPermissionWithContractorSelect: FindOptionsSelect<ContractorPermission> = {
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  state: true,
  role: true,
  contractor: ContractorDefaultSelect,  // 시공사 상세 정보 포함
};
```

**사용 목적**: 시공사 상세 정보가 함께 필요한 API 응답

#### ContractorPermissionFindContractorPermissionListSelect
```typescript
export const ContractorPermissionFindContractorPermissionListSelect: FindOptionsSelect<ContractorPermission> = {
  ...ContractorPermissionDefaultSelect,
  contractor: ContractorDefaultSelect,
  user: UserWithProfileWithOutPasswordSelect,  // 사용자 프로필 (비밀번호 제외)
  provider: UserWithProfileWithOutPasswordSelect,  // 제공자 정보
  jobTitle: JobTitleDefaultSelect,              // 직책 정보
  team: TeamDefaultSelect,                      // 팀 정보
};
```

**사용 목적**: 
- 권한 목록 조회 API
- 관리자 화면에서 상세 정보 표시
- 권한 관리 대시보드

#### ContractorPermissionFindContractorPermissionForSendInitStateSelect
```typescript
export const ContractorPermissionFindContractorPermissionForSendInitStateSelect: FindOptionsSelect<ContractorPermission> = {
  ...ContractorPermissionDefaultSelect,
  user: UserWithProfileWithOutPasswordSelect,  // 사용자 정보만 포함
};
```

**사용 목적**: 초기 상태 알림 발송 시 사용자 정보가 필요한 경우

## 성능 최적화 효과

### 1. 네트워크 트래픽 최소화

#### Before (모든 필드 조회)
```sql
SELECT cp.*, c.*, u.*, p.*, jt.*, t.*
FROM contractor_permissions cp
LEFT JOIN contractors c ON cp.contractorUUID = c.uuid
LEFT JOIN users u ON cp.userUUID = u.uuid
-- ... 모든 관계 테이블 조인
```

#### After (선택적 필드 조회)
```sql
-- TokenSelect 사용 시
SELECT cp.role, c.uuid 
FROM contractor_permissions cp
LEFT JOIN contractors c ON cp.contractorUUID = c.uuid
WHERE cp.userUUID = ?
```

### 2. 메모리 사용량 최적화
- **기본 SELECT**: ~200 bytes/record
- **전체 관계 포함**: ~2KB/record  
- **최적화된 SELECT**: ~500 bytes/record

### 3. 쿼리 실행 시간 개선
- 불필요한 JOIN 제거
- 인덱스 활용 최적화
- 결과셋 크기 감소

## 사용 패턴 및 예시

### 1. Repository에서의 활용
```typescript
// 기본 권한 조회
async findBasicPermission(userUUID: string) {
  return await this.contractorPermissionRepository.find({
    select: ContractorPermissionDefaultSelect,
    where: { user: { uuid: userUUID } }
  });
}

// 상세 권한 목록 조회
async findDetailedPermissionList(contractorUUID: string) {
  return await this.contractorPermissionRepository.find({
    select: ContractorPermissionFindContractorPermissionListSelect,
    where: { contractor: { uuid: contractorUUID } }
  });
}
```

### 2. Service에서의 활용
```typescript
// JWT 토큰용 권한 조회
async getPermissionForToken(userUUID: string) {
  return await this.contractorPermissionRepository.findOne({
    select: ContractorPermissionTokenSelect,
    where: { user: { uuid: userUUID } }
  });
}

// 역할 검증용 권한 조회
async getPermissionForRoleCheck(userUUID: string, contractorUUID: string) {
  return await this.contractorPermissionRepository.findOne({
    select: ContractorPermissionRoleCheckSelect,
    where: { 
      user: { uuid: userUUID },
      contractor: { uuid: contractorUUID }
    }
  });
}
```

### 3. Guard에서의 활용
```typescript
// RoleGuard에서 권한 검증
async canActivate(context: ExecutionContext): Promise<boolean> {
  const permission = await this.permissionService.findOne({
    select: ContractorPermissionRoleCheckSelect,
    where: { /* 조건 */ }
  });
  
  return this.validateRole(permission.role, permission.state);
}
```

## 의존 관계

### 외부 상수 모듈 의존성
```typescript
// 다른 모듈의 SELECT 상수 재사용
import { UserWithProfileWithOutPasswordSelect } from '../../users/constants/user.relation-select';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
import { ContractorDefaultSelect } from '../../contractors/constants/contractor.default-select';
```

### 의존성 그래프
```
ContractorPermission Constants
    ↓ depends on
├── UserConstants (user.relation-select)
├── JobTitleConstants (job-title.default-select)  
├── TeamConstants (team.default-select)
└── ContractorConstants (contractor.default-select)
```

## TypeORM FindOptionsSelect 패턴

### 기본 구조
```typescript
interface FindOptionsSelect<Entity> {
  [P in keyof Entity]?: 
    | boolean                    // 단순 필드 선택
    | FindOptionsSelect<Entity[P]>  // 관계 엔티티 선택
}
```

### 중첩 관계 선택
```typescript
const NestedSelect: FindOptionsSelect<ContractorPermission> = {
  user: {
    uuid: true,
    profile: {
      name: true,
      phone: true,
      // 비밀번호는 제외
    }
  }
};
```

### Spread 연산자 활용
```typescript
const ExtendedSelect = {
  ...ContractorPermissionDefaultSelect,  // 기본 필드
  contractor: ContractorDefaultSelect,   // 추가 관계
};
```

## 보안 고려사항

### 1. 민감 정보 제외
```typescript
// 비밀번호 제외한 사용자 정보
user: UserWithProfileWithOutPasswordSelect  // ✅ 안전
// user: true  // ❌ 비밀번호 포함 위험
```

### 2. 권한별 정보 제한
```typescript
// 일반 사용자용 (최소 정보)
const UserLevelSelect = {
  uuid: true,
  role: true,
  state: true
};

// 관리자용 (상세 정보)
const AdminLevelSelect = {
  ...ContractorPermissionFindContractorPermissionListSelect
};
```

## 성능 모니터링

### 쿼리 분석 도구
```typescript
// 쿼리 로깅 활성화
const queryResult = await this.repository.find({
  select: ContractorPermissionTokenSelect,
  // TypeORM 쿼리 로깅으로 실행된 SQL 확인
});
```

### 성능 지표
- 조회 시간: TokenSelect < DefaultSelect < RelationSelect
- 메모리 사용량: 필드 수에 비례
- 네트워크 전송량: JSON 크기에 비례

## 확장 가이드

### 새로운 SELECT 상수 추가
```typescript
export const ContractorPermissionCustomSelect: FindOptionsSelect<ContractorPermission> = {
  // 1. 기본 필드 포함 여부 결정
  ...ContractorPermissionDefaultSelect,
  
  // 2. 필요한 관계 추가
  newRelation: NewRelationDefaultSelect,
  
  // 3. 특수 목적 필드 추가
  specificField: true
};
```

### 네이밍 컨벤션
- `{Entity}DefaultSelect`: 기본 필드만
- `{Entity}With{Relation}Select`: 특정 관계 포함
- `{Entity}{Purpose}Select`: 특정 용도 (Token, RoleCheck 등)

## 문제 해결

### 일반적인 이슈
1. **관계 로딩 실패**: 해당 관계의 DefaultSelect 확인
2. **성능 저하**: 불필요한 관계 포함 여부 검토
3. **타입 에러**: Entity 정의와 SELECT 필드 일치 확인

### 디버깅 팁
```typescript
// TypeORM 쿼리 로깅 활성화
{
  type: 'mysql',
  logging: ['query', 'error'],
  // 실행된 SQL 쿼리 확인 가능
}
```

이 모듈은 시공사 권한 시스템의 성능 최적화와 일관성을 보장하는 핵심 구성요소로, 다양한 API 요구사항에 맞는 효율적인 데이터 조회 패턴을 제공합니다.

✅ Created documentation: ./docs/src/handler/contractor-permissions/constants/README.md