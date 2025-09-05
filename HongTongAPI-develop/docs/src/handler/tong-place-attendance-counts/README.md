# Tong Place Attendance Counts 모듈 분석

## 개요

`tong-place-attendance-counts` 모듈은 현장별 일일 출근 통계 집계를 담당하는 P1(Major Business Domain) 모듈입니다. 현장의 일별 출근 현황을 다양한 카테고리(역할별, 연령별, 출퇴근 상태별)로 분류하여 실시간 통계를 제공하고 관리하는 핵심 비즈니스 로직을 포함합니다.

## 모듈 구조

```
tong-place-attendance-counts/
├── constants/
│   └── tong-place-attendance-count.default-select.ts   # 조회 필드 정의
├── entities/
│   └── tong-place-attendance-count.entity.ts           # TypeORM 엔티티 정의
├── tong-place-attendance-counts.controller.ts          # REST API 엔드포인트
├── tong-place-attendance-counts.module.ts              # NestJS 모듈 정의
├── tong-place-attendance-counts.provider.ts            # 데이터베이스 프로바이더
├── tong-place-attendance-counts.service.ts             # 비즈니스 로직
├── tong-place-attendance-counts.controller.spec.ts     # 컨트롤러 테스트
└── tong-place-attendance-counts.service.spec.ts        # 서비스 테스트
```

## 핵심 기능

### 1. 일일 출근 통계 관리
- **카테고리별 카운팅**: 역할별, 연령별, 출퇴근 상태별 분류
- **실시간 집계**: 출근/퇴근 이벤트 발생 시 즉시 반영
- **증감 연산**: 원자적 증가/감소 연산으로 동시성 보장
- **기간별 조회**: 날짜 범위 기반 통계 조회

### 2. 다차원 통계 분류
- **역할별 분류**:
  - `administratorCounting`: 관리자 (OWNER, CO_OWNER, MANAGER)
  - `commonMemberCounting`: 일반 근로자 (COMMON_MEMBER)
- **연령별 분류**:
  - `elderlyAdministratorCounting`: 고령 관리자
  - `elderlyCommonMemberCounting`: 고령 근로자
- **출근 상태별 분류**:
  - `firstAttendanceAdministratorCounting`: 신규 관리자 출근
  - `firstAttendanceCommonMemberCounting`: 신규 근로자 출근
- **퇴근 상태별 분류**:
  - `leaveWorkAdministratorCounting`: 관리자 퇴근
  - `leaveWorkCommonMemberCounting`: 근로자 퇴근
  - `leaveWorkAdministratorAccidentCounting`: 관리자 사고 퇴근
  - `leaveWorkCommonMemberAccidentCounting`: 근로자 사고 퇴근

### 3. 고급 집계 연산
- **합계 계산**: 기간별 총 출근자 수
- **비율 계산**: 퇴근율 등 비율 지표
- **시간대 관리**: UTC와 로컬 시간 동시 지원

## 데이터 모델

### Entity 구조 (tong-place-attendance-count.entity.ts)
```typescript
@Entity()
export class TongPlaceAttendanceCount extends HongTongAttendanceCountEntity {
  // 복합 Primary Key
  @ManyToOne(() => TongPlace, { onDelete: 'CASCADE' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace;
  
  // targetDay는 HongTongAttendanceCountEntity에서 PrimaryColumn으로 정의됨
}
```

### 상속 구조 (HongTongAttendanceCountEntity)
```typescript
export abstract class HongTongAttendanceCountEntity extends RemoBaseWIthOutPKParanoidEntity {
  // 복합 Primary Key
  @PrimaryColumn({ type: 'timestamp', nullable: false })
  targetDay: Date;                               // 대상 날짜 (로컬 시간)
  
  @Column({ type: 'timestamp', nullable: false })
  targetDayUTC: Date;                           // 대상 날짜 (UTC)

  // 기본 카운팅
  @Column({ nullable: false, default: 0 })
  counting: number;                             // 총 출근자 수
  
  // 역할별 카운팅
  @Column({ nullable: false, default: 0 })
  administratorCounting: number;                // 관리자 출근 수
  
  @Column({ nullable: false, default: 0 })
  commonMemberCounting: number;                 // 일반 근로자 출근 수
  
  // 신규 출근 카운팅
  @Column({ nullable: false, default: 0 })
  firstAttendanceAdministratorCounting: number; // 신규 관리자 출근 수
  
  @Column({ nullable: false, default: 0 })
  firstAttendanceCommonMemberCounting: number;  // 신규 근로자 출근 수
  
  // 고령자 카운팅
  @Column({ nullable: false, default: 0 })
  elderlyAdministratorCounting: number;         // 고령 관리자 출근 수
  
  @Column({ nullable: false, default: 0 })
  elderlyCommonMemberCounting: number;          // 고령 근로자 출근 수
  
  // 퇴근 카운팅
  @Column({ nullable: false, default: 0 })
  leaveWorkCounting: number;                    // 총 퇴근자 수
  
  @Column({ nullable: false, default: 0 })
  leaveWorkAdministratorCounting: number;       // 관리자 퇴근 수
  
  @Column({ nullable: false, default: 0 })
  leaveWorkCommonMemberCounting: number;        // 근로자 퇴근 수
  
  // 사고 퇴근 카운팅
  @Column({ nullable: false, default: 0 })
  leaveWorkAdministratorAccidentCounting: number; // 관리자 사고 퇴근 수
  
  @Column({ nullable: false, default: 0 })
  leaveWorkCommonMemberAccidentCounting: number;  // 근로자 사고 퇴근 수
}
```

## API 엔드포인트

### GET /:tongPlaceUUID
**기간별 현장 출근 카운트 조회 API**

#### 권한 요구사항
- **인증**: JWT 토큰 필수
- **권한**: 다계층 역할 기반 접근 제어
  - Contractor: ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER (계층 강도: 0)
  - PartnerCompany: ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER (계층 강도: 1)
  - TongPlace: ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER (계층 강도: 2)

#### 가드 체인
1. `HealthStatusCheckGuard`: 시스템 상태 검증
2. `JWTUserGuard`: 사용자 인증
3. `EmergencySirenGuard`: 비상 상황 검증
4. `RoleGuard`: 역할 기반 권한 검증

#### 요청 파라미터
- **Path**: `tongPlaceUUID` (string) - 조회할 현장의 UUID
- **Query**: `GetAttendanceCountsWithRangeDto`
  - `startDate` (Date): 조회 시작 날짜
  - `endDate` (Date): 조회 종료 날짜
  - `page` (number, optional): 페이지 번호
  - `count` (number, optional): 페이지당 항목 수

#### 날짜 처리
```typescript
// 컨트롤러에서 날짜 범위 정규화
query.startDate = moment(query.startDate).startOf('day').toDate();
query.endDate = moment(query.endDate).endOf('day').toDate();
```

#### 응답
```typescript
{
  tongPlaceAttendanceCount: TongPlaceAttendanceCount[],
  count: number
}
```

## 서비스 메소드 분석

### 1. 기본 CRUD 메소드
```typescript
// 엔티티 생성
create(entityLike: DeepPartial<TongPlaceAttendanceCount>, queryRunner?: QueryRunner)

// 엔티티 저장
save(entity: TongPlaceAttendanceCount, queryRunner?: QueryRunner)

// 조회 메소드들
find(options: FindManyOptions, queryRunner?: QueryRunner)
findAndCount(options: FindManyOptions, queryRunner?: QueryRunner)
findOne(options: FindOneOptions, queryRunner?: QueryRunner)

// 삭제
remove(entity: TongPlaceAttendanceCount, queryRunner?: QueryRunner)
```

### 2. 비즈니스 로직 메소드

#### 통계 생성
```typescript
async createTongPlaceAttendanceCount(
  params: CreateTongPlaceAttendanceCountDto,
  queryRunner?: QueryRunner,
): Promise<TongPlaceAttendanceCount>
```
- 새로운 일일 통계 레코드 생성
- 시간대 정보 기반 로컬/UTC 날짜 설정
- TongPlace 관계 설정

#### 통계 조회
```typescript
async findOneTongPlaceAttendanceCount(
  params: FindTongPlaceAttendanceCountDto,
  queryRunner?: QueryRunner,
): Promise<TongPlaceAttendanceCount>
```
- 특정 날짜/현장의 통계 조회
- 동적 WHERE 조건 생성
- Primary Key 포함 필드 선택

#### 통계 업데이트 (3가지 방식)

**1. 일반 업데이트 (덧셈)**
```typescript
async updateTongPlaceAttendanceCount(
  params: UpdateTongPlaceAttendanceCountDto,
  queryRunner?: QueryRunner,
): Promise<TongPlaceAttendanceCount>
```
- 기존 값에 새 값을 더함
- 메모리와 DB 양쪽 업데이트
- 트랜잭션 지원

**2. 원자적 증가**
```typescript
async increaseTongPlaceAttendanceCount(
  params: UpdateTongPlaceAttendanceCountDto,
  queryRunner?: QueryRunner,
): Promise<TongPlaceAttendanceCount>
```
- SQL 레벨에서 원자적 증가 연산
- 동시성 보장
- QueryBuilder 사용

```typescript
// 핵심 로직
updateFields[key] = () => `${key} + 1`;

await this.createQueryBuilder(undefined, queryRunner)
  .update(TongPlaceAttendanceCount)
  .set(updateFields)
  .where('targetDay = :targetDay and tongPlace = :tongPlace', {
    targetDay: params.targetDay,
    tongPlace: tongPlaceAttendanceCount.tongPlace,
  })
  .execute();
```

**3. 원자적 감소**
```typescript
async decreaseTongPlaceAttendanceCount(
  params: UpdateTongPlaceAttendanceCountDto,
  queryRunner?: QueryRunner,
): Promise<TongPlaceAttendanceCount>
```
- SQL 레벨에서 원자적 감소 연산
- 출근 취소 시 사용
- 음수 방지 로직 필요

#### 기간별 조회
```typescript
async getTongPlaceAttendanceCountsWithRange(
  params: FindTongPlaceDto,
  query: GetAttendanceCountsWithRangeDto,
  queryRunner?: QueryRunner,
): Promise<{ tongPlaceAttendanceCount: TongPlaceAttendanceCount[]; count: number }>
```
- 날짜 범위 기반 조회
- 페이징 지원
- 내림차순 정렬 (최신순)

#### 집계 통계 계산
```typescript
async getSumofTongPlaceAttendanceCount(
  params: getSumofTongPlaceAttendanceDto,
  startDate: Date,
  endDate: Date,
  queryRunner?: QueryRunner,
): Promise<{
  totalSum: number;
  firstAttendance: number;
  leaveWorkRate: number;
}>
```
- 기간별 합계 계산
- 신규 출근자 합계
- 퇴근율 계산
- Raw SQL 쿼리 사용

```typescript
// 집계 쿼리 예시
const result = await queryBuilder
  .select([
    'SUM(tong_place_attendance_count.counting) AS totalSum',
    'SUM(tong_place_attendance_count.firstAttendanceAdministratorCounting + tong_place_attendance_count.firstAttendanceCommonMemberCounting) AS firstAttendance',
    'SUM(tong_place_attendance_count.leaveWorkCounting) AS leaveWorkSum',
  ])
  .where('tong_place_attendance_count.tongPlaceUUID = :tongPlaceUUID')
  .andWhere('tong_place_attendance_count.targetDay BETWEEN :startDate AND :endDate')
  .getRawOne();

// 퇴근율 계산
const leaveWorkRate = (Number(result.leaveWorkSum) / Number(result.totalSum)) * 100;
```

## 시간대 관리

### 1. 이중 날짜 저장
```typescript
// 현장 시간대 기반 로컬 날짜
const targetDay = moment
  .tz(params.targetDay, tongPlace.timeZoneLocale)
  .startOf('day')
  .toDate();

// UTC 기준 날짜 (검색 최적화용)
const targetDayUTC = moment(params.targetDay)
  .startOf('day')
  .toDate();
```

### 2. 날짜 기반 조회 최적화
```typescript
// UTC 날짜를 사용한 범위 조회 (인덱스 최적화)
where: {
  targetDayUTC: And(
    MoreThanOrEqual(query.startDate),
    LessThan(query.endDate),
  ),
  tongPlace: params.tongPlaceUUID,
}
```

## 통계 업데이트 패턴

### 1. 출근 시 통계 업데이트
```typescript
// 새로운 출근 기록 생성 시
const updateParams = new UpdateTongPlaceAttendanceCountDto({
  targetDay: attendanceDate,
  tongPlaceUUID: tongPlaceUUID,
  counting: 1,                           // 총 출근자 수 +1
  administratorCounting: isAdmin ? 1 : 0, // 관리자면 +1
  commonMemberCounting: isAdmin ? 0 : 1,  // 일반 근로자면 +1
  firstAttendanceAdministratorCounting: isFirstAttendance && isAdmin ? 1 : 0,
  firstAttendanceCommonMemberCounting: isFirstAttendance && !isAdmin ? 1 : 0,
  elderlyAdministratorCounting: isElderly && isAdmin ? 1 : 0,
  elderlyCommonMemberCounting: isElderly && !isAdmin ? 1 : 0,
});

await this.increaseTongPlaceAttendanceCount(updateParams, queryRunner);
```

### 2. 퇴근 시 통계 업데이트
```typescript
// 퇴근 처리 시
const leaveUpdateParams = new UpdateTongPlaceAttendanceCountDto({
  targetDay: attendanceDate,
  tongPlaceUUID: tongPlaceUUID,
  leaveWorkCounting: 1,                  // 총 퇴근자 수 +1
  leaveWorkAdministratorCounting: isAdmin ? 1 : 0,
  leaveWorkCommonMemberCounting: isAdmin ? 0 : 1,
  leaveWorkAdministratorAccidentCounting: hasAccident && isAdmin ? 1 : 0,
  leaveWorkCommonMemberAccidentCounting: hasAccident && !isAdmin ? 1 : 0,
});

await this.increaseTongPlaceAttendanceCount(leaveUpdateParams, queryRunner);
```

### 3. 출근 취소 시 통계 복원
```typescript
// 출근 기록 삭제 시 통계 감소
const decreaseParams = new UpdateTongPlaceAttendanceCountDto({
  targetDay: attendanceDate,
  tongPlaceUUID: tongPlaceUUID,
  counting: 1,                           // 총 출근자 수 -1
  administratorCounting: isAdmin ? 1 : 0,
  commonMemberCounting: isAdmin ? 0 : 1,
  // ... 해당하는 카테고리 -1
});

await this.decreaseTongPlaceAttendanceCount(decreaseParams, queryRunner);
```

## 성능 최적화

### 1. 선택적 필드 조회
```typescript
export const TongPlaceAttendanceCountDefaultSelect = {
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  targetDay: true,
  targetDayUTC: true,
  counting: true,
  administratorCounting: true,
  commonMemberCounting: true,
  firstAttendanceAdministratorCounting: true,
  firstAttendanceCommonMemberCounting: true,
  elderlyAdministratorCounting: true,
  elderlyCommonMemberCounting: true,
  leaveWorkCounting: true,
  leaveWorkAdministratorCounting: true,
  leaveWorkCommonMemberCounting: true,
  leaveWorkAdministratorAccidentCounting: true,
  leaveWorkCommonMemberAccidentCounting: true,
};
```

### 2. 인덱스 전략
- **복합 Primary Key**: (targetDay, tongPlaceUUID)
- **검색 최적화**: targetDayUTC 인덱스
- **정렬 최적화**: targetDay DESC 인덱스

### 3. 원자적 연산
```typescript
// 동시성 안전한 카운터 업데이트
updateFields[key] = () => `${key} + 1`;  // SQL 레벨 원자적 연산
```

### 4. 배치 처리 지원
```typescript
// 배열 기반 생성/저장 지원
if (Array.isArray(tongPlaceAttendanceCountEntityLike)) {
  return queryRunner.manager.create(TongPlaceAttendanceCount, entityLike);
}
```

## 트랜잭션 관리

### 1. 트랜잭션 통합
```typescript
return executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    return await this.tongPlaceAttendanceCountsService.getTongPlaceAttendanceCountsWithRange(
      params,
      query,
      queryRunner,
    );
  },
  getSerializedErrorHandler(this.logger)
);
```

### 2. 모든 메소드 트랜잭션 지원
- 모든 데이터베이스 연산 메소드가 `queryRunner` 파라미터 지원
- 외부 트랜잭션과 통합 가능
- 일관성 보장

## 에러 처리

### 1. 리소스 부재 처리
```typescript
if (!tongPlaceAttendanceCount) {
  throw new NotFoundException({
    message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place attendance count.`,
  });
}
```

### 2. 데이터 유효성 검증
```typescript
// 숫자 값 검증
if (value !== null && value !== undefined && !isNaN(value)) {
  updateFields[key] = tongPlaceAttendanceCount[key] + value;
}
```

### 3. 표준화된 에러 응답
- `BadRequestResponse`: 잘못된 요청
- `UnAuthorizationResponse`: 인증 실패
- `ForbiddenRequestResponse`: 권한 부족
- `InternalServerRequestResponse`: 서버 오류
- `ServiceUnavailableResponse`: 서비스 장애

## 의존성 분석

### 직접 의존성
- **TongPlaces**: 현장 정보 및 시간대 관리
- **AttendanceAccidents**: 사고 관련 통계 처리

### 인프라 의존성
- **DataSource**: TypeORM 데이터베이스 연결
- **RemoLogger**: 구조화된 로깅 시스템
- **moment-timezone**: 시간대 처리

### 역 의존성 (이 모듈을 사용하는 모듈들)
- **attendance-counts**: 상위 레벨 출근 통계
- **tong-place-attendances**: 출근 기록 생성 시 통계 업데이트
- **dashboard/analytics**: 대시보드 통계 표시

## 비즈니스 규칙

### 1. 통계 카테고리 분류 규칙
```typescript
// 역할 기반 분류
const isAdmin = ['OWNER', 'CO_OWNER', 'MANAGER'].includes(userRole);
const isCommonMember = userRole === 'COMMON_MEMBER';

// 연령 기반 분류 (65세 이상)
const isElderly = calculateAge(user.birthDate) >= 65;

// 신규 출근 여부
const isFirstAttendance = attendance.isFirstAttendance;

// 사고 여부
const hasAccident = attendance.attendanceAccident !== null;
```

### 2. 날짜 처리 규칙
- **로컬 날짜**: 현장 시간대 기준 (표시용)
- **UTC 날짜**: 검색 및 정렬 최적화용
- **범위 조회**: UTC 기준으로 수행

### 3. 동시성 제어
- **원자적 연산**: SQL 레벨에서 카운터 증감
- **트랜잭션 격리**: 일관성 보장
- **락 프리**: 데드락 방지

## 통합 패턴

### 1. 출근 관리 시스템과의 통합
```
TongPlaceAttendances (출근 기록)
        ↓ 이벤트
TongPlaceAttendanceCounts (통계 집계)
        ↓ 조회
Dashboard/Analytics (통계 표시)
```

### 2. 실시간 통계 업데이트 플로우
```
1. 출근 기록 생성 → 2. 통계 증가 → 3. 대시보드 반영
4. 퇴근 처리    → 5. 통계 증가 → 6. 대시보드 반영
7. 기록 삭제    → 8. 통계 감소 → 9. 대시보드 반영
```

## 보안 고려사항

### 1. 접근 제어
- 현장별 접근 권한 확인
- 계층적 권한 구조 (TongPlace > PartnerCompany > Contractor)
- 읽기 전용 통계 데이터

### 2. 데이터 무결성
- 복합 Primary Key로 중복 방지
- 외래키 제약으로 참조 무결성
- 트랜잭션으로 일관성 보장

### 3. 감사 추적
- 생성/수정/삭제 시간 추적
- Soft Delete 지원
- 로그 기반 변경 이력 추적

## 재구성 가이드라인

### 1. 모듈 재구성 시 고려사항
```typescript
@Module({
  controllers: [TongPlaceAttendanceCountsController],
  providers: [
    TongPlaceAttendanceCountsService,
    ...tongPlaceAttendanceCountsProviders,
    AttendanceAccidentsService, // 사고 관련 의존성
  ],
  imports: [
    RemoLoggerModule.register(new Logger(TongPlaceAttendanceCountsModule.name)),
  ],
  exports: [TongPlaceAttendanceCountsService], // 다른 모듈에서 사용
})
```

### 2. 데이터베이스 마이그레이션
- 테이블명: `tong_place_attendance_counts`
- 복합 Primary Key: (targetDay, tongPlaceUUID)
- 필수 인덱스:
  - `targetDayUTC` (검색 성능)
  - `targetDay DESC` (정렬 성능)
  - `tongPlaceUUID` (현장별 조회)
- 외래키 제약: `tongPlaceUUID` → `tong_places.uuid`

### 3. 성능 튜닝
```sql
-- 복합 인덱스 예시
CREATE INDEX idx_tong_place_attendance_count_search 
ON tong_place_attendance_counts (tongPlaceUUID, targetDayUTC);

-- 집계 쿼리 최적화용 인덱스
CREATE INDEX idx_tong_place_attendance_count_aggregate 
ON tong_place_attendance_counts (tongPlaceUUID, targetDay DESC);
```

## 성능 지표 및 모니터링

### 1. 성능 목표
- **통계 조회**: < 100ms (페이징 포함)
- **통계 업데이트**: < 50ms (원자적 연산)
- **집계 계산**: < 200ms (기간별 합계)
- **대량 업데이트**: < 1초 (100건 동시)

### 2. 모니터링 포인트
- **비즈니스 메트릭**:
  - 일일 통계 레코드 생성 수
  - 통계 업데이트 빈도
  - 집계 쿼리 응답 시간
  - 데이터 정합성 검증

- **기술 메트릭**:
  - 데이터베이스 쿼리 성능
  - 동시성 제어 효율성
  - 메모리 사용량
  - 인덱스 활용률

### 3. 알림 설정
- 통계 업데이트 실패율 > 0.1%
- 집계 쿼리 지연 > 500ms
- 데이터 불일치 발견
- 데이터베이스 연결 풀 고갈

## 확장 고려사항

### 1. 새로운 통계 카테고리 추가
```typescript
// 새 필드 추가 시 패턴
@Column({ nullable: false, default: 0 })
newCategoryCounting: number;

// 업데이트 로직에 추가
updateFields['newCategoryCounting'] = () => `newCategoryCounting + 1`;
```

### 2. 실시간 대시보드 연동
- WebSocket을 통한 실시간 통계 전송
- Redis Pub/Sub을 통한 이벤트 브로드캐스트
- 클라이언트 사이드 캐싱

### 3. 데이터 웨어하우스 연동
- ETL 프로세스를 통한 데이터 추출
- 장기 보관 및 분석용 데이터 이관
- OLAP 큐브 생성

---

*이 문서는 tong-place-attendance-counts 모듈의 P1 레벨 분석으로, 현장통 시스템의 핵심 통계 관리 기능을 상세히 문서화했습니다. 이 모듈은 실시간 출근 통계를 통해 현장 관리자들이 효율적으로 현장 상황을 파악할 수 있게 하는 중요한 역할을 합니다.*