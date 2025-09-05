# Atomic Quota Module Documentation

## Component Overview

**Path**: `./src/handler/atomic-quota`  
**Type**: Supporting Module (P2 Priority)  
**Purpose**: 원자적 할당량 관리 시스템

시스템 리소스의 세분화된 할당량을 정의하고 관리하는 모듈입니다. 구독 플랜별로 사용자 등록, 스토리지, SMS, Excel/PDF 등의 다양한 리소스 제한을 원자적 단위로 설정할 수 있습니다.

## Technical Architecture

### Module Structure
```
atomic-quota/
├── atomic-quota.module.ts           # NestJS 모듈 정의
├── atomic-quota.controller.ts       # REST API 엔드포인트
├── atomic-quota.service.ts          # 비즈니스 로직
├── atomic-quota.provider.ts         # 의존성 프로바이더
├── dto/
│   ├── create-atomic-quota.dto.ts   # 생성 DTO
│   └── delete-atomic-quota.dto.ts   # 삭제 DTO
├── entities/
│   └── atomic-quota.entity.ts       # TypeORM 엔티티
└── enums/
    ├── resource-quota.enum.ts       # 리소스 타입 열거형
    └── resource-storage-unit-of-value.enum.ts # 단위 열거형
```

### Entity Design
```typescript
@Entity()
export class AtomicQuota extends RemoBaseParanoidVersioningEntity {
  quotaType: TAtomicQuotaType;              // 할당량 타입
  type: TResourceQuota;                     // 리소스 종류
  value: number;                            // 제한값
  unitOfValue: TResourceStorageUnitOfValue; // 단위
  
  // 구독 플랜과의 연결
  @ManyToOne(() => SubscribePlanAtomicQuota)
  subscribePlanAtomicQuota: SubscribePlanAtomicQuota;
}
```

## Dependencies

### Internal Dependencies
- **RemoLoggerModule**: 로깅 시스템
- **SubscribePlanAtomicQuota**: 구독 플랜 할당량 연결
- **Base Entity**: RemoBaseParanoidVersioningEntity (soft delete + versioning)

### External Dependencies
- **TypeORM**: MySQL 데이터베이스 ORM
- **NestJS**: 프레임워크 코어
- **class-transformer**: 객체 변환
- **swagger**: API 문서화

## Core Implementation Details

### 1. Resource Quota Types (리소스 할당량 타입)
```typescript
export enum ResourceQuotaEnum {
  // 사용자 관련 할당량
  UserRegisterLengthQuota = 'UserRegisterLengthQuota',     // 사용자 등록 수량 제한
  
  // SMS 관련 할당량
  SendNationalSMSQuota = 'SendNationalSMSQuota',           // 국내 SMS 발송 제한
  SendGlobalSMSQuota = 'SendGlobalSMSQuota',               // 해외 SMS 발송 제한
  
  // 스토리지 관련 할당량
  StorageSizeQuota = 'StorageSizeQuota',                   // 스토리지 용량 제한
  StorageLengthQuota = 'StorageLengthQuota',               // 스토리지 파일 수 제한
  StorageDownloadQuota = 'StorageDownloadQuota',           // 스토리지 다운로드 제한
  
  // Excel/PDF 관련 할당량
  ExcelPdfSizeQuota = 'ExcelPdfSizeQuota',                 // Excel/PDF 용량 제한
  ExcelPdfLengthQuota = 'ExcelPdfLengthQuota',             // Excel/PDF 파일 수 제한
  ExcelPdfDownloadQuota = 'ExcelPdfDownloadQuota',         // Excel/PDF 다운로드 제한
  ExcelPdfCallCountQuota = 'ExcelPdfCallCountQuota',       // Excel/PDF API 호출 제한
}
```

### 2. Unit of Value (단위 체계)
```typescript
export enum ResourceStorageUnitOfValueEnum {
  // 용량 단위
  TB = 'TB',      // 테라바이트
  GB = 'GB',      // 기가바이트
  MB = 'MB',      // 메가바이트
  KB = 'KB',      // 킬로바이트
  B = 'B',        // 바이트
  
  // 수량 단위
  COUNT = 'COUNT',    // 호출 횟수
  LENGTH = 'LENGTH',  // 데이터 개수
}
```

### 3. Service Layer Operations
```typescript
@Injectable()
export class AtomicQuotaService {
  // 할당량 생성
  createOne(params: CreateAtomicQuotaDto, queryRunner?: QueryRunner) {
    const plainParams = instanceToPlain(params);
    
    if (queryRunner) {
      const atomicQuota = queryRunner.manager.create(AtomicQuota, plainParams);
      return atomicQuota.save();
    }
    
    const atomicQuota = this.atomicQuotaRepository.create(plainParams);
    return atomicQuota.save();
  }
  
  // 할당량 삭제 (소프트 삭제)
  async removeOne(params: DeleteAtomicQuotaDto, queryRunner?: QueryRunner) {
    if (queryRunner) {
      const atomicQuota = await queryRunner.manager.findOne(AtomicQuota, {
        where: { uuid: params.uuid },
      });
      if (!atomicQuota) return null;
      
      await queryRunner.manager.softRemove(atomicQuota);
      return atomicQuota;
    }
    
    const atomicQuota = await this.atomicQuotaRepository.findOne({
      where: { uuid: params.uuid },
    });
    if (!atomicQuota) return null;
    
    await atomicQuota.softRemove();
    return atomicQuota;
  }
}
```

## Business Logic and Rules

### 1. Quota Definition Strategy
- **원자적 설계**: 각 할당량은 독립적으로 관리되는 최소 단위
- **타입별 분류**: 사용자/SMS/스토리지/Excel-PDF 영역별 구분
- **유연한 단위**: 용량(TB~B), 수량(COUNT), 개수(LENGTH) 지원

### 2. Resource Categories
```typescript
// 사용자 관리 할당량
ResourceUserQuotaEnum: {
  UserRegisterLengthQuota,    // 등록 가능한 사용자 수
  SendNationalSMSQuota,       // 국내 SMS 발송량
  SendGlobalSMSQuota,         // 해외 SMS 발송량
}

// 스토리지 할당량
ResourceStorageQuotaEnum: {
  StorageSizeQuota,           // 전체 스토리지 용량
  StorageLengthQuota,         // 파일 개수 제한
  StorageDownloadQuota,       // 다운로드 횟수 제한
}

// Excel/PDF 처리 할당량
ResourceExcelQuotaEnum: {
  ExcelPdfSizeQuota,          // Excel/PDF 파일 크기 제한
  ExcelPdfLengthQuota,        // Excel/PDF 파일 개수 제한
  ExcelPdfDownloadQuota,      // Excel/PDF 다운로드 제한
  ExcelPdfCallCountQuota,     // Excel/PDF API 호출 제한
}
```

### 3. Value and Unit Relationship
```typescript
// 용량 기반 할당량 예시
{
  type: 'StorageSizeQuota',
  value: 10,
  unitOfValue: 'GB'  // 10GB 스토리지 제한
}

// 수량 기반 할당량 예시
{
  type: 'UserRegisterLengthQuota',
  value: 100,
  unitOfValue: 'LENGTH'  // 100명 사용자 등록 제한
}

// 호출 기반 할당량 예시
{
  type: 'ExcelPdfCallCountQuota',
  value: 1000,
  unitOfValue: 'COUNT'  // 1000회 API 호출 제한
}
```

## Integration Points

### 1. With Subscription System
- **SubscribePlanAtomicQuota**: 구독 플랜별 할당량 구성
- **구독 레벨별 차등**: 플랜에 따른 할당량 차이 설정
- **동적 할당**: 구독 변경 시 할당량 자동 조정

### 2. With Organization System
- **OrganizationQuota**: 조직 단위 할당량 적용
- **계층적 할당**: 조직 > 팀 > 사용자 단위 할당량 상속

### 3. With Service System
- **ServiceQuota**: 서비스별 할당량 적용
- **리소스 모니터링**: 실시간 사용량 추적
- **알림 시스템**: 할당량 임계치 도달 시 알림

## Technical Specifications

### Database Schema
```sql
CREATE TABLE atomic_quota (
  id int PRIMARY KEY AUTO_INCREMENT,
  uuid varchar(36) UNIQUE NOT NULL,
  version int NOT NULL DEFAULT 1,
  quotaType varchar(255) NOT NULL,
  type varchar(255) NOT NULL,
  value int NOT NULL DEFAULT 0,
  unitOfValue varchar(255) NOT NULL,
  subscribePlanQuotaUUID varchar(36) NULL,
  created_at timestamp NOT NULL,
  updated_at timestamp NOT NULL,
  deleted_at timestamp NULL,
  
  FOREIGN KEY (subscribePlanQuotaUUID) REFERENCES subscribe_plan_atomic_quota(uuid),
  INDEX idx_quota_type_resource (quotaType, type),
  INDEX idx_subscribe_plan (subscribePlanQuotaUUID)
);
```

### DTO Design Pattern
```typescript
// PickType을 활용한 간결한 DTO 설계
export class CreateAtomicQuotaDto extends PickType(AtomicQuota, [
  'quotaType',
  'type', 
  'value',
  'unitOfValue',
]) {}

// 삭제용 DTO
export class DeleteAtomicQuotaDto {
  uuid: string;
}
```

### Versioning Support
- **RemoBaseParanoidVersioningEntity**: 소프트 삭제 + 버전 관리
- **Version Control**: 할당량 변경 이력 추적
- **Rollback Support**: 이전 버전으로 복원 가능

## Reconstruction Guidelines

### 1. Module Dependencies Setup
```typescript
@Module({
  controllers: [AtomicQuotaController],
  providers: [
    ...atomicQuotasProviders,
    AtomicQuotaService,
  ],
  imports: [RemoLoggerModule.register(new Logger(AtomicQuotaModule.name))],
})
export class AtomicQuotaModule {}
```

### 2. Provider Configuration
```typescript
// group-providers/atomic-quotas.providers.ts
export const atomicQuotasProviders = [
  {
    provide: ATOMIC_QUOTA_REPOSITORY,
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(AtomicQuota),
    inject: [DATA_SOURCE],
  },
];
```

### 3. Transaction Support Pattern
```typescript
// 트랜잭션 지원 서비스 메서드
async createQuotaWithTransaction(params: CreateAtomicQuotaDto) {
  return await executeQueryWithTransaction(
    this.dataSource,
    async (queryRunner) => {
      return await this.atomicQuotaService.createOne(params, queryRunner);
    },
    getSerializedErrorHandler(this.logger)
  );
}
```

### 4. Quota Validation Implementation
```typescript
// 할당량 검증 로직
async validateQuotaLimits(organizationId: string, resourceType: TResourceQuota) {
  const quotas = await this.findActiveQuotas(organizationId, resourceType);
  const currentUsage = await this.getCurrentUsage(organizationId, resourceType);
  
  return quotas.every(quota => {
    const limitInBytes = this.convertToBytes(quota.value, quota.unitOfValue);
    const usageInBytes = this.convertToBytes(currentUsage.value, currentUsage.unit);
    return usageInBytes <= limitInBytes;
  });
}
```

## Resource Management Patterns

### 1. Quota Composition
```typescript
// 구독 플랜별 할당량 구성 예시
const basicPlanQuotas = [
  {
    quotaType: 'BASIC',
    type: 'StorageSizeQuota',
    value: 1,
    unitOfValue: 'GB'
  },
  {
    quotaType: 'BASIC', 
    type: 'UserRegisterLengthQuota',
    value: 10,
    unitOfValue: 'LENGTH'
  }
];

const premiumPlanQuotas = [
  {
    quotaType: 'PREMIUM',
    type: 'StorageSizeQuota', 
    value: 10,
    unitOfValue: 'GB'
  },
  {
    quotaType: 'PREMIUM',
    type: 'UserRegisterLengthQuota',
    value: 100,
    unitOfValue: 'LENGTH'
  }
];
```

### 2. Unit Conversion Utilities
```typescript
// 단위 변환 유틸리티
export class QuotaUnitConverter {
  static toBytes(value: number, unit: TResourceStorageUnitOfValue): number {
    const multipliers = {
      'B': 1,
      'KB': 1024,
      'MB': 1024 * 1024,
      'GB': 1024 * 1024 * 1024,
      'TB': 1024 * 1024 * 1024 * 1024,
    };
    return value * (multipliers[unit] || 1);
  }
  
  static fromBytes(bytes: number, targetUnit: TResourceStorageUnitOfValue): number {
    return bytes / this.toBytes(1, targetUnit);
  }
}
```

## Domain Context

**Domain**: 리소스 관리 (Resource Management)  
**Subdomain**: 할당량 정의 (Quota Definition)  
**Bounded Context**: 구독 및 사용량 제한 관리

### Key Business Terms
- **원자적 할당량 (Atomic Quota)**: 개별적으로 관리되는 최소 리소스 제한 단위
- **리소스 타입 (Resource Type)**: 제한 대상이 되는 시스템 자원 종류
- **할당량 타입 (Quota Type)**: 구독 플랜이나 조직별 할당량 분류
- **단위 (Unit of Value)**: 할당량 측정 단위 (용량/개수/횟수)

### Integration with Core Domains
- **구독 관리**: 플랜별 할당량 구성
- **조직 관리**: 조직별 리소스 제한
- **사용량 모니터링**: 실시간 리소스 사용량 추적
- **알림 시스템**: 할당량 초과 시 경고

---

*이 문서는 현장통 시스템의 원자적 할당량 관리 모듈에 대한 포괄적인 분석을 제공합니다. P2 우선순위의 지원 기능으로서 시스템 리소스의 세밀한 제어를 담당하는 핵심 모듈입니다.*