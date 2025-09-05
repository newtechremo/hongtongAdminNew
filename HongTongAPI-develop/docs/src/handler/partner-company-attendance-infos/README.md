# Partner Company Attendance Infos 모듈 분석

## 개요

`partner-company-attendance-infos` 모듈은 협력사 출근 정보 관리를 담당하는 P1(Major Business Domain) 모듈입니다. 협력사 소속 근로자들의 현장별 출근 현황, 직책, 팀 정보 등을 추적하고 관리하는 핵심 비즈니스 로직을 포함합니다.

## 모듈 구조

```
partner-company-attendance-infos/
├── constants/
│   ├── partner-company-attendance-info.default-select.ts    # 기본 조회 필드 정의
│   └── partner-company-attendance-info.relation-select.ts   # 관계 테이블 포함 조회 필드
├── entities/
│   └── partner-company-attendance-info.entity.ts           # TypeORM 엔티티 정의
├── partner-company-attendance-infos.controller.spec.ts     # 컨트롤러 테스트
├── partner-company-attendance-infos.controller.ts          # REST API 엔드포인트
├── partner-company-attendance-infos.module.ts              # NestJS 모듈 정의
├── partner-company-attendance-infos.provider.ts            # 데이터베이스 프로바이더
├── partner-company-attendance-infos.service.spec.ts        # 서비스 테스트
└── partner-company-attendance-infos.service.ts             # 비즈니스 로직
```

## 핵심 기능

### 1. 협력사 출근 정보 관리
- **생성**: 협력사 근로자의 첫 출근 시 정보 생성
- **조회**: 현장별/협력사별 출근 정보 조회
- **수정**: 직책, 팀, 승인 상태 등 업데이트
- **삭제/복구**: Soft Delete 기반 데이터 관리

### 2. 출근 승인 관리
- **일괄 승인**: 여러 출근 정보 동시 승인
- **개별 승인**: 단일 출근 정보 승인
- **승인 취소**: 출근 승인 상태 되돌리기

### 3. 역할 및 권한 관리
- **역할 업데이트**: 협력사 내 근로자 역할 변경
- **직책 관리**: JobTitle 연결 및 업데이트
- **팀 관리**: Team 연결 및 업데이트

## 데이터 모델

### Entity 구조 (partner-company-attendance-info.entity.ts)
```typescript
@Entity()
export class PartnerCompanyAttendanceInfo extends HongTongAttendanceInfoEntity {
  // 복합 Primary Key
  @Column({ name: 'userUUID', type: 'uuid', primary: true })
  userUUID: string;
  
  @Column({ name: 'partnerCompanyUUID', type: 'uuid', primary: true })
  partnerCompanyUUID: string;
  
  @Column({ name: 'tongPlaceUUID', type: 'uuid', primary: true })
  tongPlaceUUID: string;

  // 관계 설정
  @OneToOne(() => User)
  user: User;
  
  @OneToOne(() => PartnerCompany)
  partnerCompany: PartnerCompany;
  
  @OneToOne(() => TongPlace)
  tongPlace: TongPlace;
}
```

### 상속 구조
- **HongTongAttendanceInfoEntity**: 출근 정보 공통 필드 제공
  - `firstAttendanceTime`: 첫 출근 시간
  - `lastAttendanceTime`: 마지막 출근 시간
  - `affiliatedCompany`: 소속 회사
  - `attendanceApproved`: 출근 승인 여부
  - `isFirstAttendance`: 첫 출근 여부
  - `role`: 역할 정보
  - `team`: 팀 정보 (JobTitle 관계)
  - `jobTitle`: 직책 정보 (Team 관계)

## API 엔드포인트

### GET /:tongPlaceUUID
**협력사 출퇴근 내역 상세 조회 API**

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
- **Query**: `GetAttendanceInfoDefaultQueryDto`
  - `partnerCompanyUUID` (required): 협력사 UUID
  - `startDate`: 조회 시작 날짜
  - `endDate`: 조회 종료 날짜
  - 기타 페이징 및 필터링 옵션

#### 응답
```typescript
{
  partnerCompanyAttendanceInfo: TongPlaceAttendanceInfoWithAttendanceCountType[],
  count: number
}
```

## 서비스 메소드 분석

### 1. 생성 관련
```typescript
async createPartnerCompanyAttendanceInfo(
  params: CreatePartnerCompanyAttendanceInfoDto,
  queryRunner?: QueryRunner
): Promise<PartnerCompanyAttendanceInfo>
```
- 새로운 협력사 출근 정보 생성
- JobTitle, Team 관계 설정
- 트랜잭션 지원

### 2. 조회 관련
```typescript
async findOnePartnerCompanyAttendanceInfo(
  params: FindPartnerCompanyAttendanceInfoDto,
  withDeleted?: boolean,
  queryRunner?: QueryRunner
): Promise<PartnerCompanyAttendanceInfo>
```
- 단일 출근 정보 조회
- Soft Delete 상태 제어 가능
- 관계 테이블 포함 조회

### 3. 승인 관리
```typescript
// 일괄 승인
async updatePartnerCompanyAttendanceInfoApproveList(
  partnerCompanyAttendanceInfoUUIDList: string[],
  queryRunner?: QueryRunner
): Promise<number>

// 개별 승인
async updatePartnerCompanyAttendanceInfoApprove(
  updatePartnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo,
  queryRunner?: QueryRunner
): Promise<PartnerCompanyAttendanceInfo>

// 승인 취소
async rejectPartnerCompanyAttendanceInfoApprove(
  updatePartnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo,
  updatePartnerCompanyAttendance: PartnerCompanyAttendance,
  // ... 의존성 서비스들
): Promise<PartnerCompanyAttendanceInfo>
```

### 4. 업데이트 관련
```typescript
// 역할 업데이트
async updatePartnerCompanyAttendanceInfoRole(
  updatePartnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo,
  updateParams: UpdatePartnerCompanyAttendanceInfoDto,
  queryRunner?: QueryRunner
): Promise<PartnerCompanyAttendanceInfo>

// 일반 정보 업데이트
async updatePartnerCompanyAttendanceInfo(
  updatePartnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo,
  params: UpdateAttendanceInfoDefaultDto,
  queryRunner?: QueryRunner
): Promise<PartnerCompanyAttendanceInfo>
```

## 의존성 분석

### 직접 의존성
- **Users**: 사용자 정보 관리
- **PartnerCompanies**: 협력사 정보 관리
- **TongPlaces**: 현장 정보 관리
- **JobTitles**: 직책 정보 관리
- **Teams**: 팀 정보 관리

### 서비스 의존성
- **TongPlaceAttendanceInfosService**: 현장 출근 정보 서비스
- **TongPlaceAttendancesService**: 현장 출근 기록 서비스
- **PartnerCompanyAttendancesService**: 협력사 출근 기록 서비스

### 인프라 의존성
- **DataSource**: TypeORM 데이터베이스 연결
- **RemoLogger**: 구조화된 로깅 시스템
- **QueryRunner**: 트랜잭션 관리

## 비즈니스 로직 분석

### 1. 출근 승인 프로세스
```typescript
// 승인 취소 시 이전 출근 기록으로 복원
const beforeAttendance = await partnerCompanyAttendancesService
  .findBeforePartnerCompanyAttendanceByTargetDay(findDto, false, queryRunner);

if (beforeAttendance) {
  updatePartnerCompanyAttendanceInfo.lastAttendanceTime = beforeAttendance.attendanceTime;
  updatePartnerCompanyAttendanceInfo.attendanceApproved = beforeAttendance.attendanceApproved;
  updatePartnerCompanyAttendanceInfo.isFirstAttendance = beforeAttendance.isFirstAttendance;
  updatePartnerCompanyAttendanceInfo.role = beforeAttendance.role;
}
```

### 2. 출근 통계 집계
```typescript
// 컨트롤러에서 출근 정보와 통계를 조합
const userAttendanceCount = await this.tongPlaceAttendancesService
  .getTongPlaceAttendanceCountInRangeWithUserUUIDList(userUUIDList, params, query, queryRunner);

tongPlaceAttendanceInfo.forEach((item) => {
  const attendanceCount = userAttendanceCount.filter(
    (countItem) => countItem.userUUID === item.userUUID,
  )[0];
  Object.assign(item, {
    attendanceCount: attendanceCount ? Number(attendanceCount.total) : 0,
  });
});
```

### 3. 데이터 필터링
```typescript
// 출근 횟수가 0이 아닌 기록만 반환
const tongPlaceAttendanceInfoFilter = tongPlaceAttendanceInfo.filter(
  (item: any) => item.attendanceCount !== 0,
);
```

## 트랜잭션 관리

### 1. 이중 데이터베이스 트랜잭션
- **MySQL**: TypeORM QueryRunner 사용
- **MongoDB**: ClientSession 지원 (확장성 고려)

### 2. 트랜잭션 패턴
```typescript
return await executeQueryAndOperationWithTransaction(
  this.dataSource,
  async (queryRunner, session) => {
    // MySQL 트랜잭션 로직
    const result = await this.service.method(params, queryRunner);
    // MongoDB 트랜잭션 로직 (필요시)
    return result;
  },
  getSerializedErrorHandler(this.logger)
);
```

## 성능 최적화

### 1. 선택적 필드 조회
```typescript
// 기본 선택 필드
export const PartnerCompanyAttendanceInfoDefaultSelect = {
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  firstAttendanceTime: true,
  lastAttendanceTime: true,
  // ... 필수 필드만 선택
};

// 관계 포함 선택 필드
export const PartnerCompanyAttendanceInfoWithTeamAndJobTitleSelect = {
  ...PartnerCompanyAttendanceInfoDefaultSelect,
  team: TeamDefaultSelect,
  jobTitle: JobTitleDefaultSelect,
};
```

### 2. 배치 처리
```typescript
// IN 절을 사용한 대량 업데이트
{ uuid: In(partnerCompanyAttendanceInfoUUIDList) }
```

## 에러 처리

### 1. 입력 검증
```typescript
if (!query.partnerCompanyUUID) {
  throw new BadRequestException({
    message: `${BAD_REQUEST_RESPONSE_MESSAGE} partner company attendance info need partnerCompanyUUID.`,
  });
}
```

### 2. 표준화된 에러 응답
- `BadRequestResponse`: 잘못된 요청
- `UnAuthorizationResponse`: 인증 실패
- `ForbiddenRequestResponse`: 권한 부족
- `InternalServerRequestResponse`: 서버 오류
- `ServiceUnavailableResponse`: 서비스 장애

## 보안 고려사항

### 1. 다계층 권한 검증
- **계층 강도**: Contractor(0) < PartnerCompany(1) < TongPlace(2)
- **역할별 접근**: ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER
- **리소스별 권한**: 각 엔티티별 세밀한 권한 제어

### 2. 데이터 무결성
- **복합 Primary Key**: userUUID + partnerCompanyUUID + tongPlaceUUID
- **Foreign Key 제약**: User, PartnerCompany, TongPlace 참조 무결성
- **Soft Delete**: 데이터 복구 가능성 보장

## 통합 패턴

### 1. 다른 출근 정보 모듈과의 관계
- **contractor-attendance-infos**: 개인 근로자 출근 정보
- **tong-place-attendance-infos**: 현장 통합 출근 정보
- 공통 기반 클래스: `HongTongAttendanceInfoEntity`

### 2. 출근 기록 모듈과의 관계
- **partner-company-attendances**: 실제 출퇴근 기록
- **attendance-counts**: 출근 통계 집계
- 정보(Info)는 요약, 기록(Attendance)은 상세 로그

## 재구성 가이드라인

### 1. 모듈 재구성 시 고려사항
```typescript
// 1. 모듈 의존성 등록
@Module({
  controllers: [PartnerCompanyAttendanceInfosController],
  providers: partnerCompanyAttendanceInfosProviders,
  imports: [RemoLoggerModule.register(new Logger(PartnerCompanyAttendanceInfosModule.name))],
})

// 2. 프로바이더 설정
{
  provide: PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY,
  useFactory: (dataSource: DataSource) => 
    dataSource.getRepository(PartnerCompanyAttendanceInfo),
  inject: [DATA_SOURCE],
}

// 3. app.module.ts에 모듈 등록 필요
```

### 2. 데이터베이스 마이그레이션
- 테이블명: `partner_company_attendance_infos`
- 복합 Primary Key 설정 주의
- Foreign Key 제약 조건 설정
- Index 최적화 (조회 성능)

### 3. 테스트 재구성
- 단위 테스트: Service 로직 검증
- 통합 테스트: Controller API 검증
- Mock 설정: 외부 의존성 격리

## 성능 지표

### 1. 응답 시간 목표
- 단일 조회: < 100ms
- 목록 조회: < 500ms
- 대량 업데이트: < 2초

### 2. 처리량 목표
- 동시 사용자: 100명
- API 호출: 1000 req/min
- 데이터베이스 연결: Pool 20개

## 모니터링 포인트

### 1. 비즈니스 메트릭
- 일일 출근 정보 생성 건수
- 승인 처리 시간
- 데이터 불일치 발생 빈도

### 2. 기술 메트릭
- 데이터베이스 쿼리 성능
- 트랜잭션 실패율
- 메모리 사용량

---

*이 문서는 partner-company-attendance-infos 모듈의 P1 레벨 분석으로, 핵심 비즈니스 기능과 아키텍처를 상세히 문서화했습니다.*