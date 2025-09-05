# Team Attendances Module

## Overview

`team-attendances` 모듈은 팀 단위 출석 기록을 관리하는 모듈입니다. 현재는 기본 구조만 정의되어 있으며, 팀별 출석 추적 기능을 위한 준비 단계에 있습니다.

**Priority**: P1 (Core Business Functionality)  
**Domain**: Attendance Management  
**Status**: Skeleton Implementation (준비 단계)  
**Pattern**: Controller → Service → Repository (표준 패턴 준수)

## Architecture

### Component Structure
```
team-attendances/
├── team-attendances.module.ts                     # NestJS 모듈 정의
├── team-attendances.controller.ts                 # REST API 엔드포인트 (빈 구현체)
├── team-attendances.service.ts                    # 비즈니스 로직 (빈 구현체)
├── team-attendances.provider.ts                   # 데이터베이스 프로바이더
├── entities/
│   └── team-attendance.entity.ts                  # TypeORM 엔티티
├── constants/
│   └── team-attendance.default-select.ts          # 기본 조회 필드
└── dto/
    ├── create-team-attendance.dto.ts               # 생성 DTO
    └── update-team-attendance.dto.ts               # 수정 DTO
```

### Dependencies

#### Internal Dependencies
- `RemoLoggerModule` - 구조화된 로깅 시스템
- `User`, `Team`, `TongPlace`, `JobTitle` entities - 관련 엔티티

#### External Dependencies
- `@nestjs/common`, `@nestjs/swagger` - NestJS 프레임워크
- `typeorm` - MySQL 데이터베이스 ORM

## Core Implementation

### Entity Design

```typescript
@Entity()
export class TeamAttendance extends HongTongAttendanceEntity {
  // 복합 기본키 (3개 컬럼)
  @ManyToOne(() => User, (user) => user.teamAttendanceList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | (User & string) | string;
  
  @ManyToOne(() => Team, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  @PrimaryColumn({ name: 'teamUUID', type: 'uuid' })
  team: Team | (Team & string) | string;
  
  @ManyToOne(() => TongPlace)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;
  
  // 직책 정보 (선택적)
  @ManyToOne(() => JobTitle)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'jobTitleUUID' })
  jobTitle: JobTitle;
}
```

**Key Design Decisions:**

1. **3중 복합 기본키**: `(userUUID, teamUUID, tongPlaceUUID)`
   - 사용자가 특정 현장의 특정 팀에서 근무하는 출석 기록
   - 한 사용자가 여러 팀에 속할 수 있는 구조 지원

2. **계층적 상속**: `HongTongAttendanceEntity` 상속
   - 공통 출석 필드 재사용 (출근시간, 퇴근시간, 승인여부 등)
   - 일관된 출석 데이터 구조 유지

3. **Cascade 관계**: Team 삭제 시 관련 출석 기록 자동 삭제
   - 데이터 무결성 보장
   - 팀 해체 시 깔끔한 정리

4. **User 관계**: `user.teamAttendanceList`로 양방향 관계
   - 사용자별 팀 출석 기록 추적 가능
   - 개인 출석 이력 조회 지원

### Current Implementation Status

#### 1. Module Configuration
**File**: `src/handler/team-attendances/team-attendances.module.ts`

```typescript
@Module({
  controllers: [TeamAttendancesController],
  providers: teamAttendancesProviders,
  imports: [RemoLoggerModule.register(new Logger(TeamAttendancesModule.name))],
})
export class TeamAttendancesModule {}
```

**특징**:
- 표준 NestJS 모듈 구조
- RemoLoggerModule 통합으로 구조화된 로깅 지원
- group-providers에서 의존성 관리

#### 2. Controller Implementation
**File**: `src/handler/team-attendances/team-attendances.controller.ts`

```typescript
@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/team-attendances'])
@Controller({ version: '1', path: RESOURCE_ENUM['/team-attendances'] })
export class TeamAttendancesController {
  constructor(
    private readonly teamAttendancesService: TeamAttendancesService,
  ) {}
  
  // 현재 빈 구현체 - 향후 API 엔드포인트 추가 예정
}
```

**현재 상태**: Skeleton Implementation
- API 라우트 경로: `/v1/team-attendances`
- Swagger 문서화 준비 완료
- 의존성 주입 구조 완성

#### 3. Service Implementation
**File**: `src/handler/team-attendances/team-attendances.service.ts`

```typescript
@Injectable()
export class TeamAttendancesService {}
```

**현재 상태**: 빈 서비스 클래스
- NestJS Injectable 데코레이터 적용
- 향후 비즈니스 로직 구현 대기

### Data Transfer Objects

#### 1. Create DTO
**File**: `src/handler/team-attendances/dto/create-team-attendance.dto.ts`

```typescript
export class CreateTeamAttendanceDto {
  // 팀 출석 생성에 필요한 필드들
  // 현재 구현 내용 확인 필요
}
```

#### 2. Update DTO
**File**: `src/handler/team-attendances/dto/update-team-attendance.dto.ts`

```typescript
export class UpdateTeamAttendanceDto {
  // 팀 출석 수정에 필요한 필드들
  // 현재 구현 내용 확인 필요
}
```

### Constants and Configuration

**File**: `src/handler/team-attendances/constants/team-attendance.default-select.ts`

```typescript
// 기본 조회 시 포함할 필드 정의
// SELECT 쿼리 최적화를 위한 선택적 필드 지정
export const TeamAttendanceDefaultSelect = {
  // 구현 내용 확인 필요
};
```

## Technical Specifications

### Database Schema

**Table**: `team_attendances`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| userUUID | uuid | PRIMARY KEY | 사용자 식별자 |
| teamUUID | uuid | PRIMARY KEY | 팀 식별자 |
| tongPlaceUUID | uuid | PRIMARY KEY | 현장 식별자 |
| jobTitleUUID | uuid | FOREIGN KEY | 직책 식별자 (선택적) |
| ...inherit from HongTongAttendanceEntity | | | 공통 출석 필드들 |

**Inherited Fields from HongTongAttendanceEntity**:
- `attendanceTime`: 출근 시간
- `leaveTime`: 퇴근 시간 (nullable)
- `attendanceApproved`: 출석 승인 여부
- `workHours`: 근무 시간 (계산된 값)
- `overtime`: 초과 근무 시간
- `attendanceDateLocal`: 출근일 (로컬 타임존)
- `note`: 출석 관련 메모

### Expected API Endpoints (Future Implementation)

#### Planned Endpoints
```typescript
// 팀 출석 생성
POST /v1/team-attendances

// 팀 출석 목록 조회
GET /v1/team-attendances

// 특정 팀의 출석 기록 조회
GET /v1/team-attendances/teams/:teamUUID

// 특정 현장의 팀 출석 조회
GET /v1/team-attendances/tong-places/:tongPlaceUUID

// 팀 출석 수정
PATCH /v1/team-attendances/:userUUID/:teamUUID/:tongPlaceUUID

// 팀 출석 삭제
DELETE /v1/team-attendances/:userUUID/:teamUUID/:tongPlaceUUID
```

#### Expected Request/Response Structure

**Create Request**:
```typescript
{
  userUUID: string;
  teamUUID: string;
  tongPlaceUUID: string;
  jobTitleUUID?: string;
  attendanceTime: Date;
  note?: string;
}
```

**Response Structure**:
```typescript
{
  userUUID: string;
  teamUUID: string;
  tongPlaceUUID: string;
  attendanceTime: Date;
  leaveTime?: Date;
  attendanceApproved: boolean;
  workHours?: number;
  overtime?: number;
  attendanceDateLocal: Date;
  note?: string;
  user: {
    profile: {
      name: string;
      phone: string;
    }
  };
  team: {
    name: string;
    description: string;
  };
  tongPlace: {
    name: string;
    address: string;
  };
  jobTitle?: {
    name: string;
    description: string;
  };
}
```

## Integration Points

### Related Modules

1. **Teams Module**: 팀 정보 관리
2. **Users Module**: 사용자 정보 관리
3. **TongPlaces Module**: 현장 정보 관리
4. **JobTitles Module**: 직책 정보 관리
5. **Team-Attendance-Counts Module**: 팀별 출석 통계

### Expected Service Dependencies

```typescript
@Injectable()
export class TeamAttendancesService {
  constructor(
    @Inject(TEAM_ATTENDANCES_REPOSITORY)
    private teamAttendancesRepository: Repository<TeamAttendance>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
  ) {}
  
  // 향후 구현 예정 메소드들
  async createTeamAttendance(dto: CreateTeamAttendanceDto): Promise<TeamAttendance> {}
  async findTeamAttendances(query: any): Promise<TeamAttendance[]> {}
  async updateTeamAttendance(id: any, dto: UpdateTeamAttendanceDto): Promise<TeamAttendance> {}
  async removeTeamAttendance(id: any): Promise<void> {}
}
```

## Development Roadmap

### Phase 1: Core CRUD Operations
```typescript
// 기본 생성/조회/수정/삭제 기능
createTeamAttendance()
findTeamAttendances()
findOneTeamAttendance()
updateTeamAttendance()
removeTeamAttendance()
```

### Phase 2: Business Logic
```typescript
// 출석 승인/반려 처리
approveTeamAttendance()
rejectTeamAttendance()

// 팀 단위 일괄 처리
bulkApproveTeamAttendances()
bulkCreateTeamAttendances()

// 출근/퇴근 시간 계산
calculateWorkHours()
calculateOvertime()
```

### Phase 3: Advanced Features
```typescript
// 팀별 출석 통계
getTeamAttendanceStatistics()
getTeamWorkHoursSummary()

// 팀 출석 보고서 생성
generateTeamAttendanceReport()
exportTeamAttendanceData()

// 실시간 팀 출석 현황
getActiveTeamAttendances()
subscribeToTeamAttendanceUpdates()
```

### Phase 4: Integration
```typescript
// 다른 출석 모듈과의 연동
syncWithTongPlaceAttendances()
syncWithContractorAttendances()

// 알림 시스템 연동
notifyTeamAttendanceChanges()
sendTeamAttendanceReminders()
```

## Testing Strategy

### Unit Tests
```typescript
describe('TeamAttendancesService', () => {
  // Repository 메소드 테스트
  // 비즈니스 로직 검증
  // 에러 처리 시나리오
});

describe('TeamAttendancesController', () => {
  // API 엔드포인트 테스트
  // 요청/응답 검증
  // 인증/권한 테스트
});
```

### Integration Tests
```typescript
describe('Team Attendances Integration', () => {
  // 팀-사용자-현장 관계 테스트
  // 출석 통계 연동 테스트
  // 트랜잭션 처리 테스트
});
```

## Reconstruction Guidelines

### Development Setup

1. **모듈 등록 확인**:
```typescript
// app.module.ts에 이미 등록되어 있는지 확인
import { TeamAttendancesModule } from './handler/team-attendances/team-attendances.module';
```

2. **Provider 설정 확인**:
```typescript
// group-providers/team-attendances.providers.ts
export const teamAttendancesProviders = [
  TeamAttendancesService,
  {
    provide: TEAM_ATTENDANCES_REPOSITORY,
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(TeamAttendance),
    inject: [DATA_SOURCE],
  },
  // ... 기타 repository providers
];
```

3. **구현 우선순위**:
   1. DTO 클래스 구현 및 검증 규칙 추가
   2. Service 메소드 구현 (CRUD 기본 기능)
   3. Controller 엔드포인트 구현
   4. 인증/권한 가드 추가
   5. 테스트 코드 작성

### Migration Considerations

1. **테이블 생성**: TypeORM 자동 생성 또는 수동 마이그레이션
2. **인덱스 추가**: 복합 기본키 외 조회 성능 개선용 인덱스
3. **외래키 제약조건**: 관련 테이블과의 참조 무결성
4. **데이터 초기화**: 기존 팀/사용자 데이터와의 연동

### Performance Considerations

1. **복합 인덱스**: `(teamUUID, attendanceDateLocal)`, `(tongPlaceUUID, attendanceDateLocal)`
2. **페이징**: 대량 데이터 조회 시 성능 최적화
3. **관계 로딩**: 지연 로딩 vs 즉시 로딩 전략 수립
4. **캐싱**: 자주 조회되는 팀 정보 캐싱 고려

---

*이 문서는 team-attendances 모듈의 현재 상태와 향후 개발 방향을 분석합니다. 현재는 기본 구조만 정의된 상태로, 팀 단위 출석 관리 기능의 구현이 필요합니다.*