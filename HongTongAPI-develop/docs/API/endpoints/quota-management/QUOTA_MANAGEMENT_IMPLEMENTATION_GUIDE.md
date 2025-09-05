# Quota Management APIs - Implementation Guide

## 개요
이 문서는 Batch 30에서 요청된 할당량(Quota) 관리 API들의 구현 가이드를 제공합니다. 현재 이 API들은 기본 구조만 준비되어 있으며, 완전한 구현이 필요한 상태입니다.

## 미구현 API 목록

1. **POST /atomic-quota** - 원자적 할당량 리소스 생성
2. **DELETE /atomic-quota/:atomicQuotaUUID** - 원자적 할당량 삭제
3. **GET /organization-quota/:organizationUUID** - 조직 할당량 조회
4. **PATCH /organization-quota/:organizationUUID** - 조직 할당량 업데이트

## 구현 상태 분석

### AtomicQuota 모듈 (/src/handler/atomic-quota/)

#### 현재 구현 상태
- ✅ **Entity**: `AtomicQuota` 엔티티 완전 구현
- ✅ **Service**: 기본 CRUD 메서드 (`createOne`, `removeOne`) 구현
- ❌ **Controller**: 빈 컨트롤러 (엔드포인트 없음)
- ✅ **DTOs**: `CreateAtomicQuotaDto`, `DeleteAtomicQuotaDto` 구현

#### 필요한 구현 작업
```typescript
// src/handler/atomic-quota/atomic-quota.controller.ts
@Controller('atomic-quota')
export class AtomicQuotaController {
  constructor(private readonly atomicQuotaService: AtomicQuotaService) {}

  @ApiOperation({ summary: 'Create atomic quota resource' })
  @Post('/')
  async createAtomicQuota(@Body() createDto: CreateAtomicQuotaDto) {
    return await this.atomicQuotaService.createOne(createDto);
  }

  @ApiOperation({ summary: 'Delete atomic quota' })
  @Delete('/:atomicQuotaUUID')
  async deleteAtomicQuota(@Param('atomicQuotaUUID') atomicQuotaUUID: string) {
    const deleteDto = new DeleteAtomicQuotaDto();
    deleteDto.uuid = atomicQuotaUUID;
    return await this.atomicQuotaService.removeOne(deleteDto);
  }
}
```

### OrganizationQuota 모듈 (/src/handler/organization-quota/)

#### 현재 구현 상태
- ❌ **Entity**: 구현 필요
- ❌ **Service**: 빈 서비스 클래스
- ❌ **Controller**: 빈 컨트롤러
- ❌ **DTOs**: 구현 필요

#### 필요한 구현 작업
전체 모듈 구현이 필요합니다.

---

# POST /atomic-quota

## API 스펙 (구현 예정)

### 개요
원자적 할당량 리소스를 생성하는 API입니다. 조직의 세분화된 리소스 할당량을 정의하여 시스템 자원 사용량을 제어합니다.

### 비즈니스 로직
1. **원자적 할당량 정의**: 특정 리소스 타입에 대한 사용 한도 설정
2. **구독 플랜 연계**: 구독 플랜의 할당량 정책과 연동
3. **리소스 타입 관리**: 저장소, API 호출, 파일 개수 등 다양한 리소스 타입 지원
4. **단위 시스템**: TB, GB, MB, COUNT, LENGTH 등 적절한 단위 설정

### Request

#### Method & Path
- **Method**: `POST`
- **Path**: `/atomic-quota`
- **Authentication**: Bearer Token (JWT User Guard)

#### Request Body Schema
```typescript
{
  "quotaType": "STORAGE" | "API_CALL" | "FILE_COUNT" | "USER_COUNT",
  "type": "STORAGE" | "API_CALL_COUNT" | "FILE_STORAGE_COUNT" | "USER_STORAGE_COUNT",
  "value": number,                    // 할당량 값
  "unitOfValue": "TB" | "GB" | "MB" | "B" | "COUNT" | "LENGTH"
}
```

### Response Schema
```json
{
  "uuid": "string",
  "quotaType": "string",
  "type": "string", 
  "value": "number",
  "unitOfValue": "string",
  "createdAt": "string",
  "updatedAt": "string"
}
```

### Implementation
```typescript
// AtomicQuotaController
@Post('/')
@ApiOperation({
  summary: 'Create atomic quota resource',
  description: 'Define granular resource quotas for organizations'
})
@ApiBearerAuth('authorization')
@UseGuards(JWTUserGuard)
async createAtomicQuota(
  @Body() createDto: CreateAtomicQuotaDto,
  @Req() req: Request
) {
  try {
    const result = await this.atomicQuotaService.createOne(createDto);
    return {
      success: true,
      data: result,
      message: 'Atomic quota created successfully'
    };
  } catch (error) {
    throw new BadRequestException('Failed to create atomic quota');
  }
}
```

---

# DELETE /atomic-quota/:atomicQuotaUUID

## API 스펙 (구현 예정)

### 개요
지정된 원자적 할당량 리소스를 삭제하는 API입니다. 할당량 정책이 더 이상 필요하지 않을 때 사용됩니다.

### Request

#### Method & Path
- **Method**: `DELETE`
- **Path**: `/atomic-quota/{atomicQuotaUUID}`
- **Authentication**: Bearer Token (JWT User Guard)

#### Path Parameters
```typescript
{
  "atomicQuotaUUID": string  // UUID v4 형식
}
```

### Response Schema
```json
{
  "uuid": "string",
  "deletedAt": "string",
  "message": "Atomic quota deleted successfully"
}
```

### Implementation
```typescript
// AtomicQuotaController
@Delete('/:atomicQuotaUUID')
@ApiOperation({
  summary: 'Delete atomic quota',
  description: 'Remove resource quota allocations'
})
@ApiBearerAuth('authorization')
@UseGuards(JWTUserGuard)
async deleteAtomicQuota(
  @Param('atomicQuotaUUID') atomicQuotaUUID: string
) {
  try {
    const deleteDto = new DeleteAtomicQuotaDto();
    deleteDto.uuid = atomicQuotaUUID;
    
    const result = await this.atomicQuotaService.removeOne(deleteDto);
    
    if (!result) {
      throw new NotFoundException('Atomic quota not found');
    }
    
    return {
      success: true,
      data: result,
      message: 'Atomic quota deleted successfully'
    };
  } catch (error) {
    if (error instanceof NotFoundException) {
      throw error;
    }
    throw new BadRequestException('Failed to delete atomic quota');
  }
}
```

---

# GET /organization-quota/:organizationUUID

## API 스펙 (구현 필요)

### 개요
조직의 리소스 사용량과 할당량을 모니터링하는 API입니다. 현재 사용량과 한도를 비교하여 리소스 관리를 지원합니다.

### 비즈니스 로직
1. **사용량 모니터링**: 조직의 실제 리소스 사용량 조회
2. **할당량 추적**: 설정된 할당량과 비교하여 잔여량 계산
3. **경고 시스템**: 사용량이 임계치에 도달할 때 알림
4. **리포팅**: 사용량 통계 및 트렌드 분석

### Entity 구현 필요
```typescript
// src/handler/organization-quota/entities/organization-quota.entity.ts
@Entity()
export class OrganizationQuota extends RemoBaseParanoidVersioningEntity {
  @Column({ nullable: false })
  organizationUUID: string;

  @Column({ nullable: false })
  quotaType: TAtomicQuotaType;

  @Column({ nullable: false })
  allocatedValue: number;

  @Column({ nullable: false, default: 0 })
  usedValue: number;

  @Column({ nullable: false })
  unitOfValue: TResourceStorageUnitOfValue;

  @Column({ nullable: true })
  warningThreshold?: number; // 경고 임계치 (예: 80%)

  @Column({ nullable: true })
  resetPeriod?: 'MONTHLY' | 'YEARLY' | 'NONE'; // 사용량 리셋 주기
}
```

### Request

#### Method & Path
- **Method**: `GET`
- **Path**: `/organization-quota/{organizationUUID}`
- **Authentication**: Bearer Token (JWT User Guard)

#### Path Parameters
```typescript
{
  "organizationUUID": string  // UUID v4 형식
}
```

### Response Schema
```json
{
  "organizationUUID": "string",
  "quotas": [
    {
      "uuid": "string",
      "quotaType": "STORAGE",
      "allocatedValue": 1000,
      "usedValue": 750,
      "unitOfValue": "GB",
      "utilizationPercentage": 75,
      "warningThreshold": 80,
      "isOverThreshold": false,
      "remainingValue": 250
    }
  ],
  "summary": {
    "totalQuotas": 5,
    "quotasOverThreshold": 1,
    "highestUtilization": 85
  }
}
```

### Implementation
```typescript
// OrganizationQuotaController (구현 필요)
@Get('/:organizationUUID')
@ApiOperation({
  summary: 'Get organization quotas',
  description: 'Monitor organizational resource usage'
})
@ApiBearerAuth('authorization')
@UseGuards(JWTUserGuard, RoleGuard)
async getOrganizationQuota(
  @Param('organizationUUID') organizationUUID: string
) {
  try {
    const quotas = await this.organizationQuotaService.findByOrganizationUUID(organizationUUID);
    
    const quotasWithMetrics = quotas.map(quota => ({
      ...quota,
      utilizationPercentage: (quota.usedValue / quota.allocatedValue) * 100,
      isOverThreshold: quota.warningThreshold && 
        (quota.usedValue / quota.allocatedValue * 100) > quota.warningThreshold,
      remainingValue: quota.allocatedValue - quota.usedValue
    }));

    return {
      organizationUUID,
      quotas: quotasWithMetrics,
      summary: {
        totalQuotas: quotas.length,
        quotasOverThreshold: quotasWithMetrics.filter(q => q.isOverThreshold).length,
        highestUtilization: Math.max(...quotasWithMetrics.map(q => q.utilizationPercentage))
      }
    };
  } catch (error) {
    throw new BadRequestException('Failed to retrieve organization quotas');
  }
}
```

---

# PATCH /organization-quota/:organizationUUID

## API 스펙 (구현 필요)

### 개요
조직의 리소스 한도를 조정하는 API입니다. 비즈니스 요구사항 변화에 따라 할당량을 동적으로 변경할 수 있습니다.

### 비즈니스 로직
1. **할당량 조정**: 조직의 리소스 한도 증가/감소
2. **일괄 업데이트**: 여러 할당량을 동시에 업데이트
3. **변경 이력**: 할당량 변경 로그 기록
4. **검증**: 현재 사용량보다 낮은 값으로 설정 방지

### Request

#### Method & Path
- **Method**: `PATCH`
- **Path**: `/organization-quota/{organizationUUID}`
- **Authentication**: Bearer Token (JWT User Guard + Admin Guard)

#### Request Body Schema
```typescript
{
  "quotaUpdates": [
    {
      "quotaType": "STORAGE",
      "allocatedValue": number,
      "warningThreshold"?: number,
      "resetPeriod"?: "MONTHLY" | "YEARLY" | "NONE"
    }
  ],
  "reason": string  // 변경 사유
}
```

### Response Schema
```json
{
  "organizationUUID": "string",
  "updatedQuotas": [
    {
      "uuid": "string",
      "quotaType": "STORAGE",
      "previousValue": 1000,
      "newValue": 2000,
      "unitOfValue": "GB",
      "updatedAt": "string"
    }
  ],
  "changeLog": {
    "changedBy": "string",
    "changedAt": "string",
    "reason": "string"
  }
}
```

### Implementation
```typescript
// OrganizationQuotaController (구현 필요)
@Patch('/:organizationUUID')
@ApiOperation({
  summary: 'Update organization quotas',
  description: 'Adjust resource limits for organizations'
})
@ApiBearerAuth('authorization')
@UseGuards(JWTUserGuard, AdminGuard)
async updateOrganizationQuota(
  @Param('organizationUUID') organizationUUID: string,
  @Body() updateDto: UpdateOrganizationQuotaDto,
  @Req() req: Request
) {
  try {
    const userUUID = req.decodedToken.user.user.uuid;
    
    const result = await this.organizationQuotaService.updateQuotas(
      organizationUUID,
      updateDto.quotaUpdates,
      {
        changedBy: userUUID,
        reason: updateDto.reason
      }
    );

    return {
      organizationUUID,
      updatedQuotas: result.updatedQuotas,
      changeLog: result.changeLog,
      message: 'Organization quotas updated successfully'
    };
  } catch (error) {
    if (error.message.includes('usage exceeds new limit')) {
      throw new BadRequestException('Cannot set quota below current usage');
    }
    throw new BadRequestException('Failed to update organization quotas');
  }
}
```

## 구현 우선순위 및 로드맵

### Phase 1: AtomicQuota API 완성 (1-2일)
1. AtomicQuotaController에 POST, DELETE 엔드포인트 추가
2. 에러 핸들링 및 검증 로직 추가
3. API 문서화 및 테스트

### Phase 2: OrganizationQuota 모듈 구현 (3-5일)
1. OrganizationQuota Entity 생성
2. OrganizationQuotaService 구현
3. CRUD 작업 및 비즈니스 로직 추가
4. OrganizationQuotaController GET, PATCH 엔드포인트 구현

### Phase 3: 통합 및 테스트 (2-3일)
1. 두 모듈 간 연동 테스트
2. 성능 최적화
3. 문서화 완성
4. E2E 테스트 추가

## 데이터베이스 마이그레이션

### OrganizationQuota 테이블 생성
```sql
CREATE TABLE organization_quota (
  uuid VARCHAR(36) PRIMARY KEY,
  organizationUUID VARCHAR(36) NOT NULL,
  quotaType VARCHAR(50) NOT NULL,
  allocatedValue INT NOT NULL,
  usedValue INT DEFAULT 0,
  unitOfValue VARCHAR(20) NOT NULL,
  warningThreshold INT NULL,
  resetPeriod ENUM('MONTHLY', 'YEARLY', 'NONE') NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  version INT DEFAULT 1,
  
  INDEX idx_organization_quota_uuid (organizationUUID),
  INDEX idx_quota_type (quotaType),
  UNIQUE KEY uk_org_quota_type (organizationUUID, quotaType, deleted_at)
);

CREATE TABLE organization_quota_change_log (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  organizationUUID VARCHAR(36) NOT NULL,
  quotaUUID VARCHAR(36) NOT NULL,
  previousValue INT NOT NULL,
  newValue INT NOT NULL,
  changedBy VARCHAR(36) NOT NULL,
  reason TEXT,
  changedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_org_quota_changes (organizationUUID, changedAt)
);
```

## 보안 고려사항

### 권한 관리
- **AtomicQuota**: 시스템 관리자 또는 조직 소유자만 생성/삭제 가능
- **OrganizationQuota**: 읽기는 조직 관계자, 쓰기는 관리자만 가능

### 데이터 검증
- 할당량 값의 범위 검증 (음수 방지)
- 단위와 타입의 일치성 검증
- 현재 사용량 초과 방지

### 감사 로그
- 모든 할당량 변경 사항 로그 기록
- 변경 사유 및 담당자 추적
- 시간별 사용량 통계 수집

---
**구현 상태**: 계획 단계  
**예상 구현 기간**: 1-2주  
**담당자**: 개발팀  
**업데이트**: 2025-08-28