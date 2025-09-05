# TongPlace Attendance Counts Constants Documentation

## 📍 Module Location
`./src/handler/tong-place-attendance-counts/constants/`

## 🎯 Purpose and Overview
현장(TongPlace) 출석 통계(Attendance Counts) 엔티티의 기본 조회 필드를 정의하는 상수 모듈입니다. TypeORM의 `FindOptionsSelect`를 활용하여 데이터베이스 조회 시 필요한 필드만 선택적으로 가져오는 성능 최적화를 제공합니다.

## 📁 Module Structure
```
constants/
└── tong-place-attendance-count.default-select.ts    # 기본 조회 필드 정의
```

## 🏗️ Technical Architecture

### Component Classification
- **Type**: P1 (Core Business Functionality)
- **Domain**: 현장 출석 통계 (TongPlace Attendance Counts)
- **Layer**: Data Access Layer - Query Optimization
- **Framework**: TypeORM FindOptionsSelect

### Dependencies
```typescript
// 주요 의존성
- typeorm (FindOptionsSelect)

// 내부 의존성  
- ../entities/tong-place-attendance-count.entity
```

## 📊 Core Constants

### TongPlaceAttendanceCountDefaultSelect
현장 출석 통계 엔티티의 기본 조회 필드를 정의합니다.

```typescript
export const TongPlaceAttendanceCountDefaultSelect: FindOptionsSelect<TongPlaceAttendanceCount> = {
  // 기본 메타데이터
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  
  // 날짜 정보
  targetDay: true,          // 대상 날짜 (로컬 시간)
  targetDayUTC: true,       // 대상 날짜 (UTC 시간)
  
  // 기본 통계
  counting: true,           // 총 출석 횟수
  
  // 역할별 통계
  administratorCounting: true,        // 관리자 출석 횟수
  commonMemberCounting: true,         // 일반 근로자 출석 횟수
  
  // 첫 출석 통계
  firstAttendanceAdministratorCounting: true,    // 관리자 첫 출석 횟수
  firstAttendanceCommonMemberCounting: true,     // 일반 근로자 첫 출석 횟수
  
  // 고령자 통계
  elderlyAdministratorCounting: true,      // 고령자 관리자 출석 횟수
  elderlyCommonMemberCounting: true,       // 고령자 일반 근로자 출석 횟수
  
  // 퇴근 관련 통계
  leaveWorkCounting: true,                     // 총 퇴근 횟수
  leaveWorkAdministratorCounting: true,        // 관리자 퇴근 횟수
  leaveWorkCommonMemberCounting: true,         // 일반 근로자 퇴근 횟수
  
  // 사고 관련 퇴근 통계
  leaveWorkAdministratorAccidentCounting: true,     // 관리자 사고 관련 퇴근 횟수
  leaveWorkCommonMemberAccidentCounting: true,      // 일반 근로자 사고 관련 퇴근 횟수
};
```

### TongPlaceAttendanceCountWithPK
기본 조회 필드에 Primary Key 관계 정보를 포함한 확장 버전입니다.

```typescript
export const TongPlaceAttendanceCountWithPK: FindOptionsSelect<TongPlaceAttendanceCount> = {
  ...TongPlaceAttendanceCountDefaultSelect,
  tongPlace: true,    // 현장 관계 정보 포함
};
```

## 📈 Business Logic and Rules

### 통계 분류 체계

#### 1. 역할별 분류
- **관리자 (Administrator)**: OWNER, CO_OWNER, MANAGER 역할
- **일반 근로자 (Common Member)**: COMMON_MEMBER 역할

#### 2. 출석 유형별 분류
- **일반 출석**: 기본 출석 카운팅
- **첫 출석**: 해당 현장에서의 첫 번째 출석
- **고령자 출석**: 만 50세 이상 근로자의 출석

#### 3. 퇴근 상태별 분류
- **정상 퇴근**: 일반적인 퇴근 처리
- **사고 관련 퇴근**: 안전사고로 인한 조기 퇴근

### 시간대 관리
- **targetDay**: 현지 시간 기준 날짜 (한국 시간)
- **targetDayUTC**: UTC 기준 날짜
- **시간대 변환**: 글로벌 서비스를 위한 다중 시간대 지원

## 🔗 Integration Points

### Repository Layer Integration
```typescript
// 사용 예시 - 기본 조회
const attendanceCounts = await repository.find({
  select: TongPlaceAttendanceCountDefaultSelect,
  where: { targetDay: specificDate }
});

// 사용 예시 - 현장 정보 포함 조회
const attendanceCountsWithTongPlace = await repository.find({
  select: TongPlaceAttendanceCountWithPK,
  relations: ['tongPlace'],
  where: { targetDay: specificDate }
});
```

### Service Layer Integration
이 상수들은 다음 서비스에서 활용됩니다:
- `TongPlaceAttendanceCountsService`: 출석 통계 서비스
- `AttendanceCountsService`: 통합 출석 통계 서비스
- `ReportsService`: 리포트 생성 서비스
- `DashboardService`: 대시보드 통계 서비스

### API Response Optimization
```typescript
// 최적화된 API 응답
@Get('/daily-stats')
async getDailyStats(@Query() query: GetDailyStatsDto) {
  return await this.service.findWithSelect(
    TongPlaceAttendanceCountDefaultSelect,
    query
  );
}
```

## 🔧 Technical Specifications

### TypeORM FindOptionsSelect Pattern
```typescript
// 기본 패턴
export const EntityDefaultSelect: FindOptionsSelect<Entity> = {
  field1: true,    // 포함할 필드
  field2: true,    // 포함할 필드
  // field3는 제외됨 (false 또는 생략)
};
```

### Performance Benefits
1. **네트워크 최적화**: 필요한 필드만 조회하여 데이터 전송량 감소
2. **메모리 효율성**: 불필요한 데이터 로딩 방지
3. **쿼리 성능**: 선택적 필드 조회로 DB 부하 감소
4. **대역폭 절약**: 특히 대용량 통계 데이터 조회 시 효과적

### Security Considerations
- **필드 숨김**: 민감한 정보 필드 자동 제외
- **접근 제어**: 권한별 다른 Select 상수 사용 가능
- **데이터 최소화**: GDPR 등 개인정보보호 규정 준수

## 📊 Metrics and Statistics Fields

### 핵심 지표 설명

#### 기본 카운팅 지표
- `counting`: 전체 출석 횟수 (일일 기준)
- `administratorCounting`: 관리자급 출석 횟수
- `commonMemberCounting`: 일반 근로자 출석 횟수

#### 첫 출석 지표
- `firstAttendanceAdministratorCounting`: 관리자의 해당 현장 첫 출석
- `firstAttendanceCommonMemberCounting`: 일반 근로자의 해당 현장 첫 출석

**비즈니스 목적**: 신규 인력 유입 현황 파악, 온보딩 효과 측정

#### 고령자 안전 지표
- `elderlyAdministratorCounting`: 고령자 관리자 출석 (만 50세 이상)
- `elderlyCommonMemberCounting`: 고령자 일반 근로자 출석

**비즈니스 목적**: 산업안전보건법상 고령자 안전관리 의무 이행

#### 퇴근 관리 지표
- `leaveWorkCounting`: 전체 퇴근 처리 횟수
- `leaveWorkAdministratorCounting`: 관리자 퇴근 횟수  
- `leaveWorkCommonMemberCounting`: 일반 근로자 퇴근 횟수

#### 안전사고 지표
- `leaveWorkAdministratorAccidentCounting`: 관리자 사고 관련 퇴근
- `leaveWorkCommonMemberAccidentCounting`: 일반 근로자 사고 관련 퇴근

**비즈니스 목적**: 현장 안전성 모니터링, 사고 패턴 분석

## 🛠️ Reconstruction Guidelines

### 새로운 Select 상수 추가
```typescript
// 패턴: {Purpose}{Entity}Select
export const CustomTongPlaceAttendanceCountSelect: FindOptionsSelect<TongPlaceAttendanceCount> = {
  ...TongPlaceAttendanceCountDefaultSelect,
  
  // 추가 필드들
  customField1: true,
  customField2: true,
  
  // 관계 데이터 포함 시
  relationEntity: {
    field1: true,
    field2: true,
  },
};
```

### 조건부 Select 패턴
```typescript
// 권한별 다른 필드 조회
export const getAttendanceCountSelect = (userRole: USER_TYPE): FindOptionsSelect<TongPlaceAttendanceCount> => {
  const baseSelect = { ...TongPlaceAttendanceCountDefaultSelect };
  
  if (userRole === USER_TYPE.ADMIN) {
    return {
      ...baseSelect,
      // 관리자만 볼 수 있는 추가 필드
      internalNotes: true,
      sensitiveMetrics: true,
    };
  }
  
  return baseSelect;
};
```

### 최적화 가이드라인
1. **자주 사용되는 조합**: 별도 상수로 정의
2. **성능 중심**: 기본 select에는 필수 필드만 포함
3. **확장성**: 기존 select를 spread로 확장
4. **명명 규칙**: `{Entity}{Purpose}Select` 패턴 준수

### 테스트 전략
```typescript
describe('Select Constants', () => {
  it('should include all required fields', () => {
    const requiredFields = ['uuid', 'targetDay', 'counting'];
    const selectKeys = Object.keys(TongPlaceAttendanceCountDefaultSelect);
    
    requiredFields.forEach(field => {
      expect(selectKeys).toContain(field);
    });
  });
  
  it('should not include sensitive fields in default select', () => {
    const sensitiveFields = ['internalNotes', 'rawData'];
    const selectKeys = Object.keys(TongPlaceAttendanceCountDefaultSelect);
    
    sensitiveFields.forEach(field => {
      expect(selectKeys).not.toContain(field);
    });
  });
});
```

## 📝 Domain Terminology

### 현장통 도메인 용어
- **현장 출석 통계 (TongPlace Attendance Count)**: 현장별 일별 출석 집계 데이터
- **관리자 (Administrator)**: OWNER, CO_OWNER, MANAGER 역할의 사용자
- **일반 근로자 (Common Member)**: COMMON_MEMBER 역할의 사용자
- **고령자 (Elderly)**: 만 50세 이상의 근로자
- **첫 출석 (First Attendance)**: 해당 현장에서의 최초 출석

### 기술 용어
- **FindOptionsSelect**: TypeORM의 선택적 필드 조회 타입
- **Default Select**: 기본 조회 필드 집합
- **WithPK**: Primary Key 관계 정보 포함 버전

## 🚀 Future Enhancements

### 확장 가능한 영역
1. **역할별 Select**: 사용자 역할에 따른 동적 필드 선택
2. **지역별 Select**: 시간대별 다른 필드 조합
3. **성능별 Select**: 네트워크 상황에 따른 필드 최적화

### 모니터링 지표
1. **쿼리 성능**: Select 상수 사용 전후 성능 비교
2. **데이터 사용량**: 필드별 전송량 분석
3. **사용 패턴**: 어떤 Select 상수가 자주 사용되는지 추적

---

*이 문서는 현장통 시스템의 출석 통계 조회 최적화를 위한 상수 정의를 설명합니다. 효율적인 데이터 액세스와 성능 향상을 위해 지속적으로 개선됩니다.*