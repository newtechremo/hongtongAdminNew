# TongPlace Attendances Utils Documentation

## 📍 Module Location
`./src/handler/tong-place-attendances/utils/`

## 🎯 Purpose and Overview
현장(TongPlace) 출석 관련 비즈니스 로직과 유틸리티 함수들을 제공하는 모듈입니다. 출석 생성, 권한 검증, 파라미터 검증, 조건 빌더 등 핵심 출석 관련 기능을 구현합니다.

## 📁 Module Structure
```
utils/
├── administrator-permission-check.ts           # 관리자 권한 검증
├── affiliatedCompanyType-check.ts              # 소속 회사 타입 체크
├── attendance-param-check.ts                   # 출석 파라미터 검증
├── attendance-permission-check.ts              # 출석 권한 검증
├── check-tong-place-allow-state.ts            # 현장 허용 상태 검증
├── create-resource-attendance-param.ts         # 리소스별 출석 파라미터 생성
├── getTongPlaceAttendanceByKeywordCondition.ts # 키워드 검색 조건 빌더
└── tong-place-attendance-utils.spec.ts         # 유닛 테스트
```

## 🏗️ Technical Architecture

### Component Classification
- **Type**: P1 (Core Business Functionality)
- **Domain**: 현장 출석 관리 (TongPlace Attendance)
- **Layer**: Business Logic & Utility Layer
- **Framework**: NestJS 유틸리티 함수

### Dependencies
```typescript
// 주요 의존성
- @nestjs/common (BadRequestException, ForbiddenException)
- typeorm (QueryRunner, TypeORM operators)
- express (Request interface)
- lodash (uniq)

// 내부 의존성
- ../../../constants/ErrorDescriptionConstants
- ../../../settings/QuotaManager
- ../../users/enum/user-type.enum
- ../../permissions/*
- ../../attendances/*
```

## 🔐 Core Utility Functions

### 1. Administrator Permission Check
**파일**: `administrator-permission-check.ts`

현장, 개인근로자, 협력사의 관리자 권한 상태를 검증합니다.

```typescript
export const administratorPermissionCheck = (
  contractorPermission: ContractorPermission,
  partnerCompanyPermission: PartnerCompanyPermission,
  tongPlacePermission: TongPlacePermission,
) => void
```

#### 비즈니스 규칙
- 관리자 역할(`!== USER_TYPE.COMMON_MEMBER`)인 경우 승인 상태(`ALLOWED`) 필수
- 미승인 관리자 권한 시 `BadRequestException` 발생
- 각 리소스(개인근로자, 협력사, 현장)별 독립적 검증

### 2. Affiliated Company Type Check
**파일**: `affiliatedCompanyType-check.ts`

소속 회사 타입 검증 함수들을 제공합니다.

```typescript
interface affiliatedCompanyTypeCheckFunction {
  (affiliatedCompanyType: keyof typeof ATTENDANCE_COMPANY_TYPE): boolean;
}

const isAffiliatedContractor = (affiliatedCompanyType) => boolean
const isAffiliatedPartnerCompany = (affiliatedCompanyType) => boolean  
const isAffiliatedTongPlace = (affiliatedCompanyType) => boolean
```

#### 지원하는 회사 타입
- `CONTRACTOR`: 개인 근로자
- `PARTNER_COMPANY`: 협력업체
- `TONG_PLACE`: 현장 직영

### 3. Attendance Parameter Check
**파일**: `attendance-param-check.ts`

출석 생성 요청의 파라미터 유효성을 검증합니다.

```typescript
export const attendanceParamCheck = async (
  body: CreateTongPlaceAttendanceBodyDto,
) => void
```

#### 검증 규칙
- `CONTRACTOR` 타입: `contractorUUID` 필수, `partnerCompanyUUID` 금지
- `PARTNER_COMPANY` 타입: `partnerCompanyUUID` 필수
- 필수 파라미터 누락 시 `BadRequestException` 발생

### 4. Attendance Permission Check
**파일**: `attendance-permission-check.ts`

출석 생성 시 권한 검증 및 권한 생성을 담당하는 핵심 함수들입니다.

#### 주요 함수

##### `getPermission<T>` 헬퍼 함수
```typescript
export const getPermission = <T extends HongTongPermissionEntity>(
  permissions: T[],
): T | null
```
- 권한 배열에서 적절한 권한 선택
- `VIEWER` 권한 우선 선택 로직
- 제네릭을 통한 타입 안정성 보장

##### `attendancePermissionCheck` (현장찾아 출근용)
```typescript
export const attendancePermissionCheck = async (
  body: CreateTongPlaceAttendanceBodyDto,
  req: Request,
  // 서비스 의존성들...
  queryRunner?: QueryRunner,
) => Promise<PermissionSet>
```

**핵심 비즈니스 로직**:
1. **팀 권한 관리**: 마지막 출석의 팀과 다르면 기존 팀 권한 삭제 후 새 팀 권한 생성
2. **리소스별 권한 생성**: 소속 회사 타입에 따라 적절한 권한 생성
3. **권한 상태 관리**: 기존 권한이 있으면 상태 유지, 없으면 `REQUESTED` 상태로 생성

##### `attendanceWithLatestAttendancePermissionCheck` (내 현장 출근용)
```typescript
export const attendanceWithLatestAttendancePermissionCheck = async (
  // 파라미터들...
) => Promise<PermissionSet>
```

**핵심 특징**:
- JWT 토큰의 권한 정보 활용
- 첫 출석 시 승인 필요성 검증
- 기존 출석 이력 기반 권한 업데이트

### 5. TongPlace Allow State Check
**파일**: `check-tong-place-allow-state.ts`

현장의 운영 상태를 검증합니다.

```typescript
export const checkTongPlaceAllowState = async (
  tongPlacesService: TongPlacesService,
  tongPlaceUUID: string,
) => Promise<TongPlace>
```

#### 검증 조건
1. **허용 상태**: `allowState === PERMISSION_STATE.ALLOWED`
2. **운영 상태**: `state === TongPlaceStateEnum.IN_OPERATION` 
3. **초기화 상태**: `initializationState === INITIALIZATION_STATE.ALL_INITIALIZED`

### 6. Resource Attendance Parameter Creation
**파일**: `create-resource-attendance-param.ts`

출석 생성을 위한 리소스별 파라미터를 생성합니다.

#### 주요 함수들

##### `createResourceAttendanceParam` (현장찾아 출근용)
- **권한 동적 로딩**: 실시간으로 사용자 권한 조회 및 토큰 업데이트
- **최신 출석 조회**: 리소스별 마지막 출석 기록 확인
- **역할 결정**: JWT 권한과 DB 권한 정보 조합으로 역할 결정
- **승인 로직**: 관리자 역할 시 자동 승인

##### `createHistoryResourceAttendanceParam` (내 현장 출근용)  
- **이력 기반 검증**: 기존 출석 이력 필수
- **첫 출석 아님**: `isFirstAttendance = false` 고정
- **마지막 출석 의존성**: 소속 타입별 마지막 출석 필수 확인

##### `createQRTemplateResourceAttendanceParam` (QR 출근용)
- **간소화된 로직**: 권한 검증 최소화
- **역할 직접 매핑**: QR 코드의 역할 정보 직접 사용

### 7. Keyword Search Condition Builder
**파일**: `getTongPlaceAttendanceByKeywordCondition.ts`

현장 출석 검색을 위한 조건 빌더 클래스들입니다.

#### SearchTongPlaceAttendanceByKeywordCondition
```typescript
export class SearchTongPlaceAttendanceByKeywordCondition {
  setTongPlaceCondition(tongPlaceUUID: string): void
  setContractorCondition(contractorUUID: string): void  
  setPartnerCompanyCondition(partnerCompanyUUID: string): void
  setTargetDayCondition(targetDay: Date): void
  setAttendanceAccident(attendanceAccident: boolean): void
  setAttendanceApproved(attendanceApproved: boolean): void
  setSearchUserTypeCondition(searchUserType: SEARCH_ATTENDANCE_USER_TYPE): void
  setTeamFilterCondition(teamUUID: string[]): void
  setKeywordFilterCondition(keyword: string): void
  build(): WhereCondition
}
```

#### SearchTongPlaceAttendanceOrderBuilder
```typescript
export class SearchTongPlaceAttendanceOrderBuilder {
  build(sortingKey, sortDirection, contractorUUID, partnerCompanyUUID): OrderCondition
}
```

**지원하는 정렬 키**:
- `attendanceTime`: 출석 시간
- `role`: 역할 (리소스별 동적 매핑)
- `team`: 팀명
- `note`: 출석 메모

## 📊 Business Logic and Rules

### 권한 계층 구조
1. **OWNER** > **CO_OWNER** > **MANAGER** > **COMMON_MEMBER** > **VIEWER**
2. **관리자 레벨**: OWNER, CO_OWNER, MANAGER
3. **자동 승인**: 관리자 레벨 권한 시 출석 자동 승인

### 출석 승인 로직
```typescript
// 관리자 역할 시 자동 승인
if (role === USER_TYPE.ADMIN || role === USER_TYPE.OWNER || 
    role === USER_TYPE.CO_OWNER || role === USER_TYPE.MANAGER || 
    role === USER_TYPE.VIEWER) {
  attendanceApproved = true;
}
```

### 팀 변경 로직
- 마지막 출석의 팀 UUID와 현재 요청의 팀 UUID 비교
- 다른 경우: 기존 팀 권한 삭제 → 새 팀 권한 생성
- 같은 경우: 기존 팀 권한 유지

### 첫 출석 판정
```typescript
// 승인된 마지막 출석이 있으면 첫 출석 아님
if (latestAttendance && latestAttendance.attendanceApproved === true) {
  isFirstAttendance = false;
}
```

## 🔗 Integration Points

### Service Layer Integration
- `TongPlaceAttendancesService`: 출석 관련 서비스
- `PermissionsService`: 권한 관리 서비스
- `ContractorPermissionsService`: 개인근로자 권한 서비스
- `PartnerCompanyPermissionsService`: 협력사 권한 서비스
- `TongPlacePermissionsService`: 현장 권한 서비스
- `TeamPermissionsService`: 팀 권한 서비스

### Controller Integration
이 유틸리티들은 다음 컨트롤러 엔드포인트에서 활용됩니다:
- `POST /tong-place-attendances`: 출석 생성
- `GET /tong-place-attendances`: 출석 조회 (검색 조건)
- `POST /tong-place-attendances/qr`: QR 출석 생성
- `POST /tong-place-attendances/my-workplace`: 내 현장 출석

## 🔧 Technical Specifications

### Error Handling Pattern
```typescript
// 표준 에러 처리 패턴
if (invalidCondition) {
  throw new BadRequestException({
    message: `${BAD_REQUEST_RESPONSE_MESSAGE} specific error description.`,
  });
}
```

### Transaction Support
- 모든 주요 함수에서 `QueryRunner` 선택적 지원
- 트랜잭션 내 권한 생성/수정 보장
- 롤백 시 권한 변경사항 자동 취소

### Performance Considerations
- **병렬 처리**: `Promise.all`을 통한 다중 권한 조회 최적화
- **캐싱**: JWT 토큰 권한 정보 활용으로 DB 조회 최소화
- **조건부 실행**: 필요한 경우에만 권한 생성/수정

## 🛠️ Reconstruction Guidelines

### 새로운 출석 유틸리티 추가
```typescript
// 파일명: {purpose}-{action}.ts
export const newAttendanceUtility = async (
  params: UtilityParams,
  queryRunner?: QueryRunner,
): Promise<UtilityResult> => {
  // 1. 파라미터 검증
  if (!params.required) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} missing required parameter.`,
    });
  }
  
  // 2. 비즈니스 로직 수행
  // 3. 결과 반환
};
```

### 권한 검증 패턴
```typescript
// 표준 권한 검증 패턴
const permission = getPermission<PermissionType>(permissions);
if (permission && permission.role !== USER_TYPE.COMMON_MEMBER && 
    permission.state !== PERMISSION_STATE.ALLOWED) {
  throw new BadRequestException({
    message: `${BAD_REQUEST_RESPONSE_MESSAGE} permission not approved.`,
  });
}
```

### 검색 조건 빌더 확장
```typescript
// 새로운 조건 추가
setNewCondition(value: any): void {
  if (value) {
    this.where['newField'] = Equal(value);
  }
}
```

## 📝 Testing Strategy

### Unit Test Coverage
- 각 유틸리티 함수별 단위 테스트
- 에러 케이스 및 예외 상황 테스트
- Mock 서비스를 통한 의존성 격리

### Integration Test Scenarios
- 권한 생성/수정 플로우 테스트
- 트랜잭션 롤백 시나리오 테스트
- 실제 데이터베이스와의 연동 테스트

## 🚀 Future Enhancements

### 성능 최적화
1. **권한 캐싱**: Redis 기반 권한 정보 캐싱
2. **배치 처리**: 대량 출석 생성 시 배치 처리
3. **인덱스 최적화**: 검색 조건에 맞는 DB 인덱스 추가

### 기능 확장
1. **출석 정책**: 설정 가능한 출석 규칙 엔진
2. **알림 시스템**: 출석 상태 변경 시 실시간 알림
3. **분석 기능**: 출석 패턴 분석 및 인사이트 제공

---

*이 문서는 현장통 시스템의 출석 관련 유틸리티 함수들을 설명합니다. 안전하고 효율적인 출석 관리를 위해 지속적으로 개선됩니다.*