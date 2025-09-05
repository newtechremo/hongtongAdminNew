# Tong Place Attendances 모듈 분석

## 개요

`tong-place-attendances` 모듈은 현장 출근 기록 관리를 담당하는 P1(Major Business Domain) 모듈입니다. 모든 출근 기록의 중앙 집중화된 관리를 통해 개인 근로자, 협력사, 현장 직접 고용자 등 모든 유형의 출근 데이터를 통합 관리하는 핵심 비즈니스 로직을 포함합니다.

## 모듈 구조

```
tong-place-attendances/
├── constants/
│   ├── tong-place-attendance.default-select.ts         # 기본 조회 필드 정의
│   └── tong-place-attendance.relation-select.ts        # 관계 테이블 포함 조회 필드
├── dto/
│   ├── create-sign-up-user-register-task.dto.ts        # 사용자 등록 작업 DTO
│   └── get-is-today-attendance.dto.ts                  # 오늘 출근 확인 DTO
├── entities/
│   └── tong-place-attendance.entity.ts                 # TypeORM 엔티티 정의
├── responses/
│   ├── find-tong-place-attendance.success.response.ts  # 조회 성공 응답
│   ├── get-attendance-count.success.response.ts        # 출근 통계 응답
│   └── tong-place-attendance.success.response.ts       # 기본 성공 응답
├── types/
│   └── aggregate-type.ts                               # 집계 타입 정의
├── utils/
│   ├── administrator-permission-check.ts              # 관리자 권한 검증
│   ├── affiliatedCompanyType-check.ts                 # 소속 회사 타입 검증
│   ├── attendance-param-check.ts                      # 출근 파라미터 검증
│   ├── attendance-permission-check.ts                 # 출근 권한 검증 (핵심)
│   ├── check-tong-place-allow-state.ts               # 현장 허용 상태 검증
│   ├── create-resource-attendance-param.ts           # 리소스별 출근 파라미터 생성
│   ├── getTongPlaceAttendanceByKeywordCondition.ts   # 키워드 기반 조건 생성
│   └── tong-place-attendance-utils.spec.ts           # 유틸리티 테스트
├── tong-place-attendances.controller.ts               # REST API 엔드포인트
├── tong-place-attendances.module.ts                   # NestJS 모듈 정의
├── tong-place-attendances.provider.ts                 # 데이터베이스 프로바이더
├── tong-place-attendances.service.ts                  # 비즈니스 로직
└── *.spec.ts files                                    # 테스트 파일들
```

## 핵심 기능

### 1. 통합 출근 관리
- **출근 기록**: 모든 유형의 근로자 출근 데이터 중앙 집중 관리
- **퇴근 처리**: 수동/자동 퇴근 시간 기록 및 시스템 퇴근
- **출근 승인**: 관리자 승인 기반 출근 확정
- **사고 연계**: 출근 중 발생한 사고 정보 연계

### 2. 다중 회사 타입 지원
- **CONTRACTOR**: 개인 근로자 (시공사)
- **PARTNER_COMPANY**: 협력업체 근로자
- **TONG_PLACE**: 현장 직접 고용자

### 3. 권한 기반 출근 제어
- **동적 권한 생성**: 출근 시 필요한 권한 자동 생성
- **계층적 권한 관리**: Team → Contractor/PartnerCompany → TongPlace
- **권한 상태 관리**: REQUESTED → ALLOWED 프로세스

### 4. 고급 출근 기능
- **Queue 시스템**: 대량 출근 처리 및 시스템 퇴근 스케줄링
- **지오로케이션**: 출근 위치 기반 검증
- **시간대 관리**: UTC 및 로컬 시간 동시 관리
- **통계 집계**: 사용자별 출근 통계 실시간 계산

## 데이터 모델

### Entity 구조 (tong-place-attendance.entity.ts)
```typescript
@Entity()
export class TongPlaceAttendance extends HongTongAttendanceEntity {
  // 회사 타입 구분
  @Column({ nullable: true, default: ATTENDANCE_COMPANY_TYPE.TONG_PLACE })
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
  
  // 필터링용 UUID들
  @Column({ nullable: true })
  contractorUUID?: string;
  
  @Column({ nullable: true })
  partnerCompanyUUID?: string;
  
  // 역할 정보
  @Column({ nullable: true })
  contractorRole?: string;
  
  @Column({ nullable: true })
  partnerCompanyRole?: string;

  // 복합 Primary Key
  @ManyToOne(() => User)
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User;
  
  @ManyToOne(() => TongPlace, { onDelete: 'CASCADE' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace;

  // 관계 설정
  @OneToOne(() => AttendanceAccident, { onDelete: 'CASCADE' })
  attendanceAccident: TongPlaceAttendance;
  
  @ManyToOne(() => JobTitle)
  jobTitle: JobTitle;
  
  @ManyToOne(() => Team)
  team: Team;
}
```

### 상속 구조
- **HongTongAttendanceEntity**: 출근 기록 공통 필드 제공
  - `attendanceDateLocal`: 로컬 출근 날짜
  - `attendanceTime`: 출근 시간
  - `attendanceDateUTC`: UTC 출근 날짜 (검색용)
  - `leaveWorkTime`: 퇴근 시간
  - `leaveWorkDateUTC`: UTC 퇴근 날짜 (검색용)
  - `affiliatedCompany`: 소속 회사명
  - `note`: 비고 (무사고, 시스템 퇴근 등)
  - `attendanceApproved`: 출근 승인 여부
  - `isFirstAttendance`: 첫 출근 여부
  - `role`: 역할 정보

## API 엔드포인트 분석

### 주요 엔드포인트
1. **POST** `/attendances` - 출근 기록 생성
2. **GET** `/attendances/search` - 출근 기록 검색
3. **GET** `/attendances/is-today-attendance` - 오늘 출근 여부 확인
4. **PATCH** `/attendances/approve` - 출근 승인
5. **PATCH** `/attendances/leave-work` - 퇴근 처리
6. **DELETE** `/attendances` - 출근 기록 삭제

### 권한 요구사항
- **인증**: JWT 토큰 필수
- **가드 체인**:
  1. `HealthStatusCheckGuard`: 시스템 상태 검증
  2. `JWTUserGuard`: 사용자 인증
  3. `EmergencySirenGuard`: 비상 상황 검증
  4. `RoleGuard`: 역할 기반 권한 검증

### 역할 기반 접근 제어
```typescript
@Roles([
  RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
    Contractor: {
      roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
      hierarchyStrength: 0,
    },
    PartnerCompany: {
      roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
      hierarchyStrength: 1,
    },
    TongPlace: {
      roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
      hierarchyStrength: 2,
    },
  }),
])
```

## 핵심 비즈니스 로직

### 1. 출근 권한 검증 시스템 (attendance-permission-check.ts)

#### 새로운 현장 출근 (attendancePermissionCheck)
```typescript
export const attendancePermissionCheck = async (
  body: CreateTongPlaceAttendanceBodyDto,
  req: Request,
  // ... 서비스 의존성들
) => {
  // 1. 기존 권한 조회
  const contractorPermissions = await contractorPermissionsService.findAll(...);
  const partnerCompanyPermissions = await partnerCompanyPermissionsService.findAll(...);
  const tongPlacePermissions = await tongPlacePermissionsService.findAll(...);
  const teamPermissions = await teamPermissionsService.findAll(...);
  
  // 2. 권한 우선순위 정리 (VIEWER 우선)
  let contractorPermission = getPermission(contractorPermissions);
  let partnerCompanyPermission = getPermission(partnerCompanyPermissions);
  let tongPlacePermission = getPermission(tongPlacePermissions);
  let teamPermission = getPermission(teamPermissions);
  
  // 3. 팀 변경 시 기존 팀 권한 삭제 후 새 팀 권한 생성
  const latestTongPlaceAttendance = await tongPlaceAttendancesService.findLatest(...);
  if (latestTongPlaceAttendance && body.teamUUID !== latestTeamUUID) {
    await permissionsService.removeTeamPermissionAndPermissionProfile(...);
    const createTeamPermission = await permissionsService.teamPermissionAndPermissionProfile(...);
    teamPermission = createTeamPermission.teamPermission;
  }
  
  // 4. 회사 타입별 권한 생성/업데이트
  if (body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR) {
    // Contractor 권한 생성
    // TongPlace 권한 생성
  } else if (body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY) {
    // PartnerCompany 권한 생성
    // TongPlace 권한 생성
  } else if (body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.TONG_PLACE) {
    // TongPlace 권한만 생성
  }
  
  return { contractorPermission, partnerCompanyPermission, tongPlacePermission, teamPermission };
};
```

#### 기존 권한 기반 출근 (attendanceWithLatestAttendancePermissionCheck)
```typescript
export const attendanceWithLatestAttendancePermissionCheck = async (
  body: CreateTongPlaceAttendanceBodyDto,
  req: Request,
  // ... 서비스 의존성들
) => {
  // 1. ALLOWED 상태의 권한만 조회
  const contractorPermissions = await contractorPermissionsService.findAll({
    ...params,
    state: PERMISSION_STATE.ALLOWED
  });
  
  // 2. JWT 토큰의 권한 정보와 DB 권한 정보 비교
  const permission = req.decodedToken.user.permission;
  
  // 3. 권한 부족 시 예외 발생
  if (!permission.TongPlace || !permission.TongPlace[body.tongPlaceUUID]) {
    if (!tongPlacePermission) {
      throw new BadRequestException({
        message: `need approval for the first tong place attendance.`,
      });
    }
  }
  
  // 4. 권한 업데이트 (upsert)
  await permissionsService.upsertTongPlacePermissionAndPermissionProfile(...);
  
  return { contractorPermission, partnerCompanyPermission, tongPlacePermission };
};
```

### 2. Queue 시스템 통합

#### 시스템 퇴근 스케줄링
```typescript
// 환경별 시스템 퇴근 시간 설정
const SYSTEM_LEAVE_CONFIG = {
  production: {
    hour: PRODUCTION_SYSTEM_LEAVE_ALARM_HOUR,     // 18시
    minute: PRODUCTION_SYSTEM_LEAVE_MINUTE,       // 0분
    removeLength: PRODUCTION_SYSTEM_LEAVE_JOB_REMOVE_LENGTH  // 7일
  },
  development: {
    hour: DEVELOPMENT_SYSTEM_LEAVE_ALARM_HOUR,    // 개발용 시간
    minute: DEVELOPMENT_SYSTEM_LEAVE_MINUTE,
    removeLength: DEVELOPMENT_SYSTEM_LEAVE_JOB_REMOVE_LENGTH
  }
};

// Queue 작업 추가
const systemLeaveJobName = genSystemLeaveJobName(userUUID, tongPlaceUUID, attendanceDateLocal);
const systemLeaveJobId = generateSystemLeaveJobId(userUUID, tongPlaceUUID, attendanceDateLocal);

await this.attendanceQueue.add(
  systemLeaveJobName,
  { userUUID, tongPlaceUUID, attendanceDateLocal },
  {
    jobId: systemLeaveJobId,
    delay: calculateDelay(config.hour, config.minute),
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: config.removeLength,
    removeOnFail: config.removeLength,
  }
);
```

### 3. 지리적 위치 기반 검증
```typescript
// 출근 위치 검증
const isValidLocation = await this.validateAttendanceLocation(
  body.latitude,
  body.longitude,
  tongPlace.latitude,
  tongPlace.longitude,
  tongPlace.allowedRadius
);

if (!isValidLocation) {
  throw new BadRequestException({
    message: `${BAD_REQUEST_RESPONSE_MESSAGE} attendance location is out of range.`,
  });
}
```

### 4. 시간대 관리
```typescript
// 로컬 시간과 UTC 시간 동시 관리
const attendanceTime = new Date();
const timeZone = tongPlace.timeZone || TIME_ZONE.SEOUL;

// 로컬 날짜 계산
const attendanceDateLocal = moment.tz(attendanceTime, timeZone).format('YYYY-MM-DD');

// UTC 날짜 (검색용)
const attendanceDateUTC = moment.utc(attendanceTime).format('YYYY-MM-DD');

tongPlaceAttendance.attendanceDateLocal = attendanceDateLocal;
tongPlaceAttendance.attendanceTime = attendanceTime;
tongPlaceAttendance.attendanceDateUTC = attendanceDateUTC;
```

## 서비스 메소드 분석

### 1. 출근 기록 생성
```typescript
async createTongPlaceAttendance(
  params: CreateTongPlaceAttendanceDto,
  queryRunner?: QueryRunner,
): Promise<TongPlaceAttendance>
```
- 새로운 출근 기록 생성
- JobTitle, Team, User, TongPlace 관계 설정
- 트랜잭션 지원

### 2. 출근 기록 조회
```typescript
async findAllTongPlaceAttendanceWithSearch(
  params: GetAttendanceDefaultQueryDto,
  tongPlaceUUID: string,
  queryRunner?: QueryRunner,
): Promise<{ tongPlaceAttendance: TongPlaceAttendance[]; count: number }>
```
- 키워드 기반 출근 기록 검색
- 페이징 지원
- 다양한 필터링 옵션

### 3. 출근 통계 집계
```typescript
async getTongPlaceAttendanceCountInRangeWithUserUUIDList(
  userUUIDList: string[],
  tongPlaceParams: FindTongPlaceDto,
  query: GetAttendanceInfoDefaultQueryDto,
  queryRunner?: QueryRunner,
): Promise<GetTongPlaceAttendanceCountInRangeWithUserUUIDListResultType[]>
```
- 기간별 사용자 출근 통계
- 벌크 처리로 성능 최적화
- 집계 타입 반환

### 4. 출근 승인 관리
```typescript
async updateTongPlaceAttendanceApprove(
  updateTongPlaceAttendance: TongPlaceAttendance,
  queryRunner?: QueryRunner,
): Promise<TongPlaceAttendance>

async updateTongPlaceAttendanceApproveList(
  tongPlaceAttendanceUUIDList: string[],
  queryRunner?: QueryRunner,
): Promise<number>
```
- 개별/일괄 출근 승인
- 승인 상태 업데이트
- 영향받은 레코드 수 반환

### 5. 퇴근 처리
```typescript
async updateTongPlaceAttendanceLeaveWorkTime(
  updateTongPlaceAttendance: TongPlaceAttendance,
  params: UpdateTongPlaceLeaveWorkTimeDto,
  queryRunner?: QueryRunner,
): Promise<TongPlaceAttendance>
```
- 수동 퇴근 시간 설정
- 시스템 퇴근 처리
- 비고 업데이트

## 의존성 분석

### 직접 의존성
- **Users**: 사용자 정보 관리
- **TongPlaces**: 현장 정보 관리
- **JobTitles**: 직책 정보 관리
- **Teams**: 팀 정보 관리

### 서비스 의존성
- **AttendanceAccidentsService**: 출근 중 사고 관리
- **AttendanceCountsService**: 출근 통계 관리
- **PermissionsService**: 권한 관리 (핵심)
- **ContractorPermissionsService**: 개인 근로자 권한
- **PartnerCompanyPermissionsService**: 협력사 권한
- **TongPlacePermissionsService**: 현장 권한
- **TeamPermissionsService**: 팀 권한

### 인프라 의존성
- **BullMQ Queue**: 비동기 작업 처리
- **DataSource**: TypeORM 데이터베이스 연결
- **RemoLogger**: 구조화된 로깅 시스템
- **ConfigService**: 환경 설정 관리

## 복잡한 비즈니스 규칙

### 1. 권한 우선순위 로직
```typescript
export const getPermission = <T extends HongTongPermissionEntity>(
  permissions: T[],
): T | null => {
  if (permissions.length >= 2) {
    // 2개 이상이면 VIEWER 권한 우선
    const viewerPermission = permissions.filter(
      (item) => item.role === USER_TYPE.VIEWER,
    );
    return !viewerPermission.length ? permissions[0] : viewerPermission[0];
  } else if (permissions.length === 1) {
    return permissions[0];
  }
  return null;
};
```

### 2. 팀 변경 시 권한 관리
- 기존 팀 권한 자동 삭제
- 새 팀 권한 자동 생성
- REQUESTED 상태로 시작

### 3. 회사 타입별 권한 생성 규칙
- **CONTRACTOR**: Contractor + TongPlace 권한 필요
- **PARTNER_COMPANY**: PartnerCompany + TongPlace 권한 필요
- **TONG_PLACE**: TongPlace 권한만 필요

### 4. 시스템 퇴근 규칙
- 환경별 다른 시간 설정
- 미퇴근자 자동 퇴근 처리
- Queue 기반 지연 실행

## 성능 최적화

### 1. 선택적 필드 조회
```typescript
// 기본 선택 필드
export const TongPlaceAttendanceDefaultSelect = {
  uuid: true,
  createdAt: true,
  updatedAt: true,
  attendanceDateLocal: true,
  attendanceTime: true,
  leaveWorkTime: true,
  affiliatedCompany: true,
  note: true,
  attendanceApproved: true,
  isFirstAttendance: true,
  role: true,
  // ... 필수 필드만
};

// 관계 포함 선택 필드
export const TongPlaceAttendanceWithRelationSelect = {
  ...TongPlaceAttendanceDefaultSelect,
  user: UserDefaultSelect,
  tongPlace: TongPlaceDefaultSelect,
  team: TeamDefaultSelect,
  jobTitle: JobTitleDefaultSelect,
};
```

### 2. 인덱스 최적화
- 복합 Primary Key: (userUUID, tongPlaceUUID)
- UTC 날짜 필드 인덱스 (검색 최적화)
- affiliatedCompanyType 인덱스

### 3. 배치 처리
```typescript
// IN 절을 사용한 대량 조회
{ uuid: In(tongPlaceAttendanceUUIDList) }

// 배치 업데이트
await queryRunner.manager.update(
  TongPlaceAttendance,
  { uuid: In(uuidList) },
  updateData
);
```

## 트랜잭션 관리

### 1. 복잡한 트랜잭션 패턴
```typescript
return await executeQueryAndOperationWithTransaction(
  this.dataSource,
  async (queryRunner, session) => {
    // 1. 권한 검증 및 생성
    const permissions = await attendancePermissionCheck(...);
    
    // 2. 출근 기록 생성
    const attendance = await this.createTongPlaceAttendance(...);
    
    // 3. 관련 정보 업데이트
    await this.updateAttendanceInfo(...);
    
    // 4. Queue 작업 추가
    await this.scheduleSystemLeave(...);
    
    return attendance;
  },
  getSerializedErrorHandler(this.logger)
);
```

### 2. 이중 데이터베이스 지원
- **MySQL**: 출근 기록 및 권한 데이터
- **MongoDB**: 로그 및 메시지 데이터 (필요시)

## 통합 패턴

### 1. 다른 출근 모듈과의 관계
```
TongPlaceAttendances (중앙 집중)
├── ContractorAttendances (개인 근로자 출근)
├── PartnerCompanyAttendances (협력사 출근)
├── TongPlaceAttendanceInfos (출근 정보 요약)
└── AttendanceCounts (출근 통계)
```

### 2. 권한 시스템 통합
```
출근 시도
  ↓
권한 검증 (attendance-permission-check.ts)
  ↓
동적 권한 생성/업데이트
  ↓
출근 기록 생성
  ↓
시스템 퇴근 스케줄링
```

## 에러 처리 및 검증

### 1. 비즈니스 규칙 검증
```typescript
// 현장 상태 검증
if (tongPlace.state !== TongPlaceStateEnum.ACTIVE) {
  throw new BadRequestException({
    message: `${BAD_REQUEST_RESPONSE_MESSAGE} tong place is not active.`,
  });
}

// 중복 출근 검증
const existingAttendance = await this.findTodayAttendance(userUUID, tongPlaceUUID);
if (existingAttendance) {
  throw new ConflictException({
    message: `${CONFLICT_RESPONSE_MESSAGE} already attendance today.`,
  });
}

// 권한 부족 검증
if (!hasRequiredPermission) {
  throw new ForbiddenException({
    message: `${FORBIDDEN_RESPONSE_MESSAGE} insufficient permission.`,
  });
}
```

### 2. 데이터 무결성 검증
```typescript
// 필수 관계 검증
const [user, tongPlace, jobTitle, team] = await Promise.all([
  findUser(params.userUUID, this.usersRepository, queryRunner),
  findTongPlace(params.tongPlaceUUID, this.tongPlacesRepository, queryRunner),
  findJobTitle(params.jobTitleUUID, this.jobTitlesRepository, queryRunner),
  findTeam(params.teamUUID, this.teamsRepository, queryRunner),
]);

if (!user || !tongPlace || !jobTitle || !team) {
  throw new NotFoundException({
    message: `${NOT_FOUND_RESPONSE_MESSAGE} required resource not found.`,
  });
}
```

## 보안 고려사항

### 1. 인증/인가 체인
1. **HealthStatusCheckGuard**: 시스템 상태 확인
2. **JWTUserGuard**: 사용자 신원 확인
3. **EmergencySirenGuard**: 비상 상황 확인
4. **RoleGuard**: 세밀한 권한 확인

### 2. 데이터 접근 제어
- 사용자는 자신의 출근 기록만 생성 가능
- 관리자는 하위 계층의 출근 기록 관리 가능
- 권한 계층: TongPlace(2) > PartnerCompany(1) > Contractor(0)

### 3. 지리적 접근 제어
- 현장 반경 내에서만 출근 가능
- GPS 좌표 기반 위치 검증
- 부정 출근 방지

## 재구성 가이드라인

### 1. 모듈 재구성 시 고려사항
```typescript
// 1. 복잡한 의존성 관리
@Module({
  controllers: [TongPlaceAttendancesController],
  providers: [
    TongPlaceAttendancesService,
    ...tongPlaceAttendancesProviders,
    // 권한 관련 서비스들
    PermissionsService,
    ContractorPermissionsService,
    PartnerCompanyPermissionsService,
    TongPlacePermissionsService,
    TeamPermissionsService,
    // 기타 관련 서비스들
    AttendanceAccidentsService,
    AttendanceCountsService,
  ],
  imports: [
    RemoLoggerModule.register(new Logger(TongPlaceAttendancesModule.name)),
    BullModule.registerQueue({ name: ATTENDANCE_QUEUE }),
  ],
})

// 2. Queue 설정
BullModule.forRootAsync({
  useFactory: async (configService: ConfigService) => ({
    connection: {
      host: configService.get('REDIS_HOST'),
      port: configService.get('REDIS_PORT'),
    },
    defaultJobOptions: {
      removeOnComplete: 10,
      removeOnFail: 5,
    },
  }),
  inject: [ConfigService],
})
```

### 2. 데이터베이스 마이그레이션
- 테이블명: `tong_place_attendances`
- 복합 Primary Key: (userUUID, tongPlaceUUID)
- 필수 인덱스:
  - `attendanceDateUTC` (검색 성능)
  - `affiliatedCompanyType` (필터링)
  - `attendanceApproved` (승인 관리)
- Foreign Key 제약:
  - `userUUID` → `users.uuid`
  - `tongPlaceUUID` → `tong_places.uuid`
  - `jobTitleUUID` → `job_titles.uuid`
  - `teamUUID` → `teams.uuid`

### 3. Queue 워커 설정
```typescript
@Processor(ATTENDANCE_QUEUE)
export class AttendanceProcessor extends WorkerHost {
  async process(job: Job): Promise<any> {
    switch (job.name) {
      case 'system-leave':
        return await this.processSystemLeave(job.data);
      case 'attendance-notification':
        return await this.processAttendanceNotification(job.data);
      default:
        throw new Error(`Unknown job type: ${job.name}`);
    }
  }
}
```

## 성능 지표 및 모니터링

### 1. 성능 목표
- **출근 기록 생성**: < 500ms (권한 생성 포함)
- **출근 기록 조회**: < 200ms (페이징 포함)
- **대량 승인 처리**: < 2초 (100건 기준)
- **시스템 퇴근 처리**: < 1초 (Queue 처리)

### 2. 모니터링 포인트
- **비즈니스 메트릭**:
  - 일일 출근 기록 생성 건수
  - 권한 승인 처리 시간
  - 시스템 퇴근 정확도
  - 지역별 출근 패턴

- **기술 메트릭**:
  - 데이터베이스 쿼리 성능
  - Queue 처리 지연 시간
  - 트랜잭션 실패율
  - 메모리 사용량

### 3. 알림 임계값
- 출근 기록 생성 실패율 > 1%
- 권한 생성 지연 > 1초
- Queue 적체 > 1000건
- 데이터베이스 연결 풀 고갈

---

*이 문서는 tong-place-attendances 모듈의 P1 레벨 분석으로, 현장통 시스템의 핵심 출근 관리 기능과 복잡한 권한 시스템을 상세히 문서화했습니다. 이 모듈은 전체 출근 관리 시스템의 중앙 허브 역할을 하며, 다른 모든 출근 관련 모듈들과 긴밀하게 연동됩니다.*