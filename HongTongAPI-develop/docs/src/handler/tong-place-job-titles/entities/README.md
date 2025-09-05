# TongPlace Job Titles Entity

## 개요

현장에서 사용 가능한 직책을 관리하는 핵심 엔티티입니다. TongPlace와 JobTitle 간의 다대다 관계를 중간 테이블로 구현하여, 현장별로 필요한 직책만 선별적으로 활성화할 수 있습니다.

## 파일 구조

```
entities/
└── tong-place-job-title.entity.ts  # 현장 직책 관계 엔티티
```

## 엔티티 정의

### TongPlaceJobTitle Entity

**파일**: `tong-place-job-title.entity.ts`

```typescript
@Entity()
export class TongPlaceJobTitle extends RemoBaseParanoidEntity {
  // 직책 관계
  @ManyToOne(() => JobTitle)
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'jobTitleUUID',
  })
  jobTitle: Promise<JobTitle>;

  // 현장 관계
  @ManyToOne(() => TongPlace, (tongPlace) => tongPlace.tongPlaceJobTitleList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlaceUUID',
  })
  tongPlace: Promise<TongPlace>;
}
```

## 상속 구조

### RemoBaseParanoidEntity
```typescript
abstract class RemoBaseParanoidEntity {
  id: number;              // Primary Key
  uuid: string;            // 외부 식별자 (UUID v4)
  createdAt: Date;         // 생성 시간
  updatedAt: Date;         // 수정 시간
  deletedAt: Date | null;  // 소프트 삭제 시간
}
```

**특징**:
- **Soft Delete**: 물리적 삭제 대신 `deletedAt` 필드로 논리적 삭제
- **UUID 기반**: 외부 노출용 식별자는 UUID 사용
- **Timestamp 추적**: 생성/수정 시간 자동 관리

## 관계 설계

### 1. JobTitle 관계

```typescript
@ManyToOne(() => JobTitle)
@JoinColumn({
  referencedColumnName: 'uuid',
  name: 'jobTitleUUID',
})
jobTitle: Promise<JobTitle>;
```

**관계 타입**: Many-to-One (다대일)
- 여러 현장 직책이 하나의 직책을 참조
- 직책 삭제 시 현장 직책도 함께 처리 필요

**Join 전략**:
- **참조 컬럼**: `uuid` (JobTitle의 UUID)
- **외래키**: `jobTitleUUID` (TongPlaceJobTitle 테이블의 컬럼)
- **지연 로딩**: `Promise<JobTitle>` 타입으로 필요시 로딩

### 2. TongPlace 관계

```typescript
@ManyToOne(() => TongPlace, (tongPlace) => tongPlace.tongPlaceJobTitleList, {
  onDelete: 'CASCADE',
})
@JoinColumn({
  referencedColumnName: 'uuid',
  name: 'tongPlaceUUID',
})
tongPlace: Promise<TongPlace>;
```

**관계 타입**: Many-to-One (다대일) with 양방향 관계
- 여러 현장 직책이 하나의 현장을 참조
- TongPlace 측에서 `tongPlaceJobTitleList`로 역참조

**삭제 정책**: `CASCADE`
- 현장 삭제 시 관련된 모든 현장 직책도 자동 삭제
- 데이터 일관성 보장

**Join 전략**:
- **참조 컬럼**: `uuid` (TongPlace의 UUID)
- **외래키**: `tongPlaceUUID` (TongPlaceJobTitle 테이블의 컬럼)
- **지연 로딩**: `Promise<TongPlace>` 타입으로 필요시 로딩

## 데이터베이스 스키마

### 테이블 구조
```sql
CREATE TABLE tong_place_job_titles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  job_title_uuid VARCHAR(36) NOT NULL,
  tong_place_uuid VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  
  FOREIGN KEY (job_title_uuid) REFERENCES job_titles(uuid),
  FOREIGN KEY (tong_place_uuid) REFERENCES tong_places(uuid) ON DELETE CASCADE,
  
  UNIQUE KEY unique_active_assignment (job_title_uuid, tong_place_uuid, deleted_at)
);
```

### 인덱스 전략
```sql
-- 기본 인덱스
CREATE INDEX idx_tong_place_job_title_tong_place ON tong_place_job_titles(tong_place_uuid, deleted_at);
CREATE INDEX idx_tong_place_job_title_job_title ON tong_place_job_titles(job_title_uuid, deleted_at);

-- 복합 유니크 인덱스 (중복 방지)
CREATE UNIQUE INDEX idx_unique_active_assignment 
ON tong_place_job_titles(job_title_uuid, tong_place_uuid, deleted_at);
```

## 비즈니스 로직

### 도메인 의미

#### 현장 직책 관리
- **목적**: 현장별로 필요한 직책만 활성화
- **이유**: 
  - 모든 직책이 모든 현장에 필요하지 않음
  - 사용자 혼란 방지 (불필요한 직책 숨김)
  - 권한 관리 단순화

#### 협력사 직책 체계
- **문제**: 협력사는 별도 직책 체계가 없음
- **해결**: 현장의 직책을 공유 사용
- **구현**: 현장 UUID로 해당 현장의 직책 목록 조회

### 데이터 흐름

```mermaid
graph LR
    A[관리자] --> B[직책 선별]
    B --> C[TongPlaceJobTitle 생성]
    C --> D[현장 직책 목록]
    D --> E[협력사/근로자]
    E --> F[직책 선택]
    F --> G[권한 신청]
```

### 비즈니스 규칙

#### 1. 중복 방지
- 동일 현장에 동일 직책은 한 번만 할당 가능
- 소프트 삭제된 레코드는 중복 체크에서 제외

#### 2. 계층적 삭제
- 현장 삭제 → 현장 직책 자동 삭제 (CASCADE)
- 직책 삭제 → 현장 직책 처리 필요 (수동 or 제약)

#### 3. 소프트 삭제
- 실제 데이터 삭제 대신 `deletedAt` 설정
- 복구 가능성 및 감사 추적 지원

## 기술 세부사항

### Promise 기반 지연 로딩

```typescript
// 잘못된 접근 - 즉시 실행되지 않음
const tongPlaceJobTitle = await repository.findOne({ where: { uuid } });
console.log(tongPlaceJobTitle.jobTitle); // Promise 객체

// 올바른 접근 - await로 실제 데이터 로딩
const jobTitle = await tongPlaceJobTitle.jobTitle;
console.log(jobTitle.name);
```

### 관계 로딩 전략

#### 1. 지연 로딩 (기본)
```typescript
const tongPlaceJobTitle = await repository.findOne({ where: { uuid } });
const jobTitle = await tongPlaceJobTitle.jobTitle; // 별도 쿼리
```

#### 2. 즉시 로딩 (join)
```typescript
const tongPlaceJobTitle = await repository.findOne({
  where: { uuid },
  relations: ['jobTitle', 'tongPlace']
});
// jobTitle, tongPlace가 이미 로딩됨
```

#### 3. 선택적 로딩 (select)
```typescript
const tongPlaceJobTitle = await repository.findOne({
  select: TongPlaceJobTitleWithJobTitleSelect,
  where: { uuid }
});
```

### TypeScript 타입 안전성

```typescript
// 컴파일 타임 타입 체크
const tongPlaceJobTitle: TongPlaceJobTitle = new TongPlaceJobTitle();
tongPlaceJobTitle.invalidField = 'value'; // 컴파일 에러

// 관계 타입 안전성
const jobTitle: Promise<JobTitle> = tongPlaceJobTitle.jobTitle;
const resolvedJobTitle: JobTitle = await jobTitle;
```

## 성능 고려사항

### 쿼리 최적화

#### N+1 문제 방지
```typescript
// ❌ N+1 문제 발생
const tongPlaceJobTitles = await repository.find();
for (const item of tongPlaceJobTitles) {
  const jobTitle = await item.jobTitle; // 각각 별도 쿼리
}

// ✅ JOIN으로 한 번에 로딩
const tongPlaceJobTitles = await repository.find({
  relations: ['jobTitle']
});
```

#### 인덱스 활용
```typescript
// 인덱스 활용하는 쿼리
const tongPlaceJobTitles = await repository.find({
  where: {
    tongPlace: { uuid: tongPlaceUUID },
    deletedAt: IsNull()
  },
  order: { createdAt: 'DESC' }
});
```

### 메모리 최적화

#### 선택적 필드 로딩
```typescript
// 필요한 필드만 SELECT
const result = await repository.find({
  select: ['uuid', 'createdAt'],
  where: { tongPlace: { uuid: tongPlaceUUID } }
});
```

## 확장 가능성

### 1. 직책 우선순위 추가
```typescript
@Entity()
export class TongPlaceJobTitle extends RemoBaseParanoidEntity {
  // 기존 필드들...
  
  @Column({ default: 0 })
  priority: number;           // 직책 표시 우선순위
  
  @Column({ default: true })
  isActive: boolean;          // 활성화 상태
}
```

### 2. 현장별 직책 설정
```typescript
@Entity()
export class TongPlaceJobTitle extends RemoBaseParanoidEntity {
  // 기존 필드들...
  
  @Column({ type: 'json', nullable: true })
  customSettings: {
    displayName?: string;     // 현장별 직책명
    description?: string;     // 현장별 설명
    permissions?: string[];   // 현장별 추가 권한
  };
}
```

### 3. 유효기간 관리
```typescript
@Entity()
export class TongPlaceJobTitle extends RemoBaseParanoidEntity {
  // 기존 필드들...
  
  @Column({ nullable: true })
  validFrom: Date;           // 유효 시작일
  
  @Column({ nullable: true })
  validTo: Date;             // 유효 종료일
}
```

## 마이그레이션 가이드

### 초기 생성
```typescript
export class CreateTongPlaceJobTitle1234567890 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'tong_place_job_titles',
        columns: [
          // 기본 컬럼들...
        ],
        foreignKeys: [
          // 외래키 제약조건들...
        ],
        indices: [
          // 인덱스들...
        ]
      }),
      true
    );
  }
}
```

### 스키마 변경
```typescript
export class AddPriorityToTongPlaceJobTitle1234567891 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'tong_place_job_titles',
      new TableColumn({
        name: 'priority',
        type: 'int',
        default: 0
      })
    );
  }
}
```

## 테스트 전략

### 단위 테스트
```typescript
describe('TongPlaceJobTitle Entity', () => {
  it('should create entity with required relationships', () => {
    const entity = new TongPlaceJobTitle();
    expect(entity).toBeInstanceOf(RemoBaseParanoidEntity);
    expect(entity.jobTitle).toBeInstanceOf(Promise);
    expect(entity.tongPlace).toBeInstanceOf(Promise);
  });
});
```

### 통합 테스트
```typescript
describe('TongPlaceJobTitle Repository', () => {
  it('should enforce unique constraint', async () => {
    // 동일한 현장-직책 조합 중복 생성 시도
    await expect(
      repository.save(duplicateEntity)
    ).rejects.toThrow('UNIQUE constraint failed');
  });

  it('should cascade delete with tong place', async () => {
    // 현장 삭제 시 관련 직책도 삭제되는지 확인
  });
});
```

## 재구성 가이드라인

### 1. 엔티티 생성 절차
```typescript
// 1. 기본 엔티티 클래스 생성
@Entity()
export class TongPlaceJobTitle extends RemoBaseParanoidEntity {
  // 2. 관계 정의
  @ManyToOne(() => RelatedEntity)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'foreignKeyUUID' })
  relation: Promise<RelatedEntity>;
}
```

### 2. 관계 설정 패턴
- **참조 방식**: UUID 기반 외래키
- **지연 로딩**: `Promise<Entity>` 타입 사용
- **삭제 정책**: 비즈니스 로직에 따라 CASCADE/RESTRICT 설정

### 3. 명명 규칙
- Entity: `{Domain}{SecondDomain}Entity`
- 외래키: `{referencedEntity}UUID`
- 관계 필드: `{referencedEntity}` (camelCase)

이 엔티티는 현장통 시스템에서 현장별 직책 관리의 핵심 역할을 하며, 협력사의 특수한 요구사항과 성능 최적화를 모두 고려한 설계입니다.