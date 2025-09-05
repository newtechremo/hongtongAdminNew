# Batch 30: High Priority APIs Implementation Status & Documentation

## 개요
이 문서는 Batch 30에서 요청된 10개의 고우선순위 API에 대한 구현 상태와 문서화를 제공합니다. 현재 실제 구현된 API와 미구현 API를 구분하여 정확한 상황을 제시하고, 각각에 대한 상세한 정보를 제공합니다.

## API 구현 상태 매트릭스

| 카테고리 | API 엔드포인트 | 구현 상태 | 문서 상태 | 비고 |
|---------|---------------|-----------|-----------|-------|
| **Quota Management** | POST /atomic-quota | ❌ 미구현 | ✅ 계획됨 | 컨트롤러/서비스 껍데기만 존재 |
| | DELETE /atomic-quota/:atomicQuotaUUID | ❌ 미구현 | ✅ 계획됨 | 서비스 로직만 부분 구현 |
| | GET /organization-quota/:organizationUUID | ❌ 미구현 | ✅ 계획됨 | 컨트롤러/서비스 껍데기만 존재 |
| | PATCH /organization-quota/:organizationUUID | ❌ 미구현 | ✅ 계획됨 | 컨트롤러/서비스 껍데기만 존재 |
| **Partner Companies** | GET /partner-companies/search/tong-place/:partnerCompanyUUID | ✅ 구현됨 | ✅ 문서화됨 | `/search-tong-place/:partnerCompanyUUID` |
| | POST /partner-companies/create | ❌ 미구현 | ⚠️ 대안 존재 | `POST /partner-companies/` 구현됨 |
| | POST /partner-companies | ✅ 구현됨 | ✅ 문서화됨 | 실제 구현된 엔드포인트 |
| **Team Permissions** | GET /team-permission-profiles/:teamPermissionProfileUUID | ❌ 미구현 | ✅ 계획됨 | 컨트롤러 껍데기만 존재 |
| | PATCH /team-permission-profiles/:teamPermissionProfileUUID | ❌ 미구현 | ✅ 계획됨 | 컨트롤러 껍데기만 존재 |
| | DELETE /team-permission-profiles/:teamPermissionProfileUUID | ❌ 미구현 | ✅ 계획됨 | 컨트롤러 껍데기만 존재 |

## 구현 상세 분석

### 1. Quota & Resource Management APIs (미구현)

#### 발견 사항
- **AtomicQuotaController**: 컨트롤러 클래스 존재하지만 엔드포인트 없음
- **AtomicQuotaService**: 기본 서비스 메서드들만 구현 (`createOne`, `removeOne`)
- **OrganizationQuotaController**: 빈 컨트롤러
- **OrganizationQuotaService**: 빈 서비스

#### 필요한 구현
```typescript
// AtomicQuotaController에 추가 필요
@Post('/')
async createAtomicQuota(@Body() createDto: CreateAtomicQuotaDto) { ... }

@Delete('/:atomicQuotaUUID')
async deleteAtomicQuota(@Param('atomicQuotaUUID') atomicQuotaUUID: string) { ... }
```

### 2. Partner Company APIs (부분 구현)

#### 실제 구현된 엔드포인트들
- ✅ `POST /v1/partner-companies/` - 협력업체 생성
- ✅ `GET /v1/partner-companies/search-tong-place/:partnerCompanyUUID` - 협력업체 현장 검색
- ✅ `GET /v1/partner-companies/infos` - 협력업체 정보 조회
- ✅ `PATCH /v1/partner-companies/update-infos` - 협력업체 정보 수정
- ✅ `DELETE /v1/partner-companies/soft/:partnerCompanyUUID` - 협력업체 제거

#### 요청된 vs 실제 구현 매핑
- **요청**: `POST /partner-companies/create` → **실제**: `POST /partner-companies/` (✅ 기능적으로 동일)
- **요청**: `POST /partner-companies` → **실제**: `POST /partner-companies/` (✅ 구현됨)
- **요청**: `GET /partner-companies/search/tong-place/:partnerCompanyUUID` → **실제**: `GET /partner-companies/search-tong-place/:partnerCompanyUUID` (✅ 경로만 다름)

### 3. Team Permission Profiles APIs (미구현)

#### 발견 사항
- **TeamPermissionProfilesController**: 빈 컨트롤러 (ApiTags만 설정됨)
- **TeamPermissionProfilesService**: 서비스 파일 존재하지 않음

#### 필요한 구현
```typescript
// TeamPermissionProfilesController에 추가 필요
@Get('/:teamPermissionProfileUUID')
async getTeamPermissionProfile(@Param('teamPermissionProfileUUID') uuid: string) { ... }

@Patch('/:teamPermissionProfileUUID')
async updateTeamPermissionProfile(@Param('teamPermissionProfileUUID') uuid: string, @Body() updateDto: UpdateTeamPermissionProfileDto) { ... }

@Delete('/:teamPermissionProfileUUID')
async deleteTeamPermissionProfile(@Param('teamPermissionProfileUUID') uuid: string) { ... }
```

## 문서화된 구현 API들

### 1. POST /v1/partner-companies/ (협력업체 생성)

**구현 상태**: ✅ 완전 구현
**위치**: `/src/handler/partner-companies/partner-companies.controller.ts:215`

#### 핵심 기능
- 건설 현장과 연결된 협력업체 생성
- 사업자등록증, 로고 이미지 파일 업로드
- 중복 사업자등록번호 처리
- MongoDB 위치 데이터 동기화
- 권한 시스템 자동 초기화

#### Request Schema
```typescript
{
  name: string,                    // 필수: 협력업체 이름
  businessRegisterNumber: string, // 필수: 사업자등록번호
  tongPlaceUUID: string,          // 필수: 현장 UUID
  address?: string,               // 선택적: 주소
  email?: string,                 // 선택적: 이메일
  phone?: string,                 // 선택적: 전화번호
  logoImg?: File,                 // 선택적: 로고 이미지
  businessRegisterNumberImg?: File // 선택적: 사업자등록증
}
```

#### Authentication
- `JWTUserGuard` + `HealthStatusCheckGuard` + `EmergencySirenGuard`

### 2. GET /v1/partner-companies/search-tong-place/:partnerCompanyUUID (협력업체 현장 검색)

**구현 상태**: ✅ 완전 구현
**위치**: `/src/handler/partner-companies/partner-companies.controller.ts:644`

#### 핵심 기능
- 협력업체에 소속된 전체 현장 조회
- 현장 상태별 필터링 (전체/종료 구분)
- 승인 현장 리스트 조회
- 시공사 소유자 정보 포함

#### Query Parameters
```typescript
{
  state?: Array<TongPlaceState>,   // 현장 상태 필터
  allowState?: "ALL",              // 승인 상태 필터  
  page?: number,                   // 페이징
  count?: number                   // 결과 수
}
```

#### Authorization
- `RoleGuard` (PartnerCompany: OWNER, CO_OWNER, MANAGER)

## 미구현 API 구현 가이드

### Atomic Quota Management

#### POST /atomic-quota
```typescript
@ApiOperation({
  summary: 'Create atomic quota resource',
  description: 'Define granular resource quotas for organizations'
})
@ApiBearerAuth('authorization')
@UseGuards(JWTUserGuard, RoleGuard)
@Post('/')
async createAtomicQuota(
  @Body() createDto: CreateAtomicQuotaDto,
  @Req() req: Request
) {
  const result = await this.atomicQuotaService.createOne(createDto);
  return result;
}
```

#### DELETE /atomic-quota/:atomicQuotaUUID
```typescript
@ApiOperation({
  summary: 'Delete atomic quota',
  description: 'Remove resource quota allocations'
})
@ApiBearerAuth('authorization')
@UseGuards(JWTUserGuard, RoleGuard)
@Delete('/:atomicQuotaUUID')
async deleteAtomicQuota(
  @Param('atomicQuotaUUID') atomicQuotaUUID: string
) {
  const deleteDto = new DeleteAtomicQuotaDto();
  deleteDto.uuid = atomicQuotaUUID;
  const result = await this.atomicQuotaService.removeOne(deleteDto);
  return result;
}
```

### Organization Quota Management

#### GET /organization-quota/:organizationUUID
```typescript
@ApiOperation({
  summary: 'Get organization quotas',
  description: 'Monitor organizational resource usage'
})
@ApiBearerAuth('authorization')
@UseGuards(JWTUserGuard, RoleGuard)
@Get('/:organizationUUID')
async getOrganizationQuota(
  @Param('organizationUUID') organizationUUID: string
) {
  // Implementation needed
}
```

#### PATCH /organization-quota/:organizationUUID
```typescript
@ApiOperation({
  summary: 'Update organization quotas',
  description: 'Adjust resource limits for organizations'
})
@ApiBearerAuth('authorization')
@UseGuards(JWTUserGuard, RoleGuard)
@Patch('/:organizationUUID')
async updateOrganizationQuota(
  @Param('organizationUUID') organizationUUID: string,
  @Body() updateDto: UpdateOrganizationQuotaDto
) {
  // Implementation needed
}
```

### Team Permission Profiles

#### GET /team-permission-profiles/:teamPermissionProfileUUID
```typescript
@ApiOperation({
  summary: 'Get team permission profile',
  description: 'Team-based access control and permissions'
})
@ApiBearerAuth('authorization')
@UseGuards(JWTUserGuard, RoleGuard)
@Get('/:teamPermissionProfileUUID')
async getTeamPermissionProfile(
  @Param('teamPermissionProfileUUID') teamPermissionProfileUUID: string
) {
  // Implementation needed
}
```

## 권장 구현 순서

### Phase 1: Quota Management (우선순위: 높음)
1. **OrganizationQuotaService** 구현
2. **AtomicQuotaController** 엔드포인트 추가
3. **OrganizationQuotaController** 엔드포인트 추가
4. DTO 클래스 완성 및 검증 로직 추가

### Phase 2: Team Permission Profiles (우선순위: 중간)
1. **TeamPermissionProfilesService** 생성
2. Entity 및 Repository 구현
3. **TeamPermissionProfilesController** 엔드포인트 추가
4. 권한 검증 로직 구현

### Phase 3: 통합 및 테스트 (우선순위: 높음)
1. 구현된 API들의 통합 테스트
2. 문서 업데이트
3. 권한 정책 검증

## 데이터베이스 스키마 요구사항

### AtomicQuota (이미 구현됨)
```sql
CREATE TABLE atomic_quota (
  uuid VARCHAR(36) PRIMARY KEY,
  quotaType VARCHAR(50) NOT NULL,
  type VARCHAR(50) NOT NULL,
  value INT DEFAULT 0,
  unitOfValue VARCHAR(20) NOT NULL,
  subscribePlanQuotaUUID VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### OrganizationQuota (구현 필요)
```sql
CREATE TABLE organization_quota (
  uuid VARCHAR(36) PRIMARY KEY,
  organizationUUID VARCHAR(36) NOT NULL,
  quotaType VARCHAR(50) NOT NULL,
  allocatedValue INT NOT NULL,
  usedValue INT DEFAULT 0,
  unitOfValue VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### TeamPermissionProfile (구현 필요)
```sql
CREATE TABLE team_permission_profile (
  uuid VARCHAR(36) PRIMARY KEY,
  teamUUID VARCHAR(36) NOT NULL,
  userUUID VARCHAR(36) NOT NULL,
  permissions JSON NOT NULL,
  state ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## 결론

Batch 30에서 요청된 10개 API 중:
- **3개 구현완료** (Partner Company 관련)
- **7개 미구현** (Quota Management, Team Permissions)

실제 비즈니스 기능은 Partner Company 관리 시스템이 완전히 구현되어 있으며, Quota Management와 Team Permission 시스템은 기본 구조만 준비되어 있는 상태입니다. 향후 구현 시 위의 가이드를 참고하여 단계적으로 진행할 것을 권장합니다.

---
**문서 생성일**: 2025-08-28  
**작성자**: Claude Code  
**검토 상태**: 코드베이스 분석 완료