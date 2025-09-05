# Job Titles Module Documentation

## Component Overview

**Path**: `./src/handler/job-titles`  
**Type**: Supporting Module (P2 Priority)  
**Purpose**: 직책/직종 관리 시스템

직책(Position)과 직종(Occupation)을 통합 관리하는 모듈로, 건설 현장의 다양한 직무 체계를 지원합니다. 시공사(Contractor)와 현장(TongPlace) 단위로 직책을 관리하며, 기본 템플릿 기능을 제공합니다.

## Technical Architecture

### Module Structure
```
job-titles/
├── job-titles.module.ts                 # NestJS 모듈 정의
├── job-titles.controller.ts             # REST API 엔드포인트
├── job-titles.service.ts                # 비즈니스 로직
├── job-title-default-templates.provider.ts # 기본 템플릿 프로바이더
├── constants/
│   └── job-title.default-select.ts      # 기본 조회 필드
├── dto/
│   ├── create-job-title.dto.ts          # 생성 DTO
│   ├── find-job-title.dto.ts            # 조회 DTO
│   └── update-job-title.dto.ts          # 수정 DTO
├── entities/
│   ├── job-title.entity.ts              # TypeORM 엔티티
│   └── job-title.interface.ts           # 인터페이스
├── enum/
│   └── job-title-category.enum.ts       # 직종 카테고리 열거형
├── migrations/
│   └── 1706087001711-job-title.migration.ts # 데이터베이스 마이그레이션
├── responses/
│   └── job-title.success.response.ts    # API 응답 타입
├── templates/
│   ├── job-title-parsing-from-xlsx.spec.ts # Excel 파싱 테스트
│   └── job-title-template-v1.xlsx       # Excel 템플릿
└── utils/
    └── create-job-title-param-check.ts  # 파라미터 검증 유틸리티
```

### Entity Design
```typescript
@Entity()
export class JobTitle extends RemoBaseParanoidEntity {
  position: string;        // 직책 (예: 팀장, 과장)
  occupation: string;      // 직종 (예: 철근공, 용접공)
  category: JOB_TITLE_CATEGORY;  // 카테고리 (직책/건축/토목/플랜트)
  default: boolean;        // 기본 템플릿 여부
  version: number;         // Excel 템플릿 버전
}
```

## Dependencies

### Internal Dependencies
- **RemoLoggerModule**: 로깅 시스템
- **contractor-job-titles**: 시공사별 직책 관리
- **tong-place-job-titles**: 현장별 직책 관리
- **Base Entity**: RemoBaseParanoidEntity (soft delete 지원)

### External Dependencies
- **TypeORM**: MySQL 데이터베이스 ORM
- **NestJS**: 프레임워크 코어
- **class-validator**: DTO 검증
- **swagger**: API 문서화

## Core Implementation Details

### 1. Job Title Categories (직종 카테고리)
```typescript
export enum JOB_TITLE_CATEGORY {
  POSITION = 0,           // 직책
  ARCHITECTURE = 1,       // 직종-건축
  CIVIL_ENGINEERING = 2,  // 직종-토목
  PLANT = 3,             // 직종-플랜트
}
```

### 2. Creator Types (생성 주체)
```typescript
export enum JOB_TITLE_CREATOR {
  CONTRACTOR = 'CONTRACTOR',    // 시공사에서 생성
  TONG_PLACE = 'TONG_PLACE',   // 현장에서 생성
}
```

### 3. Default Template System
```typescript
// 기본 템플릿 프로바이더
export const jobTitleDefaultTemplatesProvider = [{
  provide: DEFAULT_JOB_TITLE_TEMPLATES,
  useFactory: async (dataSource: DataSource) => {
    const DefaultJobTitles = await dataSource
      .getRepository(JobTitle)
      .find({ where: { default: true } });
    return { get: () => DefaultJobTitles };
  },
  inject: [DATA_SOURCE],
}];
```

## Business Logic and Rules

### 1. Job Title Creation Process
1. **검증**: 카테고리와 필수 필드 확인
2. **생성**: JobTitle 엔티티 생성
3. **연결**: Creator 타입에 따라 시공사 또는 현장과 연결

```typescript
// 컨트롤러의 생성 로직
@Patch('/:creator')
async createJobTitle(body: CreateJobTitleDto, param: JobTitleCreator) {
  const result = await executeQueryWithTransaction(
    this.dataSource,
    async (queryRunner) => {
      const jobTitle = await this.jobTitlesService.createJobTitle(body, queryRunner);
      
      if (param.creator === JOB_TITLE_CREATOR.CONTRACTOR) {
        // 시공사 직책 연결
        await this.contractorJobTitlesService.createContractorJobTitle(...);
      } else if (param.creator === JOB_TITLE_CREATOR.TONG_PLACE) {
        // 현장 직책 연결
        await this.tongPlaceJobTitlesService.createTongPlaceJobTitle(...);
      }
      
      return jobTitle;
    }
  );
}
```

### 2. Default Job Title Template Management
- **목적**: 신규 시공사/현장 생성 시 기본 직책 자동 할당
- **관리**: 데이터베이스에서 `default: true` 플래그로 관리
- **활용**: 시공사/현장 생성 시 자동으로 기본 직책들 복사

### 3. Validation Rules
```typescript
// 조회 시 검증 로직
async findJobTitle(params: FindJobTitleDto) {
  if (!params.jobTitleUUID) {
    if (!JOB_TITLE_CATEGORY[params.category]) {
      throw new BadRequestException('category is needed.');
    }
    if (!params.occupation && !params.position) {
      throw new BadRequestException('category need occupation or position.');
    }
  }
}
```

## Integration Points

### 1. With Contractor System
- **ContractorJobTitle**: 시공사별 직책 관리
- **기본 직책 할당**: 신규 시공사 생성 시 기본 템플릿 자동 복사

### 2. With TongPlace System  
- **TongPlaceJobTitle**: 현장별 직책 관리
- **기본 직책 할당**: 신규 현장 생성 시 기본 템플릿 자동 복사

### 3. With Permission System
- **권한 연결**: 직책을 통한 역할 기반 접근 제어
- **계층 구조**: 직책별 권한 강도 설정

## Technical Specifications

### API Endpoints
- `PATCH /job-titles/:creator` - 직책 생성
- `GET /job-titles` - 기본 템플릿 조회

### Authentication & Authorization
- **Guards**: HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard
- **Bearer Token**: JWT 기반 인증 필요

### Database Schema
```sql
CREATE TABLE job_title (
  id int PRIMARY KEY AUTO_INCREMENT,
  uuid varchar(36) UNIQUE NOT NULL,
  position varchar(255) NULL,
  occupation varchar(255) NULL,
  category int NOT NULL,
  default boolean NOT NULL DEFAULT false,
  version int NULL,
  created_at timestamp NOT NULL,
  updated_at timestamp NOT NULL,
  deleted_at timestamp NULL
);
```

### Migration Support
- **파일**: `1706087001711-job-title.migration.ts`
- **기능**: 테이블 구조 및 기본 데이터 설정

## Excel Template Integration

### Template File
- **경로**: `./templates/job-title-template-v1.xlsx`
- **용도**: 직책 일괄 등록용 Excel 템플릿
- **버전 관리**: version 필드로 템플릿 버전 추적

### Parsing Logic
- **테스트**: `job-title-parsing-from-xlsx.spec.ts`
- **기능**: Excel 파일에서 직책 데이터 파싱 및 검증

## Reconstruction Guidelines

### 1. Module Dependencies Setup
```typescript
@Module({
  controllers: [JobTitlesController],
  providers: [
    ...jobTitlesProviders,
    JobTitlesService,
    ...jobTitleDefaultTemplatesProvider,
  ],
  imports: [RemoLoggerModule.register(new Logger(JobTitleModule.name))],
})
export class JobTitleModule {}
```

### 2. Provider Configuration
```typescript
// group-providers/job-titles.providers.ts 참조
export const jobTitlesProviders = [
  {
    provide: JOB_TITLES_REPOSITORY,
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(JobTitle),
    inject: [DATA_SOURCE],
  },
  // 기타 프로바이더들...
];
```

### 3. Service Integration
```typescript
// 다른 서비스에서 사용 시
export class ContractorsService {
  async createContractor(params) {
    const contractor = await this.createContractorEntity(params);
    
    // 기본 직책 할당
    await this.jobTitlesService.createContractorDefaultJobTitles(
      contractor, queryRunner
    );
  }
}
```

### 4. Error Handling Pattern
```typescript
// 트랜잭션과 에러 처리
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    // 비즈니스 로직
  },
  getSerializedErrorHandler(this.logger)
);
```

## Domain Context

**Domain**: 조직 관리 (Organization Management)  
**Subdomain**: 직책/직종 관리 (Job Title & Occupation Management)  
**Bounded Context**: 건설 현장 조직 구조

### Key Business Terms
- **직책 (Position)**: 조직 내 역할 (팀장, 과장, 주임 등)
- **직종 (Occupation)**: 전문 기술 분야 (철근공, 용접공, 목수 등)
- **카테고리**: 직책/직종의 대분류 (건축/토목/플랜트)
- **기본 템플릿**: 신규 조직 생성 시 자동 할당되는 직책 세트

### Integration with Core Domains
- **사용자 관리**: 권한 시스템과 연동
- **현장 관리**: 현장별 직책 구조 설정
- **출석 관리**: 직책별 출입 권한 제어
- **문서 관리**: 직책별 문서 접근 권한

---

*이 문서는 현장통 시스템의 직책 관리 모듈에 대한 포괄적인 분석을 제공합니다. P2 우선순위의 지원 기능으로서 핵심 비즈니스 로직을 뒷받침하는 중요한 역할을 합니다.*