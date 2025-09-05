# Files DTO 모듈 문서

## 개요
Files DTO 모듈은 파일 관리 시스템의 API 인터페이스를 정의하는 모듈입니다. 파일 생성, 조회, 수정과 관련된 데이터 전송 객체(DTO)를 제공하며, 파일 공유 권한 관리와 현장 서류 관리를 위한 확장 기능을 포함합니다.

## 위치
- **경로**: `./src/handler/files/dto`
- **타입**: FOLDER (P2 - 지원 모듈)
- **파일 수**: 3개

## 구조
```
dto/
├── create-file.dto.ts      # 파일 생성 관련 DTO
├── find-file.dto.ts        # 파일 조회 관련 DTO
└── update-file.dto.ts      # 파일 수정 관련 DTO
```

## 기술 아키텍처

### 핵심 구성요소
1. **파일 생성 DTO** (`CreateFileBodyDto`, `CreateFileDto`, `CreateFileShareDto`)
2. **파일 조회 DTO** (`FindFileDto`, `FindFileShareDto`)
3. **파일 수정 DTO** (`UpdateFileDto`)

### DTO 클래스 계층구조
```
CreateFileDto (기본)
├── CreateFileBodyDto (멀티파트 업로드용)
└── CreateFileShareDto (권한 프로필 포함)

FindFileDto (기본)
└── FindFileShareDto (권한 프로필 포함)

UpdateFileDto (독립형)
```

## 종속성

### 내부 종속성
- `../enum/file.enum` - 파일 타입 정의
- `../../agreements/dto/agreement-template.dto` - 동의서 템플릿
- `../../../utils/EnumUtil` - Enum 유틸리티
- `../../../utils/MarkDownUtils` - 마크다운 테이블 생성

### 외부 종속성
- **NestJS**: `@ApiProperty`, Swagger 문서화
- **class-validator**: 데이터 검증 데코레이터
- **TypeScript**: 타입 안정성

## 핵심 구현 세부사항

### 1. 파일 생성 DTO

#### CreateFileBodyDto
멀티파트 파일 업로드를 위한 DTO입니다.

**특징:**
- 파일 업로드 전용 (binary 타입)
- 동의서 JSON 지원
- 썸네일 옵션 지원

**핵심 필드:**
```typescript
name: string;              // 파일 이름
type: FileEnumType;        // 파일 타입 (17개 타입 지원)
url: string;              // 파일 원본 URL
thumbnail_url?: string;    // 썸네일 URL (옵션)
userUUID: string;         // 사용자 UUID
agreementJson?: string;   // 동의서 JSON (현장 서류용)
```

#### CreateFileDto
일반 파일 생성을 위한 기본 DTO입니다.

**특징:**
- 기본 파일 정보 포함
- 생성자 패턴 지원
- 타입 안정성 보장

#### CreateFileShareDto
파일 공유 권한과 함께 생성하는 확장 DTO입니다.

**확장 필드:**
```typescript
contractorPermissionProfileUUID?: string;        // 근로자 권한 프로필
partnerCompanyPermissionProfileUUID?: string;    // 협력사 권한 프로필
tongPlacePermissionProfileUUID?: string;         // 현장 권한 프로필
fileUUID: string;                                // 파일 UUID
```

### 2. 파일 조회 DTO

#### FindFileDto
파일 조회를 위한 기본 DTO입니다.

**조회 조건:**
```typescript
fileUUID?: string;     // 파일 UUID
userUUID?: string;     // 사용자 UUID
type?: FileEnumType;   // 파일 타입
```

#### FindFileShareDto
권한 프로필과 함께 파일을 조회하는 확장 DTO입니다.

**추가 조건:**
- 근로자 권한 프로필 UUID
- 협력사 권한 프로필 UUID
- 현장 권한 프로필 UUID

### 3. 파일 수정 DTO

#### UpdateFileDto
파일 정보 수정을 위한 DTO입니다.

**수정 가능 필드:**
```typescript
name?: string;                              // 파일 이름
profileUUID?: string;                       // 기본 프로필 UUID
tongPlacePermissionProfileUUID?: string;    // 현장 권한 프로필 UUID
```

**주의사항:**
- 파일 타입, URL, 썸네일 URL은 수정 불가 (주석 처리)
- 프로필 연결 정보만 수정 가능

## 비즈니스 로직 및 규칙

### 1. 파일 타입 체계
```typescript
// 17개 파일 타입 지원
enum FILE_ENUM {
  OTHER_FILE,                                    // 기타 파일
  CONTRACTOR_OTHER_FILE,                         // 근로자 기타 파일
  PARTNER_COMPANY_OTHER_FILE,                    // 협력사 기타 파일
  TONG_PLACE_OTHER_FILE,                        // 현장 기타 파일
  CONSENT_TO_PERSONAL_INFORMATION,               // 개인정보 동의서
  TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION, // 교육 이수 확인서
  SAFETY_MANAGEMENT_PLEDGE,                      // 안전관리 서약서
  HEALTH_QUESTIONNAIRE,                          // 건강문진표
  BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE, // 기초안전보건교육증
  CONTRACTOR_FILE,                               // 근로자 서류
  PARTNER_COMPANY_FILE,                          // 협력사 서류
  TONG_PLACE_FILE,                              // 현장 서류
}
```

### 2. 파일 수량 제한
- **기초안전보건교육증**: 1개 제한
- **현장 등록 서류**: 4개 제한
- **기타 서류**: 10개 제한

### 3. 권한 프로필 관리
- **근로자 프로필**: 개인 근로자 파일 공유
- **협력사 프로필**: 협력사 수준 파일 공유
- **현장 프로필**: 현장 전체 파일 공유

## 통합 포인트

### 1. 파일 업로드 시스템
```typescript
// 멀티파트 업로드 예시
@Post('/upload')
@UseInterceptors(FileInterceptor('file'))
async uploadFile(@Body() createFileDto: CreateFileBodyDto) {
  return await this.filesService.createFile(createFileDto);
}
```

### 2. 권한 기반 파일 공유
```typescript
// 권한 프로필 기반 파일 공유
const shareDto = new CreateFileShareDto({
  ...fileData,
  tongPlacePermissionProfileUUID: 'profile-uuid',
  fileUUID: 'file-uuid'
});
```

### 3. 동의서 템플릿 연동
```typescript
// 현장 서류 등록 시 동의서 JSON 포함
const createDto = new CreateFileBodyDto({
  ...fileData,
  agreementJson: JSON.stringify(agreementTemplate)
});
```

## 기술 사양

### 1. 유효성 검증
```typescript
// UUID 검증
@IsUUID(4)
@IsString()
userUUID: string;

// Enum 검증
@IsEnum(FILE_ENUM)
type: FileEnumType;

// 옵션 필드 검증
@IsOptional()
@IsString()
thumbnail_url?: string;
```

### 2. Swagger 문서화
```typescript
// 동적 테이블 생성으로 문서화
@ApiProperty({
  description: `파일 타입 ${generateGFMTable([
    ['키', '설명'],
    ...getKenAndValueArrayFromEnum(FILE_SWAGGER),
  ])}`,
  enum: FILE_ENUM,
})
```

### 3. 생성자 패턴
```typescript
// 타입 안정성을 위한 생성자 패턴
constructor(params?: {
  name: string;
  type: FileEnumType;
  url: string;
  userUUID: string;
}) {
  if (params) {
    Object.assign(this, params);
  }
}
```

## 재구성 가이드라인

### 1. 새로운 파일 타입 추가
```typescript
// 1. enum에 새 타입 추가
enum FILE_ENUM {
  NEW_FILE_TYPE = 'NEW_FILE_TYPE',
}

// 2. Swagger 문서에 설명 추가
enum FILE_SWAGGER {
  NEW_FILE_TYPE = '새로운 파일 타입 설명',
}

// 3. 관련 DTO 업데이트
```

### 2. 권한 프로필 확장
```typescript
// 새로운 권한 프로필 타입 추가
export class CreateFileShareDto extends CreateFileDto {
  @ApiProperty({
    description: 'newPermissionProfileUUID',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  newPermissionProfileUUID?: string;
}
```

### 3. 파일 메타데이터 확장
```typescript
// 파일 메타데이터 필드 추가
export class CreateFileDto {
  @ApiProperty({
    description: '파일 크기',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  fileSize?: number;
}
```

### 4. 유지보수 가이드
- 새로운 파일 타입 추가 시 관련 DTO 모두 업데이트
- 권한 프로필 변경 시 Share DTO 동기화
- 유효성 검증 규칙 변경 시 전체 DTO 검토
- Swagger 문서 업데이트 필수

## 패턴 준수사항

### 1. DTO 명명 규칙
- 생성: `Create[Entity]Dto`
- 조회: `Find[Entity]Dto`
- 수정: `Update[Entity]Dto`
- 확장: `[Base]Dto` → `[Base][Feature]Dto`

### 2. 검증 패턴
- 필수 필드: `@IsString()`, `@IsUUID(4)`, `@IsEnum()`
- 옵션 필드: `@IsOptional()` 우선 적용
- 타입 안정성: TypeScript 타입과 검증 데코레이터 일치

### 3. 문서화 패턴
- 모든 필드에 `@ApiProperty()` 적용
- 동적 테이블 생성으로 Enum 문서화
- 예시와 설명 포함

### 4. 구조 패턴
- 기본 DTO 먼저 정의
- 확장 DTO는 상속 활용
- 생성자 패턴으로 타입 안정성 보장

이 모듈은 Files 도메인의 API 인터페이스를 정의하며, 파일 관리, 권한 제어, 문서화가 통합된 종합적인 DTO 시스템을 제공합니다.