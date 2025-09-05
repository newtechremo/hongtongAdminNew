# Tong Place Job Titles Module Documentation

## Component Overview

**Path**: `./src/handler/tong-place-job-titles`  
**Type**: Supporting Module (P2 Priority)  
**Purpose**: 현장별 직책 관리 시스템

현장(TongPlace)과 직책(JobTitle) 간의 연결 관계를 관리하는 모듈로, 각 현장별로 사용할 수 있는 직책을 설정하고 조회할 수 있는 기능을 제공합니다. 현장별로 특화된 직책 구조를 지원하며, 키워드 검색 기능을 포함합니다.

## Technical Architecture

### Module Structure
```
tong-place-job-titles/
├── tong-place-job-titles.module.ts             # NestJS 모듈 정의
├── tong-place-job-titles.controller.ts         # REST API 엔드포인트
├── tong-place-job-titles.service.ts            # 비즈니스 로직
├── tong-place-job-titles.provider.ts           # 의존성 프로바이더
├── constants/
│   ├── tong-place-job-title.default-select.ts  # 기본 조회 필드
│   └── tong-place-job-title.relation-select.ts # 관계 조회 필드
├── dto/
│   ├── create-tong-place-job-title.dto.ts      # 생성 DTO
│   ├── find-tong-place-job-title.dto.ts        # 조회 DTO
│   ├── getTongPlaceJobTitleByKeywordQuery.dto.ts # 키워드 검색 DTO
│   └── update-tong-place-job-title.dto.ts      # 수정 DTO
├── entities/
│   └── tong-place-job-title.entity.ts          # TypeORM 연결 엔티티
└── utils/
    └── searchTongPlaceJobTitleByKeywordConditionBuilder.ts # 검색 조건 빌더
```

### Entity Design
```typescript
@Entity()
export class TongPlaceJobTitle extends RemoBaseParanoidEntity {
  // 현장-직책 연결 엔티티 (조인 테이블)
  
  @ManyToOne(() => JobTitle)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'jobTitleUUID' })
  jobTitle: Promise<JobTitle>;
  
  @ManyToOne(() => TongPlace, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  tongPlace: Promise<TongPlace>;
}
```

## Dependencies

### Internal Dependencies
- **RemoLoggerModule**: 로깅 시스템
- **JobTitle Entity**: 직책 정보 참조
- **TongPlace Entity**: 현장 정보 참조
- **Base Entity**: RemoBaseParanoidEntity (soft delete 지원)

### External Dependencies
- **TypeORM**: MySQL 데이터베이스 ORM
- **NestJS**: 프레임워크 코어
- **class-validator**: DTO 검증
- **swagger**: API 문서화

## Core Implementation Details

### 1. Relationship Management (관계 관리)
```typescript
// Many-to-Many 관계를 조인 테이블로 구현
@Entity()
export class TongPlaceJobTitle {
  // 현장별 직책 할당
  jobTitle: Promise<JobTitle>;   // 직책 참조
  tongPlace: Promise<TongPlace>; // 현장 참조
}
```

### 2. Service Layer Architecture
```typescript
@Injectable()
export class TongPlaceJobTitlesService {
  // 기본 CRUD 연산
  find(options, queryRunner?)      // 다중 조회
  findOne(options, queryRunner?)   // 단일 조회  
  findAndCount(options, queryRunner?) // 페이징 조회
  
  // 비즈니스 로직
  createTongPlaceJobTitle()        // 현장-직책 연결 생성
  getTongPlaceJobTitle()           // 키워드 검색 포함 조회
  findJobTitle()                   // 직책 검증
  findTongPlace()                  // 현장 검증
}
```

### 3. Search System (검색 시스템)
```typescript
// 키워드 기반 검색 조건 빌더
export class SearchTongPlaceJobTitleByKeywordConditionBuilder {
  setTongPlaceCondition(tongPlaceUUID: string)    // 현장 조건
  setKeywordFilterCondition(keyword: string)      // 키워드 조건
  build()                                         // 최종 조건 반환
}

// 검색 대상 필드
const keywordConditions = [
  { jobTitle: { position: Like(`%${keyword}%`) } },    // 직책명 검색
  { jobTitle: { occupation: Like(`%${keyword}%`) } },  // 직종명 검색
];
```

## Business Logic and Rules

### 1. Job Title Assignment Process
1. **검증**: JobTitle과 TongPlace 존재 확인
2. **생성**: TongPlaceJobTitle 연결 엔티티 생성
3. **연결**: Promise-based lazy loading으로 관계 설정

```typescript
async createTongPlaceJobTitle(params: CreateTongPlaceJobTitleDto, queryRunner?) {
  // 병렬 검증
  const [jobTitle, tongPlace] = await Promise.all([
    this.findJobTitle(params.jobTitleUUID, queryRunner),
    this.findTongPlace(params.tongPlaceUUID, queryRunner),
  ]);
  
  // 연결 엔티티 생성
  const tongPlaceJobTitle = queryRunner.manager.create(TongPlaceJobTitle);
  tongPlaceJobTitle.jobTitle = Promise.resolve(jobTitle);
  tongPlaceJobTitle.tongPlace = Promise.resolve(tongPlace);
  
  await queryRunner.manager.save(TongPlaceJobTitle, tongPlaceJobTitle);
  return tongPlaceJobTitle;
}
```

### 2. Search and Pagination Logic
```typescript
async getTongPlaceJobTitle(query: GetTongPlaceJobTitleQueryDto) {
  const pageItemCount = query.count || DEFAULT_PAGE_ITEM_COUNT;
  
  // 동적 검색 조건 생성
  const whereBuilder = new SearchTongPlaceJobTitleByKeywordConditionBuilder();
  whereBuilder.setTongPlaceCondition(query.tongPlaceUUID);
  if (query.keyword) {
    whereBuilder.setKeywordFilterCondition(query.keyword);
  }
  
  // 정렬 및 관계 조회
  const [jobTitle, count] = await this.findAndCount({
    select: TongPlaceJobTitleWithJobTitleSelect,
    where: whereBuilder.build(),
    skip: GetPageNo(query.page) * pageItemCount,
    take: pageItemCount,
    order: { jobTitle: { category: 'ASC' } },  // 카테고리별 정렬
    relations: { jobTitle: true },
  });
  
  // JobTitle 객체 추출
  const tongPlaceJobTitle = await Promise.all(
    jobTitle.map(async (item) => await item.jobTitle)
  );
  
  return { jobTitle: tongPlaceJobTitle, count };
}
```

### 3. Data Integrity Rules
- **Cascade Delete**: 현장 삭제 시 관련 직책 연결도 자동 삭제
- **UUID Validation**: 모든 연결에서 UUID v4 형식 검증
- **Existence Validation**: 생성 전 JobTitle과 TongPlace 존재 확인

## Integration Points

### 1. With Job Titles System
- **JobTitle Entity**: 직책 정보 참조
- **Category Ordering**: 직종 카테고리별 정렬 지원
- **Search Integration**: 직책명/직종명 키워드 검색

### 2. With Tong Places System
- **TongPlace Entity**: 현장 정보 참조
- **Cascade Relationship**: 현장 삭제 시 관련 직책 자동 정리
- **Site-specific Configuration**: 현장별 직책 구성 관리

### 3. With Permission System
- **Role Assignment**: 현장별 직책을 통한 권한 부여
- **Access Control**: 직책 기반 현장 접근 제어

## Technical Specifications

### Database Schema
```sql
CREATE TABLE tong_place_job_title (
  id int PRIMARY KEY AUTO_INCREMENT,
  uuid varchar(36) UNIQUE NOT NULL,
  jobTitleUUID varchar(36) NOT NULL,
  tongPlaceUUID varchar(36) NOT NULL,
  created_at timestamp NOT NULL,
  updated_at timestamp NOT NULL,
  deleted_at timestamp NULL,
  
  FOREIGN KEY (jobTitleUUID) REFERENCES job_title(uuid),
  FOREIGN KEY (tongPlaceUUID) REFERENCES tong_place(uuid) ON DELETE CASCADE,
  UNIQUE KEY unique_tong_place_job_title (jobTitleUUID, tongPlaceUUID, deleted_at)
);
```

### Query Patterns
```typescript
// 관계 조회 최적화
const TongPlaceJobTitleWithJobTitleSelect = {
  uuid: true,
  jobTitle: {
    uuid: true,
    position: true,
    occupation: true,
    category: true,
  },
};

// 키워드 검색 최적화
const keywordConditions = [
  { jobTitle: { position: Like(`%${keyword}%`) } },
  { jobTitle: { occupation: Like(`%${keyword}%`) } },
];
```

### Search Condition Builder Pattern
```typescript
// 빌더 패턴으로 복잡한 검색 조건 구성
export class SearchTongPlaceJobTitleByKeywordConditionBuilder {
  private where = {};
  
  setTongPlaceCondition(tongPlaceUUID: string) {
    this.where['tongPlace'] = { uuid: tongPlaceUUID };
    return this;
  }
  
  setKeywordFilterCondition(keyword: string) {
    // OR 조건으로 여러 필드 검색
    const keywordConditions = [
      { jobTitle: { position: Like(`%${keyword}%`) } },
      { jobTitle: { occupation: Like(`%${keyword}%`) } },
    ];
    
    // 기존 조건과 결합
    this.where = keywordConditions.map(condition => ({
      ...this.where,
      ...condition,
    }));
    
    return this;
  }
  
  build() {
    return this.where;
  }
}
```

## Reconstruction Guidelines

### 1. Module Dependencies Setup
```typescript
@Module({
  controllers: [TongPlaceJobTitlesController],
  providers: [
    ...tongPlaceJobTitlesProviders,
    TongPlaceJobTitlesService,
  ],
  imports: [RemoLoggerModule.register(new Logger(TongPlaceJobTitlesModule.name))],
})
export class TongPlaceJobTitlesModule {}
```

### 2. Provider Configuration
```typescript
// group-providers/tong-place-job-titles.providers.ts
export const tongPlaceJobTitlesProviders = [
  {
    provide: TONG_PLACE_JOB_TITLES_REPOSITORY,
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(TongPlaceJobTitle),
    inject: [DATA_SOURCE],
  },
  // 관련 엔티티 프로바이더들...
];
```

### 3. Service Integration Pattern
```typescript
// 트랜잭션 지원 패턴
async createTongPlaceJobTitle(params, queryRunner?) {
  if (queryRunner) {
    // 트랜잭션 내에서 실행
    return await queryRunner.manager.save(TongPlaceJobTitle, entity);
  } else {
    // 일반 실행
    return await this.tongPlaceJobTitlesRepository.save(entity);
  }
}
```

### 4. Search Implementation
```typescript
// 검색 기능 구현 예시
async searchJobTitles(tongPlaceUUID: string, keyword?: string) {
  const whereBuilder = new SearchTongPlaceJobTitleByKeywordConditionBuilder();
  whereBuilder.setTongPlaceCondition(tongPlaceUUID);
  
  if (keyword) {
    whereBuilder.setKeywordFilterCondition(keyword);
  }
  
  return await this.find({
    where: whereBuilder.build(),
    relations: { jobTitle: true },
    order: { jobTitle: { category: 'ASC' } },
  });
}
```

## Performance Optimizations

### 1. Query Optimization
- **Select 필드 최소화**: 필요한 필드만 조회
- **관계 로딩 최적화**: 명시적 relations 설정
- **인덱스 활용**: UUID 기반 조회 최적화

### 2. Lazy Loading Strategy
```typescript
// Promise-based lazy loading
jobTitle: Promise<JobTitle>;
tongPlace: Promise<TongPlace>;

// 사용 시점에 로딩
const jobTitleData = await tongPlaceJobTitle.jobTitle;
```

### 3. Pagination Support
```typescript
// 효율적인 페이징
const [results, count] = await this.findAndCount({
  skip: GetPageNo(query.page) * pageItemCount,
  take: pageItemCount,
});
```

## Domain Context

**Domain**: 현장 관리 (Site Management)  
**Subdomain**: 현장별 직책 할당 (Site-specific Job Title Assignment)  
**Bounded Context**: 현장 조직 구조 관리

### Key Business Terms
- **현장 직책 (TongPlace Job Title)**: 특정 현장에서 사용할 수 있는 직책
- **직책 할당 (Job Title Assignment)**: 현장에 직책 연결
- **현장별 직무체계**: 현장 특성에 맞는 직책 구조
- **직책 검색**: 키워드 기반 직책 찾기

### Integration with Core Domains
- **현장 관리**: 현장별 조직 구조 설정
- **직책 관리**: 전사 직책을 현장별로 할당
- **권한 관리**: 현장 내 직책 기반 권한 제어
- **출석 관리**: 직책별 출입 권한 및 통계

---

*이 문서는 현장통 시스템의 현장별 직책 관리 모듈에 대한 포괄적인 분석을 제공합니다. P2 우선순위의 지원 기능으로서 현장별 조직 구조 관리를 담당하는 중요한 모듈입니다.*