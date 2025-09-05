# TongPlace Job Titles DTO

## 개요

현장 직책 관리 API의 요청/응답 데이터 구조를 정의하는 DTO(Data Transfer Object) 모음입니다. 현장에서 사용 가능한 직책을 관리하기 위한 모든 API 인터페이스를 제공합니다.

## 파일 구조

```
dto/
├── create-tong-place-job-title.dto.ts        # 현장 직책 생성 요청
├── find-tong-place-job-title.dto.ts          # 현장 직책 조회 요청
├── getTongPlaceJobTitleByKeywordQuery.dto.ts # 키워드 검색 요청
└── update-tong-place-job-title.dto.ts        # 현장 직책 수정 요청
```

## 구성 요소

### 1. 생성 DTO (Create)

**파일**: `create-tong-place-job-title.dto.ts`

```typescript
export class CreateTongPlaceJobTitleDto {
  @IsUUID(4)
  @IsString()
  jobTitleUUID: string;    // 직책 UUID

  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;   // 현장 UUID
}
```

**목적**: 현장에 직책을 연결하기 위한 생성 요청 데이터

**검증 규칙**:
- `jobTitleUUID`: UUID v4 형식의 직책 식별자
- `tongPlaceUUID`: UUID v4 형식의 현장 식별자
- 모든 필드 필수 입력

**비즈니스 로직**:
- 기존 JobTitle을 특정 TongPlace에 할당
- 중복 할당 방지 로직 필요
- 현장과 직책 존재 여부 사전 검증 필요

### 2. 조회 DTO (Find)

**파일**: `find-tong-place-job-title.dto.ts`

```typescript
export class FindTongPlaceJobTitleDto {
  @IsUUID(4)
  @IsString()
  tongPlaceJobTitleUUID: string;   // 현장 직책 UUID
}
```

**목적**: 특정 현장 직책의 상세 정보 조회

**검증 규칙**:
- `tongPlaceJobTitleUUID`: UUID v4 형식의 현장 직책 식별자
- 필수 입력 필드

**사용 시나리오**:
- 특정 현장 직책의 세부 정보 확인
- 직책 수정/삭제 전 데이터 확인
- 권한 검증을 위한 현장 직책 정보 조회

### 3. 키워드 검색 DTO (Query)

**파일**: `getTongPlaceJobTitleByKeywordQuery.dto.ts`

```typescript
export class GetTongPlaceJobTitleQueryDto extends PageNation {
  @IsString()
  @IsUUID(4)
  tongPlaceUUID: string;     // 검색할 현장 UUID

  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;          // 검색 키워드 (선택)
}
```

**목적**: 현장 내 직책을 키워드로 검색하고 페이지네이션 지원

**상속**: `PageNation` - 페이지네이션 기능 포함

**검증 규칙**:
- `tongPlaceUUID`: UUID v4 형식의 현장 식별자 (필수)
- `keyword`: 0-1000자 문자열 (선택)
- 페이지네이션 파라미터 (상속)

**특별 고려사항**:
- **협력사 직책 처리**: 협력사는 별도 직책이 없어 현장 직책을 사용
- **검색 범위**: 특정 현장에 할당된 직책만 검색
- **성능**: 키워드 검색 시 인덱스 활용 고려

### 4. 수정 DTO (Update)

**파일**: `update-tong-place-job-title.dto.ts`

```typescript
export class UpdateTongPlaceJobTitleDto extends PartialType(
  CreateTongPlaceJobTitleDto,
) {}
```

**목적**: 현장 직책 정보 부분 수정

**패턴**: NestJS `PartialType` - 생성 DTO의 모든 필드를 선택적으로 변환

**수정 가능 필드**:
- `jobTitleUUID?`: 다른 직책으로 변경 (선택)
- `tongPlaceUUID?`: 다른 현장으로 이동 (선택)

**비즈니스 제약**:
- 실제로는 현장 직책 관계를 수정하기보다 삭제 후 재생성이 일반적
- 데이터 일관성을 위해 트랜잭션 처리 필요

## 기술 세부사항

### 검증 데코레이터

#### UUID 검증
```typescript
@IsUUID(4)
@IsString()
```
- UUID v4 형식 강제
- 문자열 타입 보장
- 잘못된 UUID 형식 시 400 에러

#### 길이 제한
```typescript
@Length(0, 1000)
```
- 키워드 최대 1000자 제한
- SQL Injection 방지
- 성능 최적화

#### 선택적 필드
```typescript
@IsOptional()
```
- 필드 존재하지 않아도 유효
- undefined/null 허용

### Swagger 문서화

#### 기본 패턴
```typescript
@ApiProperty({
  description: '필드 설명',
  required: true/false,
  nullable: true/false,
})
```

#### 특별한 설명
- 협력사 직책 사용 방식 명시
- 비즈니스 컨텍스트 포함
- 한국어 주석으로 도메인 지식 전달

## 사용 패턴

### 1. 현장 직책 생성
```typescript
POST /api/v1/tong-place-job-titles
{
  "jobTitleUUID": "550e8400-e29b-41d4-a716-446655440000",
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440001"
}
```

### 2. 현장 직책 검색
```typescript
GET /api/v1/tong-place-job-titles/search?tongPlaceUUID={uuid}&keyword=기사&page=1&limit=10
```

### 3. 특정 현장 직책 조회
```typescript
GET /api/v1/tong-place-job-titles/{tongPlaceJobTitleUUID}
```

### 4. 현장 직책 수정
```typescript
PATCH /api/v1/tong-place-job-titles/{tongPlaceJobTitleUUID}
{
  "jobTitleUUID": "550e8400-e29b-41d4-a716-446655440002"
}
```

## 도메인 컨텍스트

### 비즈니스 의미

#### 현장 직책 관리
- **목적**: 현장별로 필요한 직책만 활성화
- **이유**: 모든 직책이 모든 현장에 필요하지 않음
- **효과**: 사용자 혼란 방지, 관리 효율성 증대

#### 협력사 직책 체계
- **현재**: 협력사는 별도 직책 체계 없음
- **해결**: 현장 직책을 공유 사용
- **검색**: 현장 UUID로 해당 현장의 직책 검색

### 데이터 흐름

```
1. 관리자가 현장에 필요한 직책들을 선별
2. CreateTongPlaceJobTitleDto로 현장-직책 관계 생성
3. 협력사/근로자가 GetTongPlaceJobTitleQueryDto로 사용 가능한 직책 조회
4. 선택한 직책으로 권한 신청 또는 배정
```

## 성능 고려사항

### 검색 최적화

#### 인덱스 전략
```sql
-- 현장별 직책 검색 최적화
CREATE INDEX idx_tong_place_job_title_search 
ON tong_place_job_titles (tong_place_uuid, deleted_at);

-- 직책명 키워드 검색 (JobTitle 테이블)
CREATE INDEX idx_job_title_name_search 
ON job_titles (name, deleted_at);
```

#### 쿼리 최적화
- 현장 UUID 우선 필터링
- 소프트 삭제 레코드 제외
- LIKE 검색 최소화

### 캐싱 전략
```typescript
// Redis 키 패턴
const cacheKey = `tong-place-job-titles:${tongPlaceUUID}:${keyword}:${page}`;
```

## 확장 가능성

### 1. 고급 검색 DTO
```typescript
export class AdvancedSearchTongPlaceJobTitleDto extends GetTongPlaceJobTitleQueryDto {
  @IsOptional()
  @IsEnum(JobTitleCategory)
  category?: JobTitleCategory;        // 직책 카테고리 필터

  @IsOptional()
  @IsBoolean()
  includeInactive?: boolean;          // 비활성 직책 포함 여부

  @IsOptional()
  @IsArray()
  @IsUUID(4, { each: true })
  excludeUUIDs?: string[];           // 제외할 직책 UUID 목록
}
```

### 2. 대량 작업 DTO
```typescript
export class BulkCreateTongPlaceJobTitleDto {
  @IsUUID(4)
  tongPlaceUUID: string;

  @IsArray()
  @IsUUID(4, { each: true })
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  jobTitleUUIDs: string[];           // 최대 50개 직책 일괄 추가
}
```

### 3. 정렬/필터링 확장
```typescript
export class GetTongPlaceJobTitleQueryDto extends PageNation {
  // 기존 필드들...

  @IsOptional()
  @IsEnum(['name', 'createdAt', 'category'])
  sortBy?: string;                   // 정렬 기준

  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC';        // 정렬 순서
}
```

## 에러 처리

### 검증 에러
```typescript
// 400 Bad Request
{
  "message": [
    "jobTitleUUID must be a UUID",
    "tongPlaceUUID should not be empty"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

### 비즈니스 에러
```typescript
// 409 Conflict - 중복 직책 할당
{
  "message": "Job title already assigned to this tong place",
  "error": "Conflict",
  "statusCode": 409
}

// 404 Not Found - 존재하지 않는 현장/직책
{
  "message": "TongPlace or JobTitle not found",
  "error": "Not Found",
  "statusCode": 404
}
```

## 재구성 가이드라인

### 1. DTO 생성 절차
```typescript
// 1. 기본 DTO 클래스 정의
export class {Action}TongPlaceJobTitleDto {
  // 필요한 필드 정의
}

// 2. 검증 데코레이터 추가
@IsUUID(4) @IsString() fieldName: string;

// 3. Swagger 문서화
@ApiProperty({ description, required, nullable })

// 4. 비즈니스 로직 고려 사항 주석 추가
```

### 2. 명명 규칙
- Create: `Create{Entity}Dto`
- Update: `Update{Entity}Dto` (PartialType 활용)
- Find: `Find{Entity}Dto` 
- Query: `Get{Entity}QueryDto` (PageNation 상속)

### 3. 검증 전략
- UUID 필드: `@IsUUID(4)` + `@IsString()`
- 선택 필드: `@IsOptional()`
- 길이 제한: `@Length(min, max)`
- 열거형: `@IsEnum(EnumType)`

이 DTO들은 현장 직책 관리의 핵심 인터페이스로, 타입 안전성과 데이터 무결성을 보장하면서 협력사의 특수한 요구사항도 고려한 설계입니다.