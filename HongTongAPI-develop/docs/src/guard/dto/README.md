# Guard DTO

## 개요
역할 기반 접근 제어(RBAC) 시스템의 핵심을 담당하는 RoleGuard 관련 타입 정의와 DTO 클래스를 포함합니다. HTTP 요청의 다양한 위치(body, params, query)에서 리소스별 권한을 검증하고, 계층적 권한 구조를 지원하는 정교한 권한 관리 시스템입니다.

**우선순위**: P0 (Critical Infrastructure)  
**파일 경로**: `./src/guard/dto/`  
**주요 클래스**: `RoleGuardBaseDto`, `RoleGuardDTOFactory`

---

## 아키텍처 구조

### 컴포넌트 구성
```
dto/
└── role-guard.dto.ts                    # 역할 기반 권한 검증 DTO 및 타입 정의
```

### 의존성
- **도메인 엔티티**: TongPlace, PartnerCompany, Contractor
- **권한 엔티티**: TongPlacePermissionProfile
- **사용자 타입**: USER_TYPE enum
- **유틸리티**: lodash.isEmpty
- **타입 시스템**: quota-type

---

## 타입 시스템 분석

### 1. 기본 타입 정의

#### 요청 위치 타입
```typescript
export type TRequestPosition = 'body' | 'query' | 'params';
```
- **body**: HTTP 요청 본문에서 추출
- **query**: URL 쿼리 파라미터에서 추출  
- **params**: URL 경로 파라미터에서 추출

#### 역할 및 리소스 타입
```typescript
export type TRole = keyof typeof USER_TYPE;
export type TResourceRoleKey = TOrganizationResourceKey | 'PartnerCompany' | 'Team';
export type TRoleGuardCls = TongPlace | PartnerCompany | Contractor | any;
```
- **TRole**: USER_TYPE enum의 키들 (OWNER, CO_OWNER, MANAGER, USER 등)
- **TResourceRoleKey**: 조직 리소스 키와 확장 타입
- **TRoleGuardCls**: 권한 검증 대상 엔티티 클래스

### 2. 권한 매개변수 타입

#### 역할 가드 매개변수
```typescript
export type TRoleGuardParam = {
  roles: TRole[];                        // 허용된 역할 목록
  hierarchyStrength: 0 | 1 | 2 | 3 | number;  // 계층 강도
};
```
- **roles**: 해당 리소스에 접근 가능한 역할들
- **hierarchyStrength**: 권한 계층의 강도 (0=최약, 3=최강)

#### 리소스 역할 매핑
```typescript
export type TResourceRole = Partial<Record<TResourceRoleKey, TRoleGuardParam>>;
```
- **구조**: 각 리소스 타입별로 역할과 계층 강도 매핑
- **Partial**: 모든 리소스 타입이 필수가 아님

### 3. 옵션 및 제약 조건 타입

#### 역할 가드 옵션
```typescript
export type TRoleGuardOptions = {
  isRoleGuardIgnore?: boolean;           // 역할 가드 무시 여부
};
```

#### 제약 조건 정의
```typescript
export type TRoleGuardConstraint = {
  in: TRequestPosition;                  // 매개변수 위치
  parameterName: string;                 // 매개변수 이름
  uuid: string;                          // 리소스 UUID
  role: TResourceRole;                   // 리소스별 역할 매핑
  failDescription: string;               // 실패 시 설명
};
```

#### 다중 제약 조건
```typescript
export type TRoleGuardConstraints = {
  constraints: Array<TRoleGuardConstraint>;
};
```

### 4. JWT 토큰 디코딩 타입
```typescript
export type TRoleGuardDecodedToken = Partial<TRoleGuardOptions & TRoleGuardConstraints>;
```
- **용도**: JWT 토큰에서 디코딩된 권한 정보
- **Partial**: 모든 필드가 토큰에 포함되지 않을 수 있음

### 5. 권한 검증 작업 타입

#### 검증 필요 항목
```typescript
export type TRoleGuardCheckNeedItem = {
  roleDto: RoleGuardBaseDto;             // 역할 가드 DTO
  resourceKey: TResourceRoleKey;         // 리소스 키
  roleGuardParam: TRoleGuardParam;       // 역할 가드 매개변수
  isExistUnKnownResourcePermissions: boolean;  // 미지의 리소스 권한 존재 여부
};
```

#### 특수 검증 케이스 타입들
```typescript
// TongPlace-Contractor 권한 검증
export type TRoleGuardResourceTypeTongPlaceAndResourceKeyContractorCheckDBItem = {
  tongPlacePermissionProfiles: TongPlacePermissionProfile[];
  preparedTask: TRoleGuardCheckNeedItem;
  totalCount?: number;
};

// TongPlace-PartnerCompany 권한 검증  
export type TRoleGuardResourceTypeTongPlaceAndResourceKeyPartnerCompanyCheckDBItem = {
  partnerCompanyPermissions: TRole[];
  preparedTask: TRoleGuardCheckNeedItem;
  totalCount?: number;
};

// PartnerCompany-TongPlace 권한 검증
export type TRoleGuardResourceTypePartnerCompanyAndResourceKeyTongPlaceCheckDBItem = {
  tongPlacePermissions: TRole[];
  preparedTask: TRoleGuardCheckNeedItem;
};

// PartnerCompany-Contractor 권한 검증
export type TRoleGuardResourceTypePartnerCompanyAndResourceKeyContractorCheckDBItem = {
  contractorPermissions: TRole[];
  preparedTask: TRoleGuardCheckNeedItem;
};
```

---

## RoleGuardBaseDto 클래스 (142 lines)

### 클래스 정의
```typescript
export class RoleGuardBaseDto {
  private readonly _in: TRequestPosition;
  private readonly _cls: TRoleGuardCls;
  private readonly _role: TResourceRole;
  private readonly _parameterName: string;
  private _uuid: string;
}
```

### 생성자 및 검증
```typescript
constructor(
  position: TRequestPosition,
  parameterName: string,
  cls: TRoleGuardCls,
  role: TResourceRole,
) {
  if (isEmpty(parameterName))
    throw new Error(`${RoleGuardBaseDto} must be provide parameterName`);
  this._in = position;
  this._cls = cls;
  this._parameterName = parameterName;
  this._role = role;
}
```
- **검증**: parameterName이 비어있으면 에러 발생
- **불변성**: readonly 속성으로 설정 후 변경 방지

### Getter 메소드들
```typescript
get uuid() { return this._uuid; }
get in() { return this._in; }
get cls() { return this._cls; }
get role() { return this._role; }
get parameterName() { return this._parameterName; }
```
- **캡슐화**: private 필드에 대한 안전한 접근
- **타입 안전성**: TypeScript getter 패턴

### UUID 설정
```typescript
setUUID(uuid: string) {
  this._uuid = uuid;
}
```
- **지연 설정**: 생성 후 UUID 설정 가능
- **유연성**: 런타임에 리소스 UUID 바인딩

### 제약 조건 변환
```typescript
toConstraint(resourceKeys?: TResourceRoleKey[]): TRoleGuardConstraint {
  if (resourceKeys && resourceKeys.length) {
    const filteredRoles = {};
    resourceKeys.forEach((key) => {
      filteredRoles[key] = this.role[key];
    });
    return {
      in: this.in,
      parameterName: this.parameterName,
      uuid: this.uuid,
      role: filteredRoles,
      failDescription: this.toErrorString(),
    };
  }
  return {
    in: this.in,
    parameterName: this.parameterName,
    uuid: this.uuid,
    role: this.role,
    failDescription: this.toErrorString(),
  };
}
```
- **필터링**: 특정 리소스 키만 포함하여 제약 조건 생성
- **완전성**: 모든 리소스 키 포함 또는 필터링된 키만 포함

### 에러 메시지 생성
```typescript
toErrorString() {
  return `The API you requested only allows the following ${JSON.stringify(
    this.role,
  )} for the provided ${this.parameterName}:${this.uuid} in the ${this.in}`;
}
```
- **구체적 에러**: 정확한 권한 요구사항과 실패 이유 제공
- **디버깅 지원**: 매개변수 위치와 UUID 정보 포함

---

## 전문 DTO 클래스들

### 1. RoleGuardBodyDto (4 lines)
```typescript
export class RoleGuardBodyDto extends RoleGuardBaseDto {
  constructor(parameterName: string, cls: TRoleGuardCls, role: TResourceRole) {
    super('body', parameterName, cls, role);
  }
}
```
- **용도**: HTTP 요청 본문의 매개변수 권한 검증
- **사용 예**: POST/PUT 요청의 리소스 UUID 검증

### 2. RoleGuardParamDto (4 lines)
```typescript
export class RoleGuardParamDto extends RoleGuardBaseDto {
  constructor(parameterName: string, cls: TRoleGuardCls, role: TResourceRole) {
    super('params', parameterName, cls, role);
  }
}
```
- **용도**: URL 경로 매개변수의 권한 검증
- **사용 예**: `/contractors/{contractorUUID}` 경로의 contractorUUID 검증

### 3. RoleGuardQueryDto (4 lines)
```typescript
export class RoleGuardQueryDto extends RoleGuardBaseDto {
  constructor(parameterName: string, cls: TRoleGuardCls, role: TResourceRole) {
    super('query', parameterName, cls, role);
  }
}
```
- **용도**: URL 쿼리 매개변수의 권한 검증
- **사용 예**: `?tongPlaceUUID=abc123` 쿼리의 tongPlaceUUID 검증

---

## RoleGuardDTOFactory 클래스 (18 lines)

### 팩토리 메소드
```typescript
export class RoleGuardDTOFactory {
  static build(
    position: TRequestPosition,
    parameterName: string,
    cls: TRoleGuardCls,
    role: TResourceRole,
  ): RoleGuardBaseDto {
    switch (position) {
      case 'body':
        return new RoleGuardBodyDto(parameterName, cls, role);
      case 'params':
        return new RoleGuardParamDto(parameterName, cls, role);
      case 'query':
        return new RoleGuardQueryDto(parameterName, cls, role);
      default:
        return new RoleGuardBodyDto(parameterName, cls, role);
    }
  }
}
```
- **팩토리 패턴**: 위치에 따른 적절한 DTO 인스턴스 생성
- **기본값**: 알 수 없는 위치는 body로 처리
- **타입 안전성**: 컴파일 타임에 올바른 타입 보장

---

## 사용 패턴 및 통합

### 1. 컨트롤러에서의 사용
```typescript
@UseGuards(JWTUserGuard, RoleGuard)
@Roles([
  RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0,
    },
  }),
])
@Get('/contractors/:contractorUUID/profile')
async getContractorProfile(@Param('contractorUUID') contractorUUID: string) {
  // 권한 검증 후 실행되는 로직
}
```

### 2. 다중 리소스 권한 검증
```typescript
@Roles([
  RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
    TongPlace: {
      roles: ['OWNER', 'MANAGER'],
      hierarchyStrength: 1,
    },
    Contractor: {
      roles: ['OWNER', 'CO_OWNER'],
      hierarchyStrength: 0,
    },
  }),
])
```

### 3. 쿼리 매개변수 권한 검증
```typescript
@Roles([
  RoleGuardDTOFactory.build('query', 'partnerCompanyUUID', PartnerCompany, {
    PartnerCompany: {
      roles: ['OWNER', 'CO_OWNER'],
      hierarchyStrength: 2,
    },
  }),
])
@Get('/search')
async searchWithFilter(@Query('partnerCompanyUUID') partnerCompanyUUID?: string) {
  // 검색 로직
}
```

### 4. 복합 권한 검증 (Body + Params)
```typescript
@Roles([
  RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
    TongPlace: { roles: ['OWNER'], hierarchyStrength: 3 },
  }),
  RoleGuardDTOFactory.build('body', 'contractorUUID', Contractor, {
    Contractor: { roles: ['MANAGER'], hierarchyStrength: 1 },
  }),
])
@Post('/assign/:tongPlaceUUID')
async assignContractor(
  @Param('tongPlaceUUID') tongPlaceUUID: string,
  @Body() assignDto: { contractorUUID: string }
) {
  // 할당 로직
}
```

---

## 권한 계층 시스템

### 계층 강도 레벨
- **0**: 기본 권한 (가장 약한 계층)
- **1**: 중간 권한
- **2**: 강화된 권한  
- **3**: 최고 권한 (가장 강한 계층)

### 계층적 권한 검증 로직
```typescript
// 예시: hierarchyStrength 2인 리소스에 접근 시
// 사용자의 권한 계층이 2 이상이어야 접근 가능
if (userHierarchyLevel >= resourceHierarchyStrength) {
  // 접근 허용
} else {
  // 접근 거부
}
```

### 실제 적용 시나리오
```typescript
// 현장 소유자만 접근 가능 (최고 권한)
TongPlace: { roles: ['OWNER'], hierarchyStrength: 3 }

// 현장 관리자 이상 접근 가능 (중간 권한)  
TongPlace: { roles: ['OWNER', 'MANAGER'], hierarchyStrength: 1 }

// 모든 근로자 접근 가능 (기본 권한)
Contractor: { roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'USER'], hierarchyStrength: 0 }
```

---

## 에러 처리 및 디버깅

### 권한 부족 에러 메시지
```javascript
// toErrorString() 출력 예시
"The API you requested only allows the following {\"TongPlace\":{\"roles\":[\"OWNER\",\"MANAGER\"],\"hierarchyStrength\":1}} for the provided tongPlaceUUID:abc-123-def in the params"
```

### 디버깅 정보 활용
1. **매개변수 위치**: 'body', 'params', 'query' 중 어디서 실패했는지
2. **리소스 UUID**: 정확한 리소스 식별자
3. **요구 권한**: 필요한 역할과 계층 강도
4. **매개변수 이름**: 어떤 필드에서 권한 검증이 실패했는지

---

## 확장 가능성 및 재구성

### 새로운 리소스 타입 추가
```typescript
// 새로운 리소스 타입 정의
export type TResourceRoleKey = 
  | TOrganizationResourceKey 
  | 'PartnerCompany' 
  | 'Team'
  | 'Document'        // 새로 추가
  | 'SafetyEducation' // 새로 추가
  | 'Payment';        // 새로 추가
```

### 새로운 역할 타입 추가
```typescript
// USER_TYPE enum에 새 역할 추가
export enum USER_TYPE {
  OWNER = 'OWNER',
  CO_OWNER = 'CO_OWNER', 
  MANAGER = 'MANAGER',
  USER = 'USER',
  VIEWER = 'VIEWER',        // 새로 추가
  AUDITOR = 'AUDITOR',      // 새로 추가
}
```

### 고급 권한 검증 시나리오
```typescript
// 시간 기반 권한 (확장 가능)
export type TAdvancedRoleGuardParam = TRoleGuardParam & {
  timeRestriction?: {
    startTime: string;
    endTime: string;
  };
  locationRestriction?: {
    allowedRegions: string[];
  };
};
```

---

## 아키텍처 특징 요약

### 설계 원칙
- **타입 안전성**: TypeScript 엄격한 타입 시스템 활용
- **확장성**: 새로운 리소스와 역할 타입 쉽게 추가 가능
- **계층적 권한**: 세밀한 권한 계층 구조 지원
- **유연성**: 요청의 다양한 위치에서 권한 검증 가능

### 장점
- **정교한 권한 제어**: 리소스별, 역할별, 계층별 세밀한 제어
- **재사용성**: 팩토리 패턴으로 일관된 DTO 생성
- **디버깅 지원**: 상세한 에러 메시지와 컨텍스트 정보
- **타입 안전성**: 컴파일 타임 오류 방지

### 제약사항
- **복잡성**: 다양한 타입과 조합으로 인한 학습 곡선
- **의존성**: 다양한 엔티티 클래스에 대한 의존성
- **성능**: 복잡한 권한 검증 로직으로 인한 오버헤드

### 확장 방향
- **동적 권한**: 런타임 권한 변경 지원
- **조건부 권한**: 시간, 위치, 상황 기반 권한
- **권한 상속**: 부모-자식 리소스 간 권한 상속
- **캐싱**: 권한 검증 결과 캐싱으로 성능 최적화

이 문서는 Guard DTO 시스템의 복잡한 권한 관리 구조를 포괄적으로 분석하며, 현장통의 정교한 역할 기반 접근 제어 시스템의 완전한 이해와 재구성을 위한 가이드라인을 제공합니다.