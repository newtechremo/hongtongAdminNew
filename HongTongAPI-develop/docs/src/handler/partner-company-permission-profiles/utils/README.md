# Partner Company Permission Profiles - Utils 분석

## 📋 컴포넌트 개요
- **경로**: `./src/handler/partner-company-permission-profiles/utils`
- **타입**: FOLDER (P1 - 핵심 비즈니스 기능)
- **목적**: 협력업체 권한 프로필 검색 조건 빌더 유틸리티
- **관련 도메인**: 권한 관리 시스템의 동적 쿼리 생성

## 🏗️ 기술 아키텍처

### 파일 구조
```
utils/
└── searchPartnerCompanyPermissionProfileConditionBuilder.ts
```

### 핵심 구성 요소

#### 1. SearchPartnerCompanyPermissionProfileConditionBuilder
- **패턴**: Builder Pattern
- **용도**: TypeORM 검색 조건 동적 생성
- **위치**: `searchPartnerCompanyPermissionProfileConditionBuilder.ts:4`

## 📊 의존성 분석

### 내부 의존성
```typescript
// TypeORM 쿼리 연산자
Like ← 'typeorm'

// 권한 상태 타입
PermissionStateType ← '../../../settings/QuotaManager'
```

### 외부 의존성
- **TypeORM**: 데이터베이스 쿼리 빌더
- **Settings**: 권한 상태 타입 정의

## 🔧 핵심 구현 로직

### Builder 패턴 구조
```typescript
export class SearchPartnerCompanyPermissionProfileConditionBuilder {
  private where;                    // 쿼리 조건 저장소
  constructor() { this.where = {}; } // 초기화
  
  // 체이닝 메소드들
  setPartnerCompanyCondition(partnerCompanyUUID: string)
  setPermissionStateCondition(state: PermissionStateType)
  setKeywordFilterCondition(keyword: string)
  
  build()                          // 최종 조건 반환
}
```

### 조건 설정 메소드 분석

#### 1. setPartnerCompanyCondition (`searchPartnerCompanyPermissionProfileConditionBuilder.ts:10`)
```typescript
setPartnerCompanyCondition(partnerCompanyUUID: string) {
  this.where['partnerCompanyUUID'] = partnerCompanyUUID;
}
```
- **목적**: 특정 협력업체 필터링
- **사용법**: `builder.setPartnerCompanyCondition('uuid-string')`
- **결과**: `WHERE partnerCompanyUUID = 'uuid-string'`

#### 2. setPermissionStateCondition (`searchPartnerCompanyPermissionProfileConditionBuilder.ts:13`)
```typescript
setPermissionStateCondition(state: PermissionStateType) {
  this.where['state'] = state;
}
```
- **목적**: 권한 상태별 필터링
- **타입**: `PermissionStateType` (REQUESTED, APPROVED, REJECTED 등)
- **사용법**: `builder.setPermissionStateCondition('APPROVED')`

#### 3. setKeywordFilterCondition (`searchPartnerCompanyPermissionProfileConditionBuilder.ts:16`)
```typescript
setKeywordFilterCondition(keyword: string) {
  if (!keyword) return this;
  const keywordConditions = [{ name: Like(`%${keyword}%`) }];
  // 복잡한 조건 병합 로직
}
```
- **목적**: 키워드 기반 이름 검색
- **패턴**: `LIKE '%keyword%'` 사용
- **특징**: 기존 조건과 병합하여 AND 연산 수행

### 조건 병합 로직 분석
```typescript
// searchPartnerCompanyPermissionProfileConditionBuilder.ts:19-31
if (this.where) {
  const partnerCompanyPermissionProfileWhere = keywordConditions
    .map((condition) => {
      return {
        ...this.where,        // 기존 조건 유지
        ...condition,         // 새 조건 추가
      };
    })
    .flat();
  this.where = partnerCompanyPermissionProfileWhere;
} else {
  this.where = keywordConditions;
}
```

**병합 과정**:
1. 기존 조건이 있으면 스프레드 연산자로 병합
2. 키워드 조건을 배열로 처리하여 확장성 확보
3. flat() 메소드로 중첩 배열 평면화

## 📝 비즈니스 로직

### 검색 시나리오
1. **기본 검색**: 협력업체별 권한 프로필 조회
2. **상태 필터링**: 승인된/대기중인 권한만 조회
3. **키워드 검색**: 사용자 이름으로 권한 프로필 검색
4. **복합 검색**: 위 조건들의 조합

### 쿼리 예시
```typescript
// 사용 예시
const builder = new SearchPartnerCompanyPermissionProfileConditionBuilder();
builder
  .setPartnerCompanyCondition('company-uuid-123')
  .setPermissionStateCondition('APPROVED')
  .setKeywordFilterCondition('김철수');

const whereCondition = builder.build();
// 결과: { partnerCompanyUUID: 'company-uuid-123', state: 'APPROVED', name: Like('%김철수%') }
```

## 🔗 다른 컴포넌트와의 통합

### Service Layer 연동
```typescript
// 서비스에서 사용 패턴
async searchPermissionProfiles(searchDto: SearchDto) {
  const builder = new SearchPartnerCompanyPermissionProfileConditionBuilder();
  
  if (searchDto.partnerCompanyUUID) {
    builder.setPartnerCompanyCondition(searchDto.partnerCompanyUUID);
  }
  if (searchDto.state) {
    builder.setPermissionStateCondition(searchDto.state);
  }
  if (searchDto.keyword) {
    builder.setKeywordFilterCondition(searchDto.keyword);
  }
  
  const whereCondition = builder.build();
  return await this.repository.find({ where: whereCondition });
}
```

### TypeORM Repository 연동
- **Find Options**: `{ where: builder.build() }` 형태로 직접 사용
- **Query Builder**: 복잡한 JOIN이 필요한 경우 확장 가능
- **Index 활용**: partnerCompanyUUID, state 필드의 DB 인덱스 활용

## 📋 기술 사양

### Builder Pattern 장점
1. **메소드 체이닝**: 가독성 높은 조건 설정
2. **조건부 설정**: null/undefined 체크로 안전한 조건 추가
3. **재사용성**: 다양한 검색 시나리오에 유연하게 대응
4. **확장성**: 새로운 검색 조건 쉽게 추가 가능

### TypeORM 패턴 활용
- **Like 연산자**: 부분 문자열 검색
- **Object 형태 조건**: TypeORM FindOptions 호환
- **동적 쿼리**: 런타임에 조건 결정

### 성능 고려사항
1. **인덱스 활용**: partnerCompanyUUID, state 필드 인덱싱 필요
2. **LIKE 쿼리**: '%keyword%' 패턴은 풀테이블 스캔 가능성
3. **조건 최적화**: 선택적 필터 순서 조정으로 성능 개선

## 🔄 재구성 가이드라인

### 새로운 검색 조건 추가
```typescript
// 예: 팀별 검색 조건 추가
setTeamCondition(teamUUID: string) {
  this.where['teamUUID'] = teamUUID;
  return this; // 메소드 체이닝을 위한 this 반환
}
```

### 복합 조건 처리
```typescript
// 예: 날짜 범위 검색
setDateRangeCondition(startDate: Date, endDate: Date) {
  this.where['createdAt'] = Between(startDate, endDate);
  return this;
}
```

### 정렬 옵션 추가
```typescript
// Builder에 정렬 기능 확장
private orderBy = {};

setOrderBy(field: string, direction: 'ASC' | 'DESC' = 'ASC') {
  this.orderBy[field] = direction;
  return this;
}

build() {
  return {
    where: this.where,
    order: this.orderBy
  };
}
```

## ⚠️ 주의사항 및 개선점

### 현재 코드의 이슈
1. **키워드 검색 로직** (`searchPartnerCompanyPermissionProfileConditionBuilder.ts:20-28`)
   - 복잡한 병합 로직으로 가독성 저하
   - flat() 사용이 불필요 (이미 객체 배열)

### 개선 제안
```typescript
// 개선된 키워드 검색 로직
setKeywordFilterCondition(keyword: string) {
  if (!keyword) return this;
  
  // 기존 조건과 키워드 조건 병합
  this.where = {
    ...this.where,
    name: Like(`%${keyword}%`)
  };
  
  return this;
}
```

### 타입 안전성 강화
```typescript
interface WhereCondition {
  partnerCompanyUUID?: string;
  state?: PermissionStateType;
  name?: FindOperator<string>;
}

export class SearchPartnerCompanyPermissionProfileConditionBuilder {
  private where: WhereCondition = {};
  // ...
}
```

## 📚 관련 문서
- [Partner Company Permission Profiles Service](../partner-company-permission-profiles.service.ts)
- [Partner Company Permission Profiles Entity](../entities/)
- [Quota Manager Settings](../../../settings/QuotaManager)
- [TypeORM Query Builder Documentation](https://typeorm.io/select-query-builder)

---

*이 문서는 협력업체 권한 프로필 검색 조건 빌더의 완전한 기술 사양을 제공합니다. Builder 패턴을 활용하여 동적이고 유연한 데이터베이스 쿼리 생성을 지원하는 핵심 유틸리티입니다.*