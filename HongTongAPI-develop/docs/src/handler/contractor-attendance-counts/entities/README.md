# Contractor Attendance Counts Entities

## 개요

개인 근로자(Contractor)의 일별 출석 통계를 관리하는 엔티티입니다. 현장별 근로자 출석 집계 데이터를 저장하여 관리자가 현장 운영 현황을 파악할 수 있도록 지원합니다.

## 아키텍처 위치

```
src/handler/contractor-attendance-counts/entities/
├── contractor-attendance-count.entity.ts  # 개인 근로자 출석 통계 엔티티
```

**우선순위**: P1 (핵심 비즈니스 기능)  
**도메인**: Attendance Management  
**레이어**: Entity Layer (데이터 모델)

## 핵심 구성 요소

### ContractorAttendanceCount Entity

**파일**: `contractor-attendance-count.entity.ts`  
**기본 클래스**: `HongTongAttendanceCountEntity`  
**목적**: 개인 근로자의 현장별 일별 출석 통계 데이터 관리

#### 주요 특징

1. **복합 기본 키 구조**
   - `contractorUUID`: 근로자 식별자
   - `tongPlaceUUID`: 현장 식별자
   - `targetDay`: 집계 대상 날짜 (상속받은 필드)

2. **관계형 데이터 연결**
   - `Contractor` 엔티티와 다대일 관계 (CASCADE 삭제)
   - `TongPlace` 엔티티와 다대일 관계

3. **계층적 상속 구조**
   - `HongTongAttendanceCountEntity` 상속으로 표준 출석 통계 필드 확보

#### 데이터 구조

```typescript
// 기본 키 (복합 키)
contractorUUID: string    // 근로자 UUID (PK)
tongPlaceUUID: string    // 현장 UUID (PK)  
targetDay: Date          // 집계 날짜 (PK, 상속받은 필드)

// 관계 데이터
contractor: Contractor   // 근로자 정보
tongPlace: TongPlace    // 현장 정보

// 통계 데이터 (상속받은 필드들)
counting: number                              // 총 출근 횟수
administratorCounting: number                 // 관리자 출근 횟수
commonMemberCounting: number                  // 일반 근로자 출근 횟수
firstAttendanceAdministratorCounting: number // 관리자 신규 출근 횟수
firstAttendanceCommonMemberCounting: number  // 근로자 신규 출근 횟수
elderlyAdministratorCounting: number         // 고령 관리자 출근 횟수
elderlyCommonMemberCounting: number          // 고령 근로자 출근 횟수
leaveWorkCounting: number                     // 총 퇴근 횟수
leaveWorkAdministratorCounting: number       // 관리자 퇴근 횟수
leaveWorkCommonMemberCounting: number        // 근로자 퇴근 횟수
leaveWorkAdministratorAccidentCounting: number // 관리자 사고 퇴근 횟수
leaveWorkCommonMemberAccidentCounting: number  // 근로자 사고 퇴근 횟수
```

## 기술적 구현

### TypeORM 어노테이션

```typescript
@Entity()                                    // JPA 엔티티 선언
@ManyToOne(..., { onDelete: 'CASCADE' })    // 근로자 삭제 시 통계도 함께 삭제
@JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
@PrimaryColumn({ name: 'contractorUUID', type: 'uuid' })  // UUID 타입 기본 키
```

### 관계 설정

1. **Contractor 관계**
   - 타입: `ManyToOne` (다대일)
   - 삭제 정책: `CASCADE` (근로자 삭제 시 통계 데이터도 삭제)
   - 조인: `contractorUUID` 필드

2. **TongPlace 관계**
   - 타입: `ManyToOne` (다대일)
   - 조인: `tongPlaceUUID` 필드

### 유니온 타입 지원

```typescript
contractor: Contractor | (Contractor & string) | string;
tongPlace: TongPlace | (TongPlace & string) | string;
```

- 엔티티 객체, 하이브리드 객체, 문자열 UUID 모두 지원
- TypeORM의 지연 로딩과 즉시 로딩 시나리오 모두 대응

## 비즈니스 로직

### 데이터 집계 규칙

1. **일별 집계**
   - 매일 자정 기준으로 하루 단위 통계 생성
   - UTC-0 기준 시간으로 정규화하여 저장

2. **역할별 분류**
   - **관리자**: OWNER, CO_OWNER, MANAGER 역할
   - **일반 근로자**: COMMON_MEMBER 역할

3. **특수 케이스**
   - **신규 출근**: 해당 현장 첫 출근자 집계
   - **고령자**: 나이 기준 고령 근로자 집계
   - **사고 퇴근**: 안전사고로 인한 조기 퇴근 집계

### 사용 시나리오

1. **관리자 대시보드**
   - 현장별 일일 출석 현황 조회
   - 근로자별 출석 패턴 분석

2. **통계 보고서**
   - 월별/주별 출석 통계 생성
   - 안전사고 발생률 분석

3. **알림 시스템**
   - 신규 근로자 출근 알림
   - 고령자 안전 관리 알림

## 연관 컴포넌트

### 상위 의존성
- `HongTongAttendanceCountEntity` (기본 클래스)
- `Contractor` (근로자 엔티티)
- `TongPlace` (현장 엔티티)

### 관련 모듈
- `contractor-attendances/` - 개별 출석 기록
- `attendance-counts/` - 전체 출석 통계
- `contractor-attendance-infos/` - 근로자 출석 정보

### 사용 패턴

```typescript
// 통계 조회 예시
const statistics = await repository.findOne({
  where: {
    contractorUUID: '123e4567-e89b-12d3-a456-426614174000',
    tongPlaceUUID: '987fcdeb-51a2-43d1-9012-34567890abcd',
    targetDay: new Date('2024-01-15')
  },
  relations: ['contractor', 'tongPlace']
});

// 일별 집계 생성 예시
const newCount = new ContractorAttendanceCount();
newCount.contractorUUID = contractorId;
newCount.tongPlaceUUID = tongPlaceId;
newCount.targetDay = today;
newCount.counting = 1;
newCount.commonMemberCounting = 1;
```

## 데이터베이스 스키마

### 테이블명
`contractor_attendance_counts`

### 인덱스 전략
- 기본 키: (`contractorUUID`, `tongPlaceUUID`, `targetDay`)
- 외래 키 인덱스: `contractorUUID`, `tongPlaceUUID`
- 검색용 인덱스: `targetDay`, `targetDayUTC`

### 저장소 최적화
- 파티셔닝: 날짜별 파티셔닝 고려
- 보관 정책: 구 데이터 아카이빙 정책 필요

## 확장 고려사항

### 성능 최적화
1. **집계 테이블 분리**: 월별/연별 집계 테이블 추가
2. **캐싱 전략**: Redis를 통한 실시간 통계 캐싱
3. **배치 처리**: 대량 데이터 집계를 위한 배치 작업

### 기능 확장
1. **세분화된 통계**: 시간대별, 직종별 통계 추가
2. **예측 분석**: 출석 패턴 기반 예측 기능
3. **실시간 모니터링**: WebSocket을 통한 실시간 통계 업데이트

## 트러블슈팅

### 일반적인 문제

1. **복합 키 관련 오류**
   - 모든 키 필드를 정확히 설정했는지 확인
   - TypeORM에서 복합 키 엔티티 조회 시 올바른 where 조건 사용

2. **관계 로딩 오류**
   - CASCADE 설정으로 인한 의도치 않은 데이터 삭제 주의
   - 지연 로딩 시 N+1 쿼리 문제 방지

3. **날짜 처리 오류**
   - UTC 시간과 로컬 시간 혼동 방지
   - 타임존 변환 시 정확한 기준점 설정

### 모니터링 포인트
- 일일 집계 작업 완료 여부
- 통계 데이터 정합성 검증
- 성능 저하 시점 분석

---

*이 문서는 현장통 프로젝트의 개인 근로자 출석 통계 엔티티에 대한 기술 문서입니다. 코드 수정이나 확장 시 이 문서를 함께 업데이트해 주세요.*