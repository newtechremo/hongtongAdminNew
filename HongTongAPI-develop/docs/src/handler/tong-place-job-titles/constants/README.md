# TongPlace Job Titles Constants

## 개요

현장 직책 관리를 위한 TypeORM 쿼리 선택자(selector) 상수들을 정의하는 폴더입니다. 데이터베이스 조회 시 일관된 필드 선택과 관계 로딩을 보장합니다.

## 파일 구조

```
constants/
├── tong-place-job-title.default-select.ts  # 기본 필드 선택자
└── tong-place-job-title.relation-select.ts # 관계 포함 선택자
```

## 구성 요소

### 1. 기본 선택자 (Default Select)

**파일**: `tong-place-job-title.default-select.ts`

```typescript
export const TongPlaceJobTitleDefaultSelect: FindOptionsSelect<TongPlaceJobTitle> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
};
```

**목적**: TongPlaceJobTitle 엔티티의 기본 필드만 선택

**포함 필드**:
- `id`: 내부 ID (Primary Key)
- `uuid`: 외부 노출용 UUID
- `createdAt`: 생성 시간
- `updatedAt`: 수정 시간
- `deletedAt`: 소프트 삭제 시간 (Paranoid Entity)

### 2. 관계 포함 선택자 (Relation Select)

**파일**: `tong-place-job-title.relation-select.ts`

```typescript
export const TongPlaceJobTitleWithJobTitleSelect: FindOptionsSelect<TongPlaceJobTitle> = {
  ...TongPlaceJobTitleDefaultSelect,
  jobTitle: JobTitleDefaultSelect,
};
```

**목적**: 기본 필드 + JobTitle 관계 데이터 포함

**의존성**: 
- `TongPlaceJobTitleDefaultSelect` (같은 모듈)
- `JobTitleDefaultSelect` (job-titles 모듈)

## 기술 세부사항

### TypeORM FindOptionsSelect 패턴
```typescript
FindOptionsSelect<TongPlaceJobTitle>
```
- TypeORM의 타입 안전한 필드 선택 인터페이스
- 존재하지 않는 필드 선택 시 컴파일 에러 발생
- 성능 최적화를 위한 명시적 필드 선택

### 스프레드 문법 활용
```typescript
{
  ...TongPlaceJobTitleDefaultSelect,
  jobTitle: JobTitleDefaultSelect,
}
```
- 기본 선택자 재사용
- 점진적 확장 가능한 구조
- 코드 중복 방지

## 사용 패턴

### 1. 기본 조회
```typescript
const tongPlaceJobTitle = await repository.findOne({
  select: TongPlaceJobTitleDefaultSelect,
  where: { uuid: tongPlaceJobTitleUUID }
});
```

### 2. 관계 포함 조회
```typescript
const tongPlaceJobTitleWithJobTitle = await repository.findOne({
  select: TongPlaceJobTitleWithJobTitleSelect,
  where: { uuid: tongPlaceJobTitleUUID }
});
```

## 도메인 컨텍스트

### 비즈니스 의미
- **현장 직책**: 특정 현장에서 사용 가능한 직책 목록
- **협력사 직책**: 협력사는 별도 직책이 없어 현장 직책을 사용
- **직책 관리**: 현장별로 필요한 직책만 활성화

### 관계 설계
```
TongPlace (1) ←→ (N) TongPlaceJobTitle (N) ←→ (1) JobTitle
```
- 다대다 관계의 중간 테이블 역할
- 현장마다 사용 가능한 직책을 선별적으로 관리

## 성능 고려사항

### 선택적 필드 로딩
- 필요한 필드만 SELECT하여 네트워크 트래픽 감소
- 대용량 데이터 조회 시 메모리 사용량 최적화

### N+1 문제 방지
```typescript
// ❌ N+1 문제 발생 가능
const titles = await repository.find();
titles.forEach(title => title.jobTitle); // 각각 별도 쿼리

// ✅ 조인으로 한 번에 로딩
const titles = await repository.find({
  select: TongPlaceJobTitleWithJobTitleSelect
});
```

## 확장 가능성

### 새로운 선택자 추가
```typescript
// 현장 정보도 포함하는 선택자
export const TongPlaceJobTitleWithAllRelationsSelect = {
  ...TongPlaceJobTitleWithJobTitleSelect,
  tongPlace: TongPlaceDefaultSelect,
};
```

### 동적 선택자 생성
```typescript
function createSelectWithRelations(includeJobTitle: boolean, includeTongPlace: boolean) {
  const select = { ...TongPlaceJobTitleDefaultSelect };
  if (includeJobTitle) select.jobTitle = JobTitleDefaultSelect;
  if (includeTongPlace) select.tongPlace = TongPlaceDefaultSelect;
  return select;
}
```

## 코드 품질

### 타입 안전성
- TypeScript 타입 체크로 런타임 에러 방지
- IDE 자동 완성 및 리팩토링 지원

### 일관성
- 프로젝트 전체에서 동일한 패턴 사용
- 네이밍 컨벤션: `{Entity}DefaultSelect`, `{Entity}With{Relation}Select`

### 유지보수성
- 중앙화된 상수 관리
- 스키마 변경 시 한 곳만 수정

## 재구성 가이드라인

### 1. 파일 생성
```typescript
// 1. 기본 선택자 정의
export const TongPlaceJobTitleDefaultSelect = {
  // 기본 필드들...
};

// 2. 관계 포함 선택자 정의
export const TongPlaceJobTitleWith{Relation}Select = {
  ...TongPlaceJobTitleDefaultSelect,
  {relation}: {RelationEntity}DefaultSelect,
};
```

### 2. 의존성 관리
- 같은 모듈 내 상수: 상대 경로 import
- 다른 모듈 상수: 절대 경로 import
- 순환 의존성 방지

### 3. 명명 규칙
- `{EntityName}DefaultSelect`: 기본 필드만
- `{EntityName}With{RelationName}Select`: 특정 관계 포함
- `{EntityName}WithAllRelationsSelect`: 모든 관계 포함

이 상수들은 TongPlace Job Titles 모듈의 데이터 접근 계층에서 핵심적인 역할을 하며, 성능과 타입 안전성을 동시에 보장합니다.