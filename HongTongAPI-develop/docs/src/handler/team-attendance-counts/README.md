# Team Attendance Counts Module

## Overview

`team-attendance-counts` 모듈은 팀별 출석 통계를 관리하는 모듈입니다. 현재는 기본 구조만 정의되어 있으며, 팀 단위 출석 횟수 집계 및 통계 기능을 위한 준비 단계에 있습니다.

**Priority**: P1 (Core Business Functionality)  
**Domain**: Attendance Management  
**Status**: Skeleton Implementation (준비 단계)  
**Pattern**: Controller → Service → Repository (표준 패턴 준수)

## Architecture

### Component Structure
```
team-attendance-counts/
├── team-attendance-counts.module.ts               # NestJS 모듈 정의
├── team-attendance-counts.controller.ts           # REST API 엔드포인트 (빈 구현체)
├── team-attendance-counts.service.ts              # 비즈니스 로직 (빈 구현체)
├── team-attendance-counts.provider.ts             # 데이터베이스 프로바이더
├── entities/
│   └── team-attendance-count.entity.ts            # TypeORM 엔티티
├── constants/
│   └── team-attendance-count.default-select.ts    # 기본 조회 필드
└── dto/
    ├── create-team-attendance-count.dto.ts        # 생성 DTO
    └── update-team-attendance-count.dto.ts        # 수정 DTO
```

### Dependencies

#### Internal Dependencies
- `RemoLoggerModule` - 구조화된 로깅 시스템
- `Team`, `TongPlace` entities - 관련 엔티티

#### External Dependencies
- `@nestjs/common`, `@nestjs/swagger` - NestJS 프레임워크
- `typeorm` - MySQL 데이터베이스 ORM

## Core Implementation

### Entity Design

```typescript
@Entity()
export class TeamAttendanceCount extends HongTongAttendanceCountEntity {
  // 복합 기본키 (2개 컬럼)
  @ManyToOne(() => Team, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  @PrimaryColumn({ name: 'teamUUID', type: 'uuid' })
  team: Team;
  
  @ManyToOne(() => TongPlace)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;
}
```

**Key Design Decisions:**

1. **이중 복합 기본키**: `(teamUUID, tongPlaceUUID)`
   - 특정 현장에서의 특정 팀의 출석 통계
   - 팀-현장 조합별 독립적인 통계 관리

2. **계층적 상속**: `HongTongAttendanceCountEntity` 상속
   - 공통 출석 카운트 필드 재사용
   - 일관된 출석 통계 데이터 구조

3. **Cascade 관계**: Team 삭제 시 관련 출석 통계 자동 삭제
   - 데이터 무결성 보장
   - 팀 해체 시 관련 통계도 함께 정리

4. **Mixed Type Support**: `TongPlace | (TongPlace & string) | string`
   - 다양한 관계 로딩 방식 지원
   - 성능 최적화를 위한 유연한 타입 정의

### Current Implementation Status

#### 1. Module Configuration
**File**: `src/handler/team-attendance-counts/team-attendance-counts.module.ts`

```typescript
@Module({
  controllers: [TeamAttendanceCountsController],
  providers: teamAttendanceCountsProviders,
  imports: [
    RemoLoggerModule.register(new Logger(TeamAttendanceCountsModule.name)),
  ],
})
export class TeamAttendanceCountsModule {}
```

**특징**:
- 표준 NestJS 모듈 구조
- RemoLoggerModule 통합으로 구조화된 로깅 지원
- group-providers에서 의존성 관리

#### 2. Controller Implementation
**File**: `src/handler/team-attendance-counts/team-attendance-counts.controller.ts`

```typescript
@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/team-attendance-counts'])
@Controller({ version: '1', path: RESOURCE_ENUM['/team-attendance-counts'] })
export class TeamAttendanceCountsController {
  constructor(
    private readonly teamAttendanceCountsService: TeamAttendanceCountsService,
  ) {}
  
  // 현재 빈 구현체 - 향후 API 엔드포인트 추가 예정
}
```

**현재 상태**: Skeleton Implementation
- API 라우트 경로: `/v1/team-attendance-counts`
- Swagger 문서화 준비 완료
- 의존성 주입 구조 완성

#### 3. Service Implementation
**File**: `src/handler/team-attendance-counts/team-attendance-counts.service.ts`

```typescript
@Injectable()
export class TeamAttendanceCountsService {}
```

**현재 상태**: 빈 서비스 클래스
- NestJS Injectable 데코레이터 적용
- 향후 비즈니스 로직 구현 대기

### Data Transfer Objects

#### 1. Create DTO
**File**: `src/handler/team-attendance-counts/dto/create-team-attendance-count.dto.ts`

```typescript
export class CreateTeamAttendanceCountDto {
  // 팀 출석 통계 생성에 필요한 필드들
  // 현재 구현 내용 확인 필요
}
```

#### 2. Update DTO
**File**: `src/handler/team-attendance-counts/dto/update-team-attendance-count.dto.ts`

```typescript
export class UpdateTeamAttendanceCountDto {
  // 팀 출석 통계 수정에 필요한 필드들
  // 현재 구현 내용 확인 필요
}
```

### Constants and Configuration

**File**: `src/handler/team-attendance-counts/constants/team-attendance-count.default-select.ts`

```typescript
// 기본 조회 시 포함할 필드 정의
// SELECT 쿼리 최적화를 위한 선택적 필드 지정
export const TeamAttendanceCountDefaultSelect = {
  // 구현 내용 확인 필요
};
```

## Technical Specifications

### Database Schema

**Table**: `team_attendance_counts`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| teamUUID | uuid | PRIMARY KEY | 팀 식별자 |
| tongPlaceUUID | uuid | PRIMARY KEY | 현장 식별자 |
| ...inherit from HongTongAttendanceCountEntity | | | 공통 출석 카운트 필드들 |

**Inherited Fields from HongTongAttendanceCountEntity**:
- `attendanceDate`: 출석 기준일
- `totalAttendance`: 총 출석 횟수
- `approvedAttendance`: 승인된 출석 횟수
- `pendingAttendance`: 승인 대기 중인 출석 횟수
- `lateAttendance`: 지각 횟수
- `earlyLeave`: 조퇴 횟수
- `overtime`: 초과 근무 횟수
- `weeklyHours`: 주간 근무 시간
- `monthlyHours`: 월간 근무 시간

### Expected API Endpoints (Future Implementation)

#### Planned Endpoints
```typescript
// 팀 출석 통계 생성/업데이트
POST /v1/team-attendance-counts
PUT /v1/team-attendance-counts/:teamUUID/:tongPlaceUUID

// 팀별 출석 통계 조회
GET /v1/team-attendance-counts

// 특정 팀의 출석 통계 조회
GET /v1/team-attendance-counts/teams/:teamUUID

// 특정 현장의 팀별 출석 통계
GET /v1/team-attendance-counts/tong-places/:tongPlaceUUID

// 기간별 팀 출석 통계
GET /v1/team-attendance-counts/date-range

// 팀 출석 통계 집계 (재계산)
POST /v1/team-attendance-counts/recalculate

// 팀 출석 통계 삭제
DELETE /v1/team-attendance-counts/:teamUUID/:tongPlaceUUID
```

#### Expected Request/Response Structure

**Create/Update Request**:
```typescript
{
  teamUUID: string;
  tongPlaceUUID: string;
  attendanceDate: Date;
  totalAttendance?: number;
  approvedAttendance?: number;
  pendingAttendance?: number;
  lateAttendance?: number;
  earlyLeave?: number;
  overtime?: number;
  weeklyHours?: number;
  monthlyHours?: number;
}
```

**Response Structure**:
```typescript
{
  teamUUID: string;
  tongPlaceUUID: string;
  attendanceDate: Date;
  totalAttendance: number;
  approvedAttendance: number;
  pendingAttendance: number;
  lateAttendance: number;
  earlyLeave: number;
  overtime: number;
  weeklyHours: number;
  monthlyHours: number;
  team: {
    name: string;
    description: string;
    memberCount: number;
  };
  tongPlace: {
    name: string;
    address: string;
    activeTeamsCount: number;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

**Statistics Summary Response**:
```typescript
{
  summary: {
    totalTeams: number;
    totalAttendanceCount: number;
    averageAttendanceRate: number;
    topPerformingTeam: {
      teamUUID: string;
      teamName: string;
      attendanceRate: number;
    };
  };
  teams: Array<{
    teamUUID: string;
    teamName: string;
    totalAttendance: number;
    approvedAttendance: number;
    attendanceRate: number;
    averageWorkHours: number;
  }>;
  dateRange: {
    startDate: Date;
    endDate: Date;
  };
}
```

## Integration Points

### Related Modules

1. **Team-Attendances Module**: 개별 팀 출석 기록
2. **Teams Module**: 팀 정보 관리
3. **TongPlaces Module**: 현장 정보 관리
4. **Attendance-Counts Module**: 전체 출석 통계
5. **Team-Permissions Module**: 팀 권한 관리

### Expected Service Dependencies

```typescript
@Injectable()
export class TeamAttendanceCountsService {
  constructor(
    @Inject(TEAM_ATTENDANCE_COUNTS_REPOSITORY)
    private teamAttendanceCountsRepository: Repository<TeamAttendanceCount>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
    // 통계 계산을 위한 출석 서비스들
    private teamAttendancesService: TeamAttendancesService,
    private attendanceCountsService: AttendanceCountsService,
  ) {}
  
  // 향후 구현 예정 메소드들
}
```

## Business Logic Design

### Core Statistics Functions

#### 1. 자동 통계 집계
```typescript
async calculateTeamAttendanceCount(
  teamUUID: string,
  tongPlaceUUID: string,
  targetDate: Date
): Promise<TeamAttendanceCount> {
  // 1. 해당 팀의 특정일 출석 기록 조회
  const attendances = await this.teamAttendancesService.findByTeamAndDate(
    teamUUID, tongPlaceUUID, targetDate
  );
  
  // 2. 통계 계산
  const stats = {
    totalAttendance: attendances.length,
    approvedAttendance: attendances.filter(a => a.attendanceApproved).length,
    pendingAttendance: attendances.filter(a => !a.attendanceApproved).length,
    lateAttendance: attendances.filter(a => a.isLate).length,
    earlyLeave: attendances.filter(a => a.isEarlyLeave).length,
    overtime: attendances.filter(a => a.hasOvertime).length,
  };
  
  // 3. 근무 시간 합계 계산
  const totalHours = attendances.reduce((sum, a) => sum + (a.workHours || 0), 0);
  stats.weeklyHours = this.calculateWeeklyHours(targetDate, totalHours);
  stats.monthlyHours = this.calculateMonthlyHours(targetDate, totalHours);
  
  // 4. 기존 통계 업데이트 또는 생성
  return await this.upsertTeamAttendanceCount(teamUUID, tongPlaceUUID, stats);
}
```

#### 2. 실시간 통계 업데이트
```typescript
async onTeamAttendanceChange(
  teamUUID: string,
  tongPlaceUUID: string,
  changeType: 'CREATE' | 'UPDATE' | 'DELETE',
  attendanceData: TeamAttendance
): Promise<void> {
  // 출석 기록 변경 시 통계 자동 업데이트
  const targetDate = attendanceData.attendanceDateLocal;
  await this.calculateTeamAttendanceCount(teamUUID, tongPlaceUUID, targetDate);
  
  // 주간/월간 통계도 함께 업데이트
  await this.updatePeriodStatistics(teamUUID, tongPlaceUUID, targetDate);
}
```

#### 3. 기간별 통계 조회
```typescript
async getTeamAttendanceStatisticsByPeriod(
  teamUUID: string,
  tongPlaceUUID: string,
  startDate: Date,
  endDate: Date
): Promise<TeamAttendanceStatistics> {
  // 기간 내 모든 통계 데이터 집계
  const counts = await this.findCountsByPeriod(teamUUID, tongPlaceUUID, startDate, endDate);
  
  return {
    totalDays: this.calculateWorkingDays(startDate, endDate),
    totalAttendance: counts.reduce((sum, c) => sum + c.totalAttendance, 0),
    averageAttendanceRate: this.calculateAverageRate(counts),
    trends: this.analyzeTrends(counts),
    comparison: await this.compareWithPreviousPeriod(teamUUID, tongPlaceUUID, startDate, endDate),
  };
}
```

#### 4. 팀 성과 분석
```typescript
async analyzeTeamPerformance(
  tongPlaceUUID: string,
  analysisDate: Date
): Promise<TeamPerformanceAnalysis> {
  // 현장 내 모든 팀의 성과 비교 분석
  const teamStats = await this.findAllTeamStatsByTongPlace(tongPlaceUUID, analysisDate);
  
  return {
    totalTeams: teamStats.length,
    averageAttendanceRate: this.calculateOverallAverage(teamStats),
    topPerformers: this.getTopPerformers(teamStats, 3),
    underPerformers: this.getUnderPerformers(teamStats, 3),
    recommendations: this.generateRecommendations(teamStats),
    trends: this.analyzeTeamTrends(teamStats),
  };
}
```

### Batch Processing Functions

#### 1. 일일 통계 배치 처리
```typescript
async processDailyStatistics(targetDate: Date): Promise<void> {
  // 전체 팀-현장 조합에 대한 일일 통계 계산
  const teamTongPlacePairs = await this.getAllActiveTeamTongPlacePairs();
  
  for (const pair of teamTongPlacePairs) {
    await this.calculateTeamAttendanceCount(
      pair.teamUUID,
      pair.tongPlaceUUID,
      targetDate
    );
  }
}
```

#### 2. 통계 재계산 (수동)
```typescript
async recalculateAllStatistics(
  startDate: Date,
  endDate: Date
): Promise<RecalculationResult> {
  // 특정 기간의 모든 통계 재계산
  const result = {
    processedDays: 0,
    updatedRecords: 0,
    errors: [],
  };
  
  const dates = this.generateDateRange(startDate, endDate);
  
  for (const date of dates) {
    try {
      await this.processDailyStatistics(date);
      result.processedDays++;
    } catch (error) {
      result.errors.push({ date, error: error.message });
    }
  }
  
  return result;
}
```

## Development Roadmap

### Phase 1: Core CRUD Operations
```typescript
// 기본 생성/조회/수정/삭제 기능
createTeamAttendanceCount()
findTeamAttendanceCounts()
findOneTeamAttendanceCount()
updateTeamAttendanceCount()
removeTeamAttendanceCount()
upsertTeamAttendanceCount()  // Insert or Update
```

### Phase 2: Statistics Calculation
```typescript
// 통계 계산 기능
calculateTeamAttendanceCount()
calculateWeeklyHours()
calculateMonthlyHours()
calculateAttendanceRate()
calculateAverageWorkHours()
```

### Phase 3: Analytics & Reporting
```typescript
// 분석 및 보고서 기능
analyzeTeamPerformance()
generateTeamAttendanceReport()
compareTeamPerformance()
predictAttendanceTrends()
exportStatisticsData()
```

### Phase 4: Real-time Updates
```typescript
// 실시간 업데이트 기능
onTeamAttendanceChange()
subscribeToStatisticsUpdates()
broadcastStatisticsChanges()
scheduleAutomaticCalculations()
```

### Phase 5: Advanced Features
```typescript
// 고급 기능
detectAttendanceAnomalies()
generateAlerts()
optimizeTeamSchedules()
benchmarkTeamPerformance()
integrateWithPayroll()
```

## Performance Optimization

### Database Indexing Strategy
```sql
-- 복합 인덱스 (기본키 외)
CREATE INDEX idx_team_attendance_counts_date 
ON team_attendance_counts (attendanceDate DESC);

CREATE INDEX idx_team_attendance_counts_team_date 
ON team_attendance_counts (teamUUID, attendanceDate DESC);

CREATE INDEX idx_team_attendance_counts_tongplace_date 
ON team_attendance_counts (tongPlaceUUID, attendanceDate DESC);

-- 통계 조회용 인덱스
CREATE INDEX idx_team_attendance_counts_stats 
ON team_attendance_counts (totalAttendance, approvedAttendance, attendanceDate);
```

### Caching Strategy
```typescript
// Redis 캐싱으로 성능 최적화
@Injectable()
export class TeamAttendanceCountsCacheService {
  async getCachedStatistics(key: string): Promise<any> {
    return await this.redisService.get(`team-stats:${key}`);
  }
  
  async setCachedStatistics(key: string, data: any, ttl: number = 3600): Promise<void> {
    await this.redisService.setex(`team-stats:${key}`, ttl, JSON.stringify(data));
  }
  
  async invalidateCache(pattern: string): Promise<void> {
    const keys = await this.redisService.keys(`team-stats:${pattern}*`);
    if (keys.length > 0) {
      await this.redisService.del(...keys);
    }
  }
}
```

### Aggregation Optimization
```typescript
// 집계 쿼리 최적화
async getTeamStatsSummary(
  tongPlaceUUID: string,
  startDate: Date,
  endDate: Date
): Promise<TeamStatsSummary> {
  // Raw SQL을 사용한 효율적인 집계
  const query = `
    SELECT 
      teamUUID,
      SUM(totalAttendance) as totalAttendance,
      SUM(approvedAttendance) as approvedAttendance,
      AVG(totalAttendance) as avgAttendance,
      COUNT(*) as recordCount
    FROM team_attendance_counts 
    WHERE tongPlaceUUID = ? 
      AND attendanceDate BETWEEN ? AND ?
    GROUP BY teamUUID
    ORDER BY totalAttendance DESC
  `;
  
  return await this.teamAttendanceCountsRepository.query(query, [
    tongPlaceUUID, startDate, endDate
  ]);
}
```

## Testing Strategy

### Unit Tests
```typescript
describe('TeamAttendanceCountsService', () => {
  describe('calculateTeamAttendanceCount', () => {
    it('should calculate correct statistics for team attendance');
    it('should handle empty attendance records');
    it('should update existing statistics record');
  });
  
  describe('analyzeTeamPerformance', () => {
    it('should identify top performing teams');
    it('should generate meaningful recommendations');
    it('should calculate accurate averages');
  });
});
```

### Integration Tests
```typescript
describe('Team Attendance Counts Integration', () => {
  it('should update statistics when team attendance changes');
  it('should maintain data consistency across related modules');
  it('should handle concurrent statistics calculations');
});
```

### Performance Tests
```typescript
describe('Statistics Performance', () => {
  it('should calculate statistics for large datasets within acceptable time');
  it('should handle concurrent read/write operations efficiently');
  it('should scale with increasing number of teams and records');
});
```

## Reconstruction Guidelines

### Development Setup

1. **모듈 등록 확인**:
```typescript
// app.module.ts에 이미 등록되어 있는지 확인
import { TeamAttendanceCountsModule } from './handler/team-attendance-counts/team-attendance-counts.module';
```

2. **Provider 설정**:
```typescript
// group-providers/team-attendance-counts.providers.ts
export const teamAttendanceCountsProviders = [
  TeamAttendanceCountsService,
  TeamAttendanceCountsCacheService,  // 캐싱 서비스 추가
  {
    provide: TEAM_ATTENDANCE_COUNTS_REPOSITORY,
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(TeamAttendanceCount),
    inject: [DATA_SOURCE],
  },
  // ... 기타 repository providers
];
```

3. **구현 우선순위**:
   1. DTO 클래스 구현 (통계 데이터 구조 정의)
   2. 기본 CRUD 서비스 메소드
   3. 통계 계산 로직 구현
   4. Controller 엔드포인트 구현
   5. 실시간 업데이트 이벤트 핸들러
   6. 캐싱 및 성능 최적화
   7. 테스트 코드 작성

### Migration Considerations

1. **테이블 생성**: TypeORM 마이그레이션 스크립트 작성
2. **인덱스 생성**: 성능 최적화를 위한 복합 인덱스 추가
3. **초기 데이터**: 기존 출석 기록 기반 통계 초기화
4. **배치 작업**: 일일 통계 계산 스케줄러 설정

---

*이 문서는 team-attendance-counts 모듈의 현재 상태와 향후 개발 방향을 분석합니다. 현재는 기본 구조만 정의된 상태로, 팀별 출석 통계 및 분석 기능의 구현이 필요합니다.*