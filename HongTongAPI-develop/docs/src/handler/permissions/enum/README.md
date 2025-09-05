# 권한 시스템 열거형 모듈 (permissions/enum)

## 개요

권한 시스템에서 사용되는 열거형 상수를 정의하는 모듈입니다. 검색 및 필터링 기능에서 사용자 타입을 구분하기 위한 enum을 제공합니다.

## 파일 구조

### search-user-type.ts

권한 검색 시 사용자 타입을 구분하는 열거형을 정의합니다.

## SEARCH_PERMISSION_USER_TYPE Enum

### 정의
```typescript
export enum SEARCH_PERMISSION_USER_TYPE {
  ADMINISTRATOR = 'ADMINISTRATOR',     // 관리자
  COMMON_MEMBER = 'COMMON_MEMBER',     // 일반 회원
}
```

### 사용 목적
- **권한 검색 필터링**: 관리자와 일반 사용자를 구분하여 검색
- **UI 표시 제어**: 사용자 타입별 권한 목록 표시
- **API 쿼리 파라미터**: 권한 조회 시 사용자 타입 필터

### 값 설명

| 값 | 영문 | 한글 | 설명 |
|---|---|---|---|
| `ADMINISTRATOR` | Administrator | 관리자 | 관리 권한을 가진 사용자 |
| `COMMON_MEMBER` | Common Member | 일반 회원 | 기본 권한을 가진 일반 사용자 |

## 사용 예시

### DTO에서의 활용
```typescript
// getPermissionByKeywordQuery.dto.ts
export class GetContractorPermissionQueryDto extends PageNation {
  @ApiProperty({
    description: `관리자, 근로자 필터 ${generateGFMTable([
      ['키', '설명'],
      ...getKenAndValueArrayFromEnum(SEARCH_PERMISSION_USER_TYPE),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  searchUserType?: SEARCH_PERMISSION_USER_TYPE;
}
```

### 검색 쿼리에서의 활용
```typescript
// 관리자만 조회
const adminQuery = {
  contractorUUID: 'uuid-string',
  searchUserType: SEARCH_PERMISSION_USER_TYPE.ADMINISTRATOR,
  keyword: '김'
};

// 일반 회원만 조회
const memberQuery = {
  contractorUUID: 'uuid-string', 
  searchUserType: SEARCH_PERMISSION_USER_TYPE.COMMON_MEMBER,
  keyword: '박'
};
```

### Swagger 문서화
```typescript
@ApiProperty({
  description: `관리자, 근로자 필터 ${generateGFMTable([
    ['키', '설명'],
    ['ADMINISTRATOR', '관리자'],
    ['COMMON_MEMBER', '일반 회원'],
  ])}`,
  enum: SEARCH_PERMISSION_USER_TYPE,
})
```

## 다른 권한 Enum과의 구분

### USER_TYPE vs SEARCH_PERMISSION_USER_TYPE

#### USER_TYPE (전체 권한 시스템)
```typescript
export enum USER_TYPE {
  OWNER = 'OWNER',                    // 소유자
  CO_OWNER = 'CO_OWNER',              // 공동 소유자  
  MANAGER = 'MANAGER',                // 관리자
  COMMON_MEMBER = 'COMMON_MEMBER',    // 일반 회원
}
```

#### SEARCH_PERMISSION_USER_TYPE (검색 전용)
```typescript
export enum SEARCH_PERMISSION_USER_TYPE {
  ADMINISTRATOR = 'ADMINISTRATOR',     // 관리자 그룹 (OWNER, CO_OWNER, MANAGER)
  COMMON_MEMBER = 'COMMON_MEMBER',     // 일반 회원
}
```

### 매핑 관계
- **ADMINISTRATOR**: `OWNER`, `CO_OWNER`, `MANAGER`를 포함하는 상위 카테고리
- **COMMON_MEMBER**: `USER_TYPE.COMMON_MEMBER`와 동일

## 비즈니스 로직에서의 활용

### 검색 필터 구현
```typescript
function buildPermissionSearchFilter(searchUserType: SEARCH_PERMISSION_USER_TYPE) {
  switch (searchUserType) {
    case SEARCH_PERMISSION_USER_TYPE.ADMINISTRATOR:
      return {
        role: In([USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER])
      };
    case SEARCH_PERMISSION_USER_TYPE.COMMON_MEMBER:
      return {
        role: USER_TYPE.COMMON_MEMBER
      };
  }
}
```

### 권한 수준 검증
```typescript
function hasAdministratorAccess(searchUserType: SEARCH_PERMISSION_USER_TYPE): boolean {
  return searchUserType === SEARCH_PERMISSION_USER_TYPE.ADMINISTRATOR;
}
```

## 관련 모듈

### 사용하는 모듈
- `getPermissionByKeywordQuery.dto.ts`: 권한 검색 쿼리
- `getPermissionProfileByKeywordQuery.dto.ts`: 권한 프로필 검색 쿼리

### 의존 관계
```
SEARCH_PERMISSION_USER_TYPE
    ↓ 사용됨
DTO (Query Parameter)
    ↓ 전달됨  
Service (검색 로직)
    ↓ 변환됨
Database Query (USER_TYPE 기반)
```

## 확장 가능성

### 미래 추가 가능한 타입
```typescript
export enum SEARCH_PERMISSION_USER_TYPE {
  ADMINISTRATOR = 'ADMINISTRATOR',
  COMMON_MEMBER = 'COMMON_MEMBER',
  // 추가 가능한 타입들
  SUPERVISOR = 'SUPERVISOR',           // 감독자
  EXTERNAL_CONTRACTOR = 'EXTERNAL_CONTRACTOR', // 외부 계약자
  VISITOR = 'VISITOR',                 // 방문자
}
```

### 계층적 구조 지원
```typescript
const USER_TYPE_HIERARCHY = {
  [SEARCH_PERMISSION_USER_TYPE.ADMINISTRATOR]: [
    USER_TYPE.OWNER,
    USER_TYPE.CO_OWNER, 
    USER_TYPE.MANAGER
  ],
  [SEARCH_PERMISSION_USER_TYPE.COMMON_MEMBER]: [
    USER_TYPE.COMMON_MEMBER
  ]
};
```

## 유지보수 가이드

### 값 추가 시 고려사항
1. **하위 호환성**: 기존 API 응답에 영향 없도록 추가
2. **문서 업데이트**: Swagger 문서와 GFM 테이블 자동 생성 확인
3. **매핑 로직**: 기존 USER_TYPE과의 매핑 관계 정의

### 테스트 시나리오
```typescript
describe('SEARCH_PERMISSION_USER_TYPE', () => {
  it('should have correct enum values', () => {
    expect(SEARCH_PERMISSION_USER_TYPE.ADMINISTRATOR).toBe('ADMINISTRATOR');
    expect(SEARCH_PERMISSION_USER_TYPE.COMMON_MEMBER).toBe('COMMON_MEMBER');
  });

  it('should map to correct USER_TYPE values', () => {
    // 관리자 타입 매핑 테스트
    // 일반 회원 타입 매핑 테스트
  });
});
```

## 성능 고려사항

### 인덱스 최적화
- 권한 검색 시 `role` 필드에 인덱스 필요
- 복합 인덱스: `(contractorUUID, role)`, `(partnerCompanyUUID, role)`

### 쿼리 최적화
```sql
-- 효율적인 관리자 검색
SELECT * FROM permissions 
WHERE contractorUUID = ? 
AND role IN ('OWNER', 'CO_OWNER', 'MANAGER')
AND name LIKE ?;
```

## 국제화 고려사항

### 다국어 지원
```typescript
const SEARCH_USER_TYPE_LABELS = {
  [SEARCH_PERMISSION_USER_TYPE.ADMINISTRATOR]: {
    ko: '관리자',
    en: 'Administrator',
    ja: '管理者'
  },
  [SEARCH_PERMISSION_USER_TYPE.COMMON_MEMBER]: {
    ko: '일반 회원', 
    en: 'Common Member',
    ja: '一般会員'
  }
};
```

## 보안 고려사항

### 접근 권한 검증
- ADMINISTRATOR 타입 검색은 높은 권한 사용자만 가능
- COMMON_MEMBER 타입은 모든 사용자 조회 가능
- 검색 결과에 민감 정보 포함 여부 확인

이 enum은 단순하지만 권한 시스템의 사용자 분류와 검색 기능에서 핵심적인 역할을 담당하며, 향후 확장 가능한 구조로 설계되어 있습니다.

✅ Created documentation: ./docs/src/handler/permissions/enum/README.md