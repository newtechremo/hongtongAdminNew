# TongPlace Enums Documentation

## Overview

The `src/handler/tong-places/enum` folder contains enumeration types that define the various states, classifications, and configurations for TongPlace (현장) entities. These enums are critical P1 components that enforce data consistency and business rules across the construction site management system.

## Architecture Context

### Domain Positioning
- **Priority**: P1 (Core business functionality)
- **Domain**: TongPlace Core - Business rule definitions
- **System Role**: Data integrity constraints and business logic enforcement
- **Integration**: Used across DTOs, entities, validation, and API documentation
- **Pattern**: String-based enums with descriptive values

### Technical Implementation
- **Type**: TypeScript string enums
- **Pattern**: UPPER_SNAKE_CASE naming convention
- **Usage**: DTO validation, entity constraints, API documentation
- **Documentation**: GFM table generation for Swagger docs
- **Validation**: class-validator enum validation support

## File Structure (5 enums)

```
enum/
├── tong-place-contractor.enum.ts    # 시공사 구분 (3 values)
├── tong-place-industry.enum.ts      # 산업 구분 (2 values)
├── tong-place-state.enum.ts         # 운영 상태 (4 values + type)
├── tong-place-time-zone.ts          # 타임존 설정 (431 IANA zones)
└── tong-place-type.enum.ts          # 공사 종류 (4 values)
```

## Core Enum Analysis

### 1. TONG_PLACE_CONTRACTOR (시공사 구분)

**Purpose**: 현장과 시공사의 관계 유형을 정의

**Values**:
```typescript
export enum TONG_PLACE_CONTRACTOR {
  INITIAL_CONTRACTOR = 'INITIAL_CONTRACTOR',    // 최초 시공사
  EXISTING_CONTRACTOR = 'EXISTING_CONTRACTOR',  // 기존 시공사  
  NONE = 'NONE',                               // 시공사 없음
}
```

**Business Logic**:
- `INITIAL_CONTRACTOR`: 새로운 시공사가 현장을 최초 생성
- `EXISTING_CONTRACTOR`: 기존 등록된 시공사가 현장에 참여
- `NONE`: 단독 현장 (시공사 없이 운영)

**Usage Context**:
- 현장 생성 시 필수 선택 사항
- 권한 관리 및 접근 제어에 영향
- 결제 및 구독 정책에 영향

### 2. TONG_PLACE_INDUSTRY (산업 구분)

**Purpose**: 현장이 속한 산업 분야를 구분

**Values**:
```typescript
export enum TONG_PLACE_INDUSTRY {
  CONSTRUCTION = 'CONSTRUCTION',  // 건설업
  INDUSTRY = 'INDUSTRY',         // 산업
}
```

**Business Logic**:
- 산업별 안전 규정 및 템플릿 적용
- 보고서 및 통계 분류 기준
- 리스크 카테고리 초기화에 영향

**Note**: 현재는 2개 값만 정의되어 있지만, 향후 제조업, 에너지 등으로 확장 가능

### 3. TongPlaceStateEnum & TongPlaceStateType (운영 상태)

**Purpose**: 현장의 공사 진행 상태를 추적하는 상태 머신

**Enum Definition**:
```typescript
export enum TongPlaceStateEnum {
  'NOT_STARTED' = 'NOT_STARTED',    // 공사 시작 전
  'IN_OPERATION' = 'IN_OPERATION',  // 공사 진행 중
  'STOPPED' = 'STOPPED',            // 공사 중단
  'COMPLETED' = 'COMPLETED',        // 공사 완료
}

export type TongPlaceStateType = keyof typeof TongPlaceStateEnum;
```

**State Machine Logic**:
```
NOT_STARTED ──→ IN_OPERATION ──→ COMPLETED
     │              │              ↗
     │              ▼              │
     └─────────→ STOPPED ──────────┘
```

**State Transitions**:
1. **NOT_STARTED**: 초기 상태, 공사 시작일 미도달
2. **IN_OPERATION**: 공사 시작일 도달 시 자동 전환
3. **COMPLETED**: 공사 종료일 초과 시 자동 전환
4. **STOPPED**: 수동 중단 요청 시 전환, 재개 시 IN_OPERATION 복귀

**Business Rules**:
- 날짜 기반 자동 상태 변경
- 중단 상태에서만 수동 재개 가능
- 완료 상태는 최종 상태 (변경 불가)

### 4. TIME_ZONE (타임존 설정)

**Purpose**: 현장별 타임존 설정을 위한 IANA 표준 타임존 목록

**Characteristics**:
- **Total Values**: 431개 IANA 타임존
- **Format**: 'Continent/City' 형태
- **Default**: 'Asia/Seoul' (한국 시간)
- **Standard**: Intl.supportedValuesOf('timeZone') 기반

**Key Regions for Business**:
```typescript
// 아시아 주요 타임존 (한국 비즈니스 중심)
'Asia/Seoul'        // 한국 (기본값)
'Asia/Tokyo'        // 일본
'Asia/Shanghai'     // 중국
'Asia/Hong_Kong'    // 홍콩
'Asia/Singapore'    // 싱가포르
'Asia/Bangkok'      // 태국
'Asia/Manila'       // 필리핀

// 기타 주요 타임존
'UTC'               // 협정 세계시
'America/New_York'  // 미국 동부
'Europe/London'     // 영국
```

**Business Logic**:
- 출퇴근 시간 기록 시 타임존 적용
- 보고서 및 통계 시간 기준
- 알림 및 스케줄링 시간 계산
- 다국적 프로젝트 지원

### 5. TONG_PLACE_TYPE (공사 종류)

**Purpose**: 건설 현장의 공사 유형을 분류

**Values**:
```typescript
export enum TONG_PLACE_TYPE {
  ARCHITECTURE = 'ARCHITECTURE',           // 건축
  CIVIL_ENGINEERING = 'CIVIL_ENGINEERING', // 토목
  PLANT = 'PLANT',                        // 플랜트
  ETC = 'ETC',                           // 기타
}
```

**Business Impact**:
- **ARCHITECTURE**: 아파트, 오피스, 주택 등 건축물
- **CIVIL_ENGINEERING**: 도로, 교량, 터널 등 토목 구조물
- **PLANT**: 발전소, 화학 공장 등 산업 시설
- **ETC**: 기타 특수 공사

**System Integration**:
- 안전 교육 템플릿 선택 기준
- 위험성 평가 카테고리 초기화
- 필요 자격증 및 직책 템플릿
- 법적 요구사항 적용 기준

## Enum Usage Patterns

### 1. DTO Validation Pattern
```typescript
// API 검증에서 사용
@IsEnum(TONG_PLACE_INDUSTRY)
@IsString()
industryClassification: TONG_PLACE_INDUSTRY;

@IsEnum(TONG_PLACE_TYPE)
@IsString()  
constructionType: TONG_PLACE_TYPE;
```

### 2. Entity Column Definition
```typescript
// 데이터베이스 제약조건
@Column({ nullable: false })
industryClassification: TONG_PLACE_INDUSTRY;

@Column({ nullable: false, default: TongPlaceStateEnum.NOT_STARTED })
state: TongPlaceStateType;
```

### 3. Swagger Documentation Integration
```typescript
// GFM 테이블 자동 생성
@ApiProperty({
  description: `현장 구분${generateGFMTable([
    ['키', '설명'],
    [TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR, '최초 시공사'],
    [TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR, '기존 시공사'],
    [TONG_PLACE_CONTRACTOR.NONE, '시공사 없음'],
  ])}`,
  enum: TONG_PLACE_CONTRACTOR,
})
```

### 4. Business Logic Implementation
```typescript
// 상태 기반 조건부 로직
if (tongPlace.state === TongPlaceStateEnum.NOT_STARTED) {
  // 공사 시작 전 로직
} else if (tongPlace.state === TongPlaceStateEnum.IN_OPERATION) {
  // 공사 진행 중 로직
}

// 시공사 구분별 처리
switch (tongPlace.placeClassification) {
  case TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR:
    // 신규 시공사 처리
    break;
  case TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR:
    // 기존 시공사 처리  
    break;
  case TONG_PLACE_CONTRACTOR.NONE:
    // 단독 현장 처리
    break;
}
```

## Integration with Business Logic

### 1. State Management Integration
```typescript
// 날짜 기반 자동 상태 변경 로직
const now = new Date();
const { constructionStartDate, constructionEndDate } = tongPlace;

if (now < constructionStartDate) {
  state = TongPlaceStateEnum.NOT_STARTED;
} else if (now <= constructionEndDate) {
  state = TongPlaceStateEnum.IN_OPERATION;
} else {
  state = TongPlaceStateEnum.COMPLETED;
}
```

### 2. Permission System Integration
```typescript
// 시공사 구분별 권한 설정
const allowedRoles = getPermissionByClassification(
  tongPlace.placeClassification
);

if (placeClassification === TONG_PLACE_CONTRACTOR.NONE) {
  // 단독 현장: 제한된 권한
  allowedRoles = ['OWNER', 'MANAGER'];
} else {
  // 시공사 연결: 확장된 권한
  allowedRoles = ['OWNER', 'CO_OWNER', 'MANAGER', 'USER'];
}
```

### 3. Template Initialization
```typescript
// 산업 및 공사 유형별 템플릿 선택
const templateKey = `${industryClassification}_${constructionType}`;
const riskCategories = await getRiskCategoriesByTemplate(templateKey);
const safetyEducations = await getSafetyEducationsByTemplate(templateKey);
```

### 4. Timezone-aware Operations
```typescript
// 타임존 기반 시간 계산
const localTime = convertToTimezone(
  utcTime, 
  tongPlace.timeZoneLocale
);

// 출퇴근 시간 기록 시 적용
const attendanceTime = moment.tz(
  attendanceRecord.timestamp,
  tongPlace.timeZoneLocale
);
```

## Data Consistency Patterns

### 1. Enum Value Validation
```typescript
// 런타임 enum 검증
function isValidTongPlaceState(value: string): value is TongPlaceStateType {
  return Object.values(TongPlaceStateEnum).includes(value as TongPlaceStateType);
}
```

### 2. Migration Safety
```typescript
// enum 값 변경 시 데이터 마이그레이션
ALTER TABLE tong_places 
MODIFY COLUMN constructionType 
ENUM('ARCHITECTURE', 'CIVIL_ENGINEERING', 'PLANT', 'ETC', 'NEW_TYPE');
```

### 3. Default Value Management
```typescript
// 안전한 기본값 설정
@Column({ 
  nullable: false, 
  default: TongPlaceStateEnum.NOT_STARTED 
})
state: TongPlaceStateType;

@Column({ 
  nullable: false, 
  default: TIME_ZONE['Asia/Seoul'] 
})
timeZoneLocale: TIME_ZONE;
```

## Performance Considerations

### 1. Index Strategy
```sql
-- 상태별 검색 최적화
CREATE INDEX idx_tong_places_state ON tong_places(state);

-- 복합 인덱스로 필터링 성능 향상
CREATE INDEX idx_tong_places_industry_type 
ON tong_places(industryClassification, constructionType);
```

### 2. Query Optimization
```typescript
// enum 기반 효율적인 쿼리
const activeWorkplaces = await tongPlaceRepository.find({
  where: {
    state: In([
      TongPlaceStateEnum.IN_OPERATION,
      TongPlaceStateEnum.STOPPED
    ])
  }
});
```

### 3. Caching Strategy
```typescript
// enum 기반 캐시 키 생성
const cacheKey = `workplace_${industryClassification}_${constructionType}`;
const cachedTemplate = await redisClient.get(cacheKey);
```

## Error Handling

### 1. Invalid Enum Values
```typescript
// enum 검증 실패 시 명확한 오류 메시지
if (!Object.values(TONG_PLACE_TYPE).includes(constructionType)) {
  throw new BadRequestException({
    message: `Invalid construction type: ${constructionType}. Valid values: ${Object.values(TONG_PLACE_TYPE).join(', ')}`
  });
}
```

### 2. State Transition Validation
```typescript
// 잘못된 상태 전이 방지
const validTransitions = {
  [TongPlaceStateEnum.NOT_STARTED]: [TongPlaceStateEnum.IN_OPERATION, TongPlaceStateEnum.STOPPED],
  [TongPlaceStateEnum.IN_OPERATION]: [TongPlaceStateEnum.COMPLETED, TongPlaceStateEnum.STOPPED],
  [TongPlaceStateEnum.STOPPED]: [TongPlaceStateEnum.IN_OPERATION, TongPlaceStateEnum.COMPLETED],
  [TongPlaceStateEnum.COMPLETED]: [], // 최종 상태
};

if (!validTransitions[currentState].includes(newState)) {
  throw new BadRequestException({
    message: `Invalid state transition from ${currentState} to ${newState}`
  });
}
```

## Development Guidelines

### 1. New Enum Addition
```typescript
// 새로운 enum 추가 시 패턴
export enum NEW_TONG_PLACE_ENUM {
  VALUE_ONE = 'VALUE_ONE',
  VALUE_TWO = 'VALUE_TWO',
  VALUE_THREE = 'VALUE_THREE',
}
```

### 2. Enum Modification Best Practices
1. **기존 값 유지**: 하위 호환성 보장
2. **새 값 추가**: 기존 값 뒤에 추가
3. **마이그레이션 스크립트**: 데이터베이스 제약조건 업데이트
4. **문서 업데이트**: API 문서 및 주석 갱신

### 3. Documentation Standards
```typescript
// Swagger 문서화 표준
@ApiProperty({
  description: `설명 + ${generateGFMTable([
    ['키', '설명'],
    [ENUM.VALUE1, '설명1'],
    [ENUM.VALUE2, '설명2'],
  ])}`,
  enum: ENUM,
  example: ENUM.VALUE1,
})
```

## Reconstruction Guidelines

### 1. Enum Value Extension
1. 기존 enum에 새 값 추가
2. 데이터베이스 제약조건 업데이트
3. 관련 DTO 및 검증 로직 확인
4. API 문서 업데이트
5. 테스트 케이스 추가

### 2. New Enum Creation
1. 비즈니스 요구사항 분석
2. 적절한 네이밍 규칙 적용
3. 기본값 및 검증 규칙 정의
4. 관련 엔티티 및 DTO 업데이트
5. 문서화 및 테스트

### 3. State Machine Enhancement
1. 상태 전이 다이어그램 작성
2. 비즈니스 규칙 검증 로직 구현
3. 자동 상태 변경 로직 최적화
4. 상태별 권한 제어 로직 업데이트

### 4. Performance Optimization
1. enum 기반 인덱스 전략 검토
2. 쿼리 패턴 최적화
3. 캐싱 전략 적용
4. 대량 데이터 처리 최적화

이 TongPlace enum 컬렉션은 시스템의 데이터 무결성과 비즈니스 규칙 준수를 보장하는 핵심 구성 요소로, 확장성과 유지보수성을 고려한 체계적인 설계를 보여줍니다.