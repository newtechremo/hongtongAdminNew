# TongPlace DTO Documentation

## Overview

The `src/handler/tong-places/dto` folder contains Data Transfer Objects (DTOs) for the TongPlace (현장) domain, which is a core P1 business functionality in the HongTong construction site management system. TongPlace represents construction sites/workplaces and is one of the most critical entities in the system.

## Architecture Context

### Domain Positioning
- **Priority**: P1 (Core business functionality)
- **Domain**: TongPlace Core - Main workplace management 
- **System Role**: Central entity that coordinates contractors, partner companies, attendances, and safety management
- **Database**: Dual architecture (MySQL for transactional data + MongoDB for documents)

### Technical Implementation
- **Framework**: NestJS with TypeScript
- **Validation**: class-validator decorators with comprehensive business rules
- **Documentation**: Swagger/OpenAPI with detailed Korean descriptions
- **Patterns**: Standard DTO patterns with validation, transformation, and nested validation

## File Structure (12 DTOs)

```
dto/
├── create-tong-place.dto.ts           # 현장 생성 (가장 복잡한 DTO)
├── update-tong-place.dto.ts           # 현장 수정
├── modify-tong-place.dto.ts           # 현장 변경 (업데이트와 다른 패턴)
├── find-tong-place.dto.ts             # 현장 조회/검색
├── find-tong-place-back-office.dto.ts # 백오피스 조회
├── add-contractor-to-tong-place.dto.ts # 시공사 추가
├── change-allow-state.dto.ts          # 승인 상태 변경
├── change-operation-state-by-admin.dto.ts # 관리자 운영 상태 변경
├── duplicate-check.dto.ts             # 중복 확인
├── getTongPlaceByKeywordQuery.dto.ts  # 키워드 검색
├── order-subscribe-plan.dto.ts        # 구독 플랜 주문
└── register-init-job.dto.ts          # 초기화 작업 등록
```

## Core DTO Analysis

### 1. CreateTongPlaceDto (Main Creation DTO)

**Purpose**: 새로운 현장(TongPlace) 생성을 위한 가장 복잡하고 중요한 DTO

**Key Components**:
- `CreateTongPlaceBodyDto`: 실제 현장 데이터 (30+ 필드)
- `CreateTongPlaceDocumentDto`: MongoDB 문서 생성용

**Critical Fields**:
```typescript
// 기본 정보
industryClassification: TONG_PLACE_INDUSTRY  // 건설/산업 구분
name: string                                 // 현장명
placeClassification: TONG_PLACE_CONTRACTOR   // 시공사 구분
constructionType: TONG_PLACE_TYPE           // 건축/토목/플랜트/기타

// 기간 및 위치
constructionStartDate: Date                  // 공사 시작일
constructionEndDate: Date                   // 공사 종료일  
address: string                             // 주소
longitude?: number                          // 경도 (-180~180)
latitude?: number                           // 위도 (-90~90)

// 사업 정보
businessRegisterNumber?: string             // 사업자등록번호
constructionAmount: number                  // 공사금액(백만원)
tongPlaceNumber: string                     // 현장 전화번호

// 파일 업로드
placeImg?: any                             // 현장 사진
businessRegisterNumberImg?: any            // 사업자등록증
```

**Validation Features**:
- 비즈니스 등록번호 커스텀 검증 (`@IsBusinessRegistrationNumber()`)
- 전화번호 지역별 검증 (`@IsLocaleMobile()`)
- GFM 테이블로 enum 설명 자동 생성
- 파일 업로드 지원 (multipart/form-data)

### 2. UpdateTongPlaceDto vs ModifyTongPlaceDto

**UpdateTongPlaceDto**:
- 관리자용 업데이트 (허용상태, 초기화상태 등 포함)
- `allowState`, `allowStateSorting` 필드 포함
- 시스템 레벨 수정 지원

**ModifyTongPlaceDto**:
- 사용자용 수정 (일반적인 현장 정보 변경)
- `OmitType(PartialType(CreateTongPlaceBodyDto))` 상속
- 중단상태 변경, 이미지 삭제 등 실무 기능

### 3. Permission & State Management DTOs

**ChangeAllowStateBodyDto**:
```typescript
contractorUUID?: string      // 시공사 UUID (단독현장은 제외)
tongPlaceUUID: string        // 현장 UUID
allowState: PERMISSION_STATE // REQUESTED/ALLOWED/DISALLOWED
```

**State Management Pattern**:
- 허용상태: `PERMISSION_STATE` (요청됨/허용됨/거부됨)
- 운영상태: `TongPlaceStateEnum` (시작전/운영중/중단/완료)
- 초기화상태: `INITIALIZATION_STATE` (생성됨/초기화중/완료)

### 4. Search & Query DTOs

**FindTongPlaceDto** (기본 검색):
```typescript
tongPlaceUUID?: string            // UUID 검색
businessRegisterNumber?: string   // 사업자번호 검색  
tongPlaceNumber?: string          // 전화번호 검색
```

**SearchResourcePermissionsWithKeywordQueryDto** (키워드 검색):
```typescript
keyword?: string        // 0-1000자 검색어
withCount?: boolean     // 전체 카운트 포함 여부
// + PageNation 상속
```

## Business Logic Patterns

### 1. Enum Integration with Documentation
```typescript
// 자동 테이블 생성으로 API 문서 개선
@ApiProperty({
  description: `현장 구분${generateGFMTable([
    ['키', '설명'],
    [TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR, '최초 시공사'],
    [TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR, '기존 시공사'],
    [TONG_PLACE_CONTRACTOR.NONE, '시공사 없음'],
  ])}`,
})
```

### 2. File Upload Handling
```typescript
// S3 업로드를 위한 파일 DTO 패턴
@ApiProperty({
  type: 'file',
  items: {
    type: 'string',
    format: 'binary',
  },
})
placeImg?: any;
```

### 3. Geographic Data Validation
```typescript
// 정밀한 좌표 검증
@Min(-180) @Max(180)  // 경도
@Min(-90) @Max(90)    // 위도
```

### 4. Cross-Entity Relationships
```typescript
// 엔티티 간 관계 DTO
export class AddContractorToTongPlaceDto {
  @ValidateNested()
  tongPlace: TongPlace;    // 현장 엔티티
  
  @ValidateNested()  
  contractor: Contractor;  // 시공사 엔티티
}
```

## Integration Points

### 1. MongoDB Document DTOs
- `CreateTongPlaceDocumentDto`: 위험성평가 문서 생성
- MongoDB 좌표 데이터: `tongPlaceCoordinated` (2dsphere index)
- 문서 기반 데이터와 관계형 데이터 동기화

### 2. Payment Integration  
- `OrderSubscribePlanDto`: 구독 플랜 결제 연동
- 현장별 구독 관리 (Payment 엔티티 연결)

### 3. Permission System Integration
- 다층 권한 구조: TongPlace → Contractor → User
- 상태 기반 접근 제어 (allowState, allowStateSorting)

## Validation Strategy

### 1. Multi-Layer Validation
```typescript
// 1. 타입 검증
@IsString() @IsUUID(4)

// 2. 비즈니스 규칙 검증  
@IsBusinessRegistrationNumber()
@IsLocaleMobile()

// 3. 범위 검증
@MinLength(1) @MaxLength(NAME_LENGTH_CONSTANT)
@Min(-180) @Max(180)

// 4. 조건부 검증
@IsOptional() // 선택적 필드
```

### 2. Transform Patterns
```typescript
// 타입 변환 with 안전성
@Transform(transformWrapper(Number), { toClassOnly: true })
@Transform(transformWrapper(Boolean), { toClassOnly: true })
```

## Error Handling Patterns

### 1. Validation Errors
- class-validator 자동 검증 메시지
- 다국어 지원 (한국어 설명)
- 비즈니스 규칙 위반 시 명확한 오류

### 2. Enum Validation
- 잘못된 enum 값에 대한 자동 검증
- GFM 테이블로 유효한 값 문서화

## Performance Considerations

### 1. Optional Fields Strategy
- 대부분의 필드가 `@IsOptional()` 지원
- 부분 업데이트 최적화
- 불필요한 데이터 전송 방지

### 2. Pagination Support
- `PageNation` 기본 클래스 활용
- `withCount` 옵션으로 성능 조절

## Security Features

### 1. Input Sanitization
- 모든 문자열 입력 길이 제한
- 특수 문자 검증 (전화번호, 사업자번호)
- 파일 업로드 타입 제한

### 2. Authorization Context
- UUID 기반 리소스 식별
- 권한 상태 기반 접근 제어
- 관리자/사용자 분리된 DTO

## Development Guidelines

### 1. DTO 네이밍 규칙
- `Create*Dto`: 생성용
- `Update*Dto`: 관리자 수정용  
- `Modify*Dto`: 사용자 수정용
- `Find*Dto`: 조회용
- `*ParamsDto`: URL 파라미터용
- `*QueryDto`: 쿼리스트링용
- `*BodyDto`: 요청 바디용

### 2. Swagger 문서화 표준
- 한국어 설명 필수
- Enum은 GFM 테이블로 설명
- 필수/선택 여부 명시
- 파일 업로드는 binary format 지정

### 3. 검증 데코레이터 순서
```typescript
@ApiProperty({ description: '...' })  // 1. API 문서화
@IsOptional()                         // 2. 선택사항 여부
@Transform(...)                       // 3. 타입 변환
@IsString() @IsUUID()                // 4. 기본 타입 검증
@MinLength() @MaxLength()            // 5. 길이 검증
@IsEnum() @IsCustomValidator()       // 6. 비즈니스 검증
```

## Reconstruction Guidelines

### 1. 새로운 DTO 추가 시
1. 적절한 네이밍 규칙 준수
2. 기존 패턴 참조 (Create/Update/Find 등)
3. 한국어 설명과 GFM 테이블 활용
4. 적절한 검증 데코레이터 적용
5. Swagger 문서 자동 생성 확인

### 2. 기존 DTO 수정 시
1. 하위 호환성 고려 (`@IsOptional()` 활용)
2. 검증 규칙 변경 시 영향도 분석
3. MongoDB와 MySQL 동기화 확인
4. 관련 엔티티와의 일관성 유지

### 3. 성능 최적화
1. 불필요한 필드 제거
2. 조건부 검증 최소화
3. Transform 로직 최적화
4. 페이지네이션 활용

이 TongPlace DTO 컬렉션은 현장통 시스템의 핵심 비즈니스 로직을 담당하며, 안전성과 확장성을 고려한 체계적인 설계를 보여줍니다.