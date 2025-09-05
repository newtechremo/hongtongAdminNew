# Files Constants 모듈 문서

## 개요
Files Constants 모듈은 파일 관련 데이터베이스 쿼리에서 사용되는 표준 select 옵션을 정의하는 모듈입니다. TypeORM의 `FindOptionsSelect`를 활용하여 파일 엔티티의 필드 선택을 최적화하고 쿼리 성능을 향상시킵니다.

## 위치
- **경로**: `./src/handler/files/constants`
- **타입**: FOLDER (P2 - 지원 모듈)
- **파일 수**: 1개

## 구조
```
constants/
└── file.default-select.ts    # 파일 엔티티 select 옵션
```

## 기술 아키텍처

### 핵심 구성요소
1. **파일 기본 선택 옵션** (`FileDefaultSelect`)
2. **긴급 사이렌 설정 파일 선택 옵션** (`FileWithEmergencySirenSettingSelect`)

### 상수 정의

#### FileDefaultSelect
파일 엔티티의 기본 필드만 선택하는 표준 옵션입니다.

**포함 필드:**
- `id`: 기본 키 (number)
- `uuid`: 고유 식별자 (string)
- `createdAt`: 생성 시간 (Date)
- `updatedAt`: 수정 시간 (Date)
- `deletedAt`: 삭제 시간 (Date, soft delete)
- `type`: 파일 타입 (FileEnumType)
- `name`: 파일 이름 (string)
- `url`: 파일 원본 URL (string)
- `thumbnail_url`: 썸네일 URL (string, optional)

#### FileWithEmergencySirenSettingSelect
긴급 사이렌 설정과 관련된 파일을 조회할 때 사용하는 확장 옵션입니다.

**추가 필드:**
- `emergencySirenSettingContractorUUID`: 긴급 사이렌 설정 근로자 UUID
- `emergencySirenSettingTongPlaceUUID`: 긴급 사이렌 설정 현장 UUID

## 종속성

### 내부 종속성
- `../entities/file.entity` - File 엔티티 타입 정의
- `typeorm` - FindOptionsSelect 인터페이스

### 외부 종속성
- **TypeORM**: 쿼리 최적화를 위한 select 옵션 정의

## 핵심 구현 세부사항

### 1. TypeORM Select 최적화
```typescript
export const FileDefaultSelect: FindOptionsSelect<File> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  type: true,
  name: true,
  url: true,
  thumbnail_url: true,
};
```

### 2. 도메인별 확장 옵션
```typescript
export const FileWithEmergencySirenSettingSelect: FindOptionsSelect<File> = {
  ...FileDefaultSelect,
  emergencySirenSettingContractorUUID: true,
  emergencySirenSettingTongPlaceUUID: true,
};
```

## 비즈니스 로직 및 규칙

### 1. 쿼리 최적화 전략
- **기본 옵션**: 일반적인 파일 조회 시 필요한 최소 필드만 선택
- **확장 옵션**: 특정 도메인 관련 추가 필드 포함
- **성능 최적화**: 불필요한 관계 테이블 조인 방지

### 2. 필드 선택 기준
- **기본 메타데이터**: id, uuid, timestamps
- **핵심 파일 정보**: type, name, url, thumbnail_url
- **소프트 삭제 지원**: deletedAt 필드 포함
- **확장 필드**: 도메인별 필요 시 추가

## 통합 포인트

### 1. 파일 서비스 연동
```typescript
// files.service.ts에서 사용 예시
const files = await this.filesRepository.find({
  select: FileDefaultSelect,
  where: conditions
});
```

### 2. 긴급 사이렌 시스템 연동
```typescript
// 긴급 사이렌 관련 파일 조회
const emergencyFiles = await this.filesRepository.find({
  select: FileWithEmergencySirenSettingSelect,
  where: { emergencySirenSettingTongPlaceUUID: tongPlaceUUID }
});
```

## 기술 사양

### 타입 정의
```typescript
// TypeORM FindOptionsSelect 활용
FindOptionsSelect<File> = {
  [P in keyof File]?: boolean | FindOptionsSelect<File[P]>
}
```

### 성능 고려사항
1. **필드 선택 최적화**: 필요한 필드만 조회하여 네트워크 트래픽 감소
2. **메모리 사용량 최적화**: 불필요한 데이터 로딩 방지
3. **쿼리 성능 향상**: 관계 테이블 조인 최소화

## 재구성 가이드라인

### 1. 새로운 Select 옵션 추가
```typescript
export const FileWithCustomSelect: FindOptionsSelect<File> = {
  ...FileDefaultSelect,
  customField: true,
  anotherField: true,
};
```

### 2. 도메인별 확장 패턴
```typescript
// 패턴: FileWith[DomainName]Select
export const FileWithDocumentSelect: FindOptionsSelect<File> = {
  ...FileDefaultSelect,
  documentSpecificField: true,
};
```

### 3. 성능 최적화 팁
- 자주 사용되는 필드 조합을 상수로 정의
- 관계 테이블 조인이 필요한 경우 별도 옵션 생성
- 도메인별 특수 요구사항에 맞는 커스텀 옵션 제공

### 4. 유지보수 가이드
- 새로운 파일 필드 추가 시 적절한 select 옵션 업데이트
- 성능 모니터링을 통한 select 옵션 최적화
- 도메인별 요구사항 변경 시 확장 옵션 조정

## 패턴 준수사항

### 1. 명명 규칙
- 기본 옵션: `[Entity]DefaultSelect`
- 확장 옵션: `[Entity]With[Feature]Select`
- 일관된 PascalCase 사용

### 2. 구조 패턴
- 기본 옵션을 먼저 정의
- 확장 옵션은 기본 옵션을 spread operator로 확장
- 타입 안정성을 위한 TypeORM 타입 활용

### 3. 성능 패턴
- 필요한 필드만 선택하는 최소 원칙
- 관계 테이블 조인 최소화
- 도메인별 특화된 select 옵션 제공

이 모듈은 Files 도메인에서 데이터베이스 쿼리 최적화를 위한 핵심 인프라를 제공하며, 성능과 메모리 효율성을 고려한 설계를 따릅니다.