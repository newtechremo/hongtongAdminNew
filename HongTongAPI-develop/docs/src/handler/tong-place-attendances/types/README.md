# TongPlace Attendances Types Documentation

## 📍 Module Location
`./src/handler/tong-place-attendances/types/`

## 🎯 Purpose and Overview
현장(TongPlace) 출석 관련 TypeScript 타입 정의를 제공하는 모듈입니다. 현장 출석 집계 및 통계 기능에서 사용되는 데이터 타입을 정의합니다.

## 📁 Module Structure
```
types/
└── aggregate-type.ts        # 출석 집계 결과 타입 정의
```

## 🏗️ Technical Architecture

### Component Classification
- **Type**: P1 (Core Business Functionality)
- **Domain**: 현장 출석 관리 (TongPlace Attendance)
- **Layer**: Type Definition Layer
- **Framework**: TypeScript 타입 시스템

### Dependencies
- **Internal**: 없음 (순수 타입 정의)
- **External**: 없음
- **Database**: 없음 (타입 정의만)

## 📊 Core Type Definitions

### GetTongPlaceAttendanceCountInRangeWithUserUUIDListResultType
특정 기간 내 사용자별 현장 출석 횟수 집계 결과를 나타내는 타입입니다.

```typescript
export type GetTongPlaceAttendanceCountInRangeWithUserUUIDListResultType = {
  userUUID: string;    // 사용자 고유 식별자
  total: number;       // 총 출석 횟수
};
```

#### 사용 목적
- 특정 기간 동안의 사용자별 출석 통계 제공
- 출석 집계 쿼리 결과 타입 안정성 보장
- 현장별 근로자 출석 현황 분석

#### 비즈니스 컨텍스트
- **현장 관리자**: 근로자별 출석 현황 모니터링
- **HR 관리**: 근태 관리 및 급여 계산 기초 데이터
- **보고서 생성**: 출석 통계 리포트 작성

## 🔗 Integration Points

### Service Layer Integration
이 타입은 다음 서비스에서 활용됩니다:
- `TongPlaceAttendancesService`: 현장 출석 서비스의 집계 메소드
- `AttendanceCountsService`: 출석 통계 서비스
- `ReportsService`: 보고서 생성 서비스 (추정)

### Database Query Integration
집계 쿼리 결과 매핑에 사용:
```typescript
// 사용 예시 (추정)
const attendanceCounts = await repository
  .createQueryBuilder('attendance')
  .select(['attendance.userUUID', 'COUNT(*) as total'])
  .groupBy('attendance.userUUID')
  .getRawMany<GetTongPlaceAttendanceCountInRangeWithUserUUIDListResultType>();
```

## 📈 Business Logic and Rules

### Type Safety Benefits
1. **컴파일 타임 검증**: 집계 결과 구조 보장
2. **API 응답 일관성**: 클라이언트-서버 간 타입 안정성
3. **개발자 경험**: IDE 자동완성 및 타입 힌트 제공

### Data Consistency
- `userUUID`: UUID v4 형식의 사용자 식별자
- `total`: 음이 아닌 정수값의 출석 횟수

## 🔧 Technical Specifications

### TypeScript Configuration
- **Target**: ES2020+
- **Strict Mode**: 활성화
- **Type Checking**: Strict

### Naming Convention
- **Type Names**: PascalCase with descriptive suffixes
- **Properties**: camelCase
- **Pattern**: `Get{Resource}{Action}ResultType`

### Performance Considerations
- **Memory**: 최소한의 메모리 사용 (primitive types only)
- **Serialization**: JSON 직렬화 최적화
- **Network**: 경량 타입 구조

## 🛠️ Reconstruction Guidelines

### Type Definition Standards
새로운 집계 타입 추가 시 다음 패턴을 따르세요:

```typescript
// 패턴: Get{Resource}{Metric}ResultType
export type GetResourceMetricResultType = {
  resourceId: string;     // 리소스 식별자
  metricValue: number;    // 집계값
  // 추가 필드들...
};
```

### Extension Guidelines
타입 확장 시 고려사항:
1. **하위 호환성**: 기존 필드 제거 금지
2. **선택적 필드**: 새 필드는 optional로 추가
3. **문서화**: JSDoc 주석으로 용도 명시

```typescript
export type ExtendedAttendanceCountResultType = 
  GetTongPlaceAttendanceCountInRangeWithUserUUIDListResultType & {
    averageWorkingHours?: number;  // 새 필드는 optional
    /** @description 첫 출석 여부 */
    isFirstAttendance?: boolean;
  };
```

### Testing Considerations
타입 테스트 방법:
```typescript
// 타입 테스트 예시
describe('Attendance Types', () => {
  it('should match expected structure', () => {
    const result: GetTongPlaceAttendanceCountInRangeWithUserUUIDListResultType = {
      userUUID: 'test-uuid',
      total: 5
    };
    
    expect(typeof result.userUUID).toBe('string');
    expect(typeof result.total).toBe('number');
  });
});
```

## 📝 Domain Terminology

### 현장통 도메인 용어
- **현장 (TongPlace)**: 건설/작업 현장
- **출석 (Attendance)**: 출근/퇴근 기록
- **집계 (Aggregate)**: 통계 및 카운팅 결과
- **사용자 (User)**: 시스템 사용자 (근로자, 관리자 등)

### 기술 용어
- **UUID**: Universally Unique Identifier
- **ResultType**: 함수/쿼리 결과 타입 접미사
- **Count**: 횟수/카운팅 관련 메트릭

## 🚀 Future Enhancements

### 확장 가능한 영역
1. **상세 집계**: 시간대별, 직종별 세분화 집계
2. **복합 타입**: 여러 리소스 통합 집계 타입
3. **메타데이터**: 집계 시점, 기준 등 부가 정보

### 성능 최적화
1. **타입 유니온**: 공통 패턴의 유니온 타입화
2. **제네릭**: 재사용 가능한 제네릭 타입 도입
3. **인덱싱**: 타입 인덱싱을 통한 성능 향상

---

*이 문서는 현장통 시스템의 출석 관련 타입 정의를 설명합니다. 타입 안정성과 개발자 경험 향상을 위해 지속적으로 업데이트됩니다.*