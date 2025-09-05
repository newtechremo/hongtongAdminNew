# TongPlace Attendance Infos Module

## Overview

`tong-place-attendance-infos` 모듈은 현장별 근로자 출석 정보를 관리하는 핵심 비즈니스 모듈입니다. 현장(TongPlace)에 출근한 근로자들의 최신 출석 상태와 상세 정보를 집계하여 제공합니다.

**Priority**: P1 (Core Business Functionality)  
**Domain**: Attendance Management  
**Pattern**: Controller → Service → Repository (with dual DB support)

## Architecture

### Component Structure
```
tong-place-attendance-infos/
├── tong-place-attendance-infos.module.ts          # NestJS 모듈 정의
├── tong-place-attendance-infos.controller.ts      # REST API 엔드포인트
├── tong-place-attendance-infos.service.ts         # 비즈니스 로직
├── tong-place-attendance-infos.provider.ts        # 데이터베이스 프로바이더
├── entities/
│   └── tong-place-attendance-info.entity.ts       # TypeORM 엔티티
├── constants/
│   ├── tong-place-attendance-info.default-select.ts    # 기본 조회 필드
│   └── tong-place-attendance-info.relation-select.ts   # 관계 조회 필드
├── responses/
│   ├── tong-place-attendance-info.success.response.ts              # 기본 응답
│   └── tong-place-attendance-info-with-total-count.success.response.ts  # 집계 응답
├── enum/
│   └── affiliated-company-type.ts                  # 소속 회사 타입
├── types/
│   └── aggregate-type.ts                           # 집계 타입 정의
└── utils/
    └── searchTongPlaceAttendanceInfoByKeywordConditionBuilder.ts  # 검색 조건 빌더
```

### Dependencies

#### Internal Dependencies
- `RemoLoggerModule` - 구조화된 로깅 시스템
- `TongPlaceAttendancesService` - 현장 출석 기록 서비스 (출석 횟수 계산용)
- `User`, `TongPlace`, `JobTitle`, `Team` entities - 관련 엔티티

#### External Dependencies
- `@nestjs/common`, `@nestjs/swagger` - NestJS 프레임워크
- `typeorm` - MySQL 데이터베이스 ORM
- Authentication Guards: `JWTUserGuard`, `RoleGuard`, `EmergencySirenGuard`

## Core Implementation

### Entity Design

```typescript
@Entity()
export class TongPlaceAttendanceInfo extends HongTongAttendanceInfoEntity {
  // 복합 기본키
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  userUUID: string;
  
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlaceUUID: string;
  
  // 소속 구분
  @Column({ nullable: true, default: ATTENDANCE_COMPANY_TYPE.TONG_PLACE })
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
  
  // 필터링용 UUID들 (nullable)
  @Column({ nullable: true })
  contractorUUID?: string;
  
  @Column({ nullable: true })
  partnerCompanyUUID?: string;
  
  // 권한 역할 정보 (nullable)
  @Column({ nullable: true })
  contractorRole?: string;
  
  @Column({ nullable: true })
  partnerCompanyRole?: string;
  
  // 관계 매핑
  @OneToOne(() => User, { onDelete: 'CASCADE' })
  user: User;
  
  @OneToOne(() => TongPlace, { onDelete: 'CASCADE' })
  tongPlace: TongPlace;
}
```

**Key Design Decisions:**
1. **복합 기본키**: `(userUUID, tongPlaceUUID)` - 사용자당 현장별 단일 출석 정보
2. **계층적 상속**: `HongTongAttendanceInfoEntity` 상속으로 공통 출석 필드 재사용
3. **Nullable 필터 필드**: 다양한 소속 유형을 지원하기 위한 유연한 설계
4. **Cascade 삭제**: 사용자/현장 삭제 시 자동으로 출석 정보도 삭제

### Business Logic

#### 1. 현장 출석 정보 조회 (GET /:tongPlaceUUID)

**Controller Path**: `src/handler/tong-place-attendance-infos/tong-place-attendance-infos.controller.ts:147`

```typescript
@Get('/:tongPlaceUUID')
async getTongPlaceAttendanceInfos(
  @RequestParam() params: FindTongPlaceDto,
  @RequestQuery() query: GetAttendanceInfoDefaultQueryDto,
) {
  // 1. 현장 출석 정보 조회
  const { tongPlaceAttendanceInfo, count } = 
    await this.tongPlaceAttendanceInfosService.getTongPlaceAttendanceInfos(
      params, query, true, queryRunner
    );
  
  // 2. 각 사용자의 출석 횟수 집계
  if (tongPlaceAttendanceInfo.length !== 0) {
    const userUUIDList = tongPlaceAttendanceInfo.map(item => item.userUUID);
    const userAttendanceCount = 
      await this.tongPlaceAttendancesService.getTongPlaceAttendanceCountInRangeWithUserUUIDList(
        userUUIDList, params, query, queryRunner
      );
    
    // 3. 출석 정보와 출석 횟수 병합
    tongPlaceAttendanceInfo.forEach((item) => {
      const attendanceCount = userAttendanceCount.filter(
        (countItem) => countItem.userUUID === item.userUUID
      )[0];
      Object.assign(item, {
        attendanceCount: attendanceCount ? Number(attendanceCount.total) : 0,
      });
    });
  }
  
  // 4. 출석 횟수가 0이 아닌 항목만 반환
  return tongPlaceAttendanceInfo.filter(item => item.attendanceCount !== 0);
}
```

**핵심 비즈니스 로직:**
1. **현장 출석 정보 조회**: 페이징, 필터링, 정렬 지원
2. **출석 횟수 집계**: 별도 서비스를 통해 실제 출석 기록 계산
3. **데이터 병합**: 출석 정보와 출석 횟수를 결합
4. **활성 사용자 필터링**: 출석 기록이 있는 사용자만 반환

#### 2. 검색 조건 빌더 패턴

**File**: `src/handler/tong-place-attendance-infos/utils/searchTongPlaceAttendanceInfoByKeywordConditionBuilder.ts`

```typescript
export class SearchTongPlaceAttendanceInfoByKeywordConditionBuilder {
  setTongPlaceCondition(tongPlaceUUID: string) {
    // 현장 필터링
  }
  
  setKeywordFilterCondition(keyword: string) {
    // 사용자명/전화번호 검색
  }
  
  setContractorCondition(contractorUUID: string) {
    // 시공사 필터링
  }
  
  setPartnerCompanyCondition(partnerCompanyUUID: string) {
    // 협력사 필터링
  }
  
  setLastAttendanceCondition(startDate: Date, endDate: Date) {
    // 최근 출근일 범위 필터링
  }
  
  setFirstAttendanceCondition(startDate: Date, endDate: Date) {
    // 첫 출근일 범위 필터링
  }
  
  build() {
    // WHERE 조건 생성
  }
}
```

#### 3. 출석 정보 관리 메소드

**Service Path**: `src/handler/tong-place-attendance-infos/tong-place-attendance-infos.service.ts`

```typescript
// 출석 정보 생성
async createTongPlaceAttendanceInfo(
  params: CreateTongPlaceAttendanceInfoDto,
  queryRunner?: QueryRunner,
): Promise<TongPlaceAttendanceInfo>

// 출석 승인 처리
async updateTongPlaceAttendanceInfoApprove(
  updateTongPlaceAttendanceInfo: TongPlaceAttendanceInfo,
  queryRunner?: QueryRunner,
): Promise<TongPlaceAttendanceInfo>

// 출석 반려 처리 (이전 출석으로 롤백)
async updateTongPlaceAttendanceInfoReject(
  updateTongPlaceAttendanceInfo: TongPlaceAttendanceInfo,
  updateTongPlaceAttendance: TongPlaceAttendance,
  tongPlaceAttendancesService: TongPlaceAttendancesService,
  queryRunner?: QueryRunner,
): Promise<TongPlaceAttendanceInfo>

// 역할/권한 정보 업데이트
async updateTongPlaceAttendanceInfoRole(
  updateTongPlaceAttendanceInfo: TongPlaceAttendanceInfo,
  updateParams: UpdateTongPlaceAttendanceRoleDto,
  queryRunner?: QueryRunner,
): Promise<TongPlaceAttendanceInfo>

// 대량 승인 처리
async updateTongPlaceAttendanceInfoApproveList(
  tongPlaceAttendanceInfoUUIDList: string[],
  queryRunner?: QueryRunner,
): Promise<number>
```

### Authentication & Authorization

#### Multi-Level Guard System
```typescript
@UseGuards(
  HealthStatusCheckGuard,    // 시스템 상태 확인
  JWTUserGuard,             // JWT 토큰 검증
  EmergencySirenGuard,      // 비상사이렌 상태 확인
  RoleGuard,                // 역할 기반 접근 제어
)
@Roles([
  RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
      hierarchyStrength: 0,  // 시공사 > 협력사 > 현장
    },
    PartnerCompany: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
      hierarchyStrength: 1,
    },
    TongPlace: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
      hierarchyStrength: 2,
    },
  }),
])
```

**권한 계층구조**: 시공사(0) > 협력사(1) > 현장(2)  
**지원 역할**: OWNER, CO_OWNER, MANAGER, VIEWER

### Integration Points

#### 1. TongPlaceAttendancesService 연동
```typescript
// 출석 횟수 계산
const userAttendanceCount = 
  await this.tongPlaceAttendancesService.getTongPlaceAttendanceCountInRangeWithUserUUIDList(
    userUUIDList, params, query, queryRunner
  );

// 이전 출석 기록 조회 (반려 처리 시)
const beforeAttendance = 
  await tongPlaceAttendancesService.findBeforeTongPlaceAttendanceByTargetDay(
    findBeforeTongPlaceAttendanceDto, false, queryRunner
  );
```

#### 2. 관련 엔티티 조회 유틸리티
```typescript
// 직책 정보 조회
const jobTitle = await findJobTitle(
  params.jobTitleUUID, this.jobTitlesRepository, queryRunner
);

// 팀 정보 조회  
const team = await findTeam(
  params.teamUUID, this.teamsRepository, queryRunner
);
```

## Technical Specifications

### Database Schema

**Table**: `tong_place_attendance_infos`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| userUUID | uuid | PRIMARY KEY | 사용자 식별자 |
| tongPlaceUUID | uuid | PRIMARY KEY | 현장 식별자 |
| affiliatedCompanyType | enum | DEFAULT 'TONG_PLACE' | 소속 회사 타입 |
| contractorUUID | uuid | NULLABLE | 시공사 식별자 |
| partnerCompanyUUID | uuid | NULLABLE | 협력사 식별자 |
| contractorRole | varchar | NULLABLE | 시공사 내 역할 |
| partnerCompanyRole | varchar | NULLABLE | 협력사 내 역할 |
| lastAttendanceTime | timestamp | NOT NULL | 최근 출근 시간 |
| attendanceApproved | boolean | DEFAULT false | 출석 승인 여부 |
| isFirstAttendance | boolean | DEFAULT true | 첫 출근 여부 |
| affiliatedCompany | varchar | NULLABLE | 소속 회사명 |
| role | varchar | NOT NULL | 현장 내 역할 |
| ...inherit from HongTongAttendanceInfoEntity |

### API Endpoints

#### GET /v1/tong-place-attendance-infos/:tongPlaceUUID

**Description**: 현장별 출석 정보 상세 조회

**Parameters**:
- `tongPlaceUUID` (path): 현장 식별자
- `page` (query): 페이지 번호 (기본값: 0)
- `count` (query): 페이지당 항목 수 (기본값: 20)
- `keyword` (query): 검색 키워드 (사용자명/전화번호)
- `startDate` (query): 조회 시작일
- `endDate` (query): 조회 종료일
- `firstAttendanceStartDate` (query): 첫 출근일 시작
- `firstAttendanceEndDate` (query): 첫 출근일 종료

**Response Type**: `TongPlaceAttendanceInfoWithAttendanceCountType[]`

**Response Fields**:
```typescript
{
  userUUID: string;
  tongPlaceUUID: string;
  lastAttendanceTime: Date;
  attendanceApproved: boolean;
  isFirstAttendance: boolean;
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
  affiliatedCompany: string;
  role: string;
  contractorUUID?: string;
  partnerCompanyUUID?: string;
  contractorRole?: string;
  partnerCompanyRole?: string;
  user: {
    profile: {
      name: string;
      phone: string;
    }
  };
  team: Team;
  jobTitle: JobTitle;
  attendanceCount: number;  // 계산된 출석 횟수
}
```

### Performance Considerations

1. **복합 인덱스**: `(tongPlaceUUID, lastAttendanceTime)` 인덱스 권장
2. **페이징 최적화**: 기본 20개 항목으로 제한
3. **관계 조회 최적화**: 명시적 select와 relations 설정
4. **트랜잭션 지원**: QueryRunner를 통한 트랜잭션 처리

### Error Handling

```typescript
// 잘못된 파라미터 검증
if (query.contractorUUID || query.partnerCompanyUUID) {
  throw new BadRequestException({
    message: `${BAD_REQUEST_RESPONSE_MESSAGE} tong place attendance info not need contractorUUID or partnerCompanyUUID.`,
  });
}

// 트랜잭션 에러 처리
const result = await executeQueryAndOperationWithTransaction(
  this.dataSource,
  async (queryRunner, session) => {
    // 비즈니스 로직
  },
  getSerializedErrorHandler(this.logger),
);
```

## Reconstruction Guidelines

### Development Setup

1. **모듈 등록**:
```typescript
// app.module.ts
import { TongPlaceAttendanceInfosModule } from './handler/tong-place-attendance-infos/tong-place-attendance-infos.module';

@Module({
  imports: [
    TongPlaceAttendanceInfosModule,
    // ...
  ],
})
```

2. **의존성 주입**:
```typescript
// tong-place-attendance-infos.module.ts
@Module({
  controllers: [TongPlaceAttendanceInfosController],
  providers: tongPlaceAttendanceInfosProviders,  // group-providers에서 import
  imports: [
    RemoLoggerModule.register(new Logger(TongPlaceAttendanceInfosModule.name)),
  ],
})
```

3. **Provider 설정**:
```typescript
// group-providers/tong-place-attendance-infos.providers.ts
export const tongPlaceAttendanceInfosProviders = [
  TongPlaceAttendanceInfosService,
  TongPlaceAttendancesService,  // 의존성 서비스
  {
    provide: TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY,
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(TongPlaceAttendanceInfo),
    inject: [DATA_SOURCE],
  },
  // ... 기타 repository providers
];
```

### Testing Strategy

**Test Files**:
- `tong-place-attendance-infos.controller.spec.ts` - API 엔드포인트 테스트
- `tong-place-attendance-infos.service.spec.ts` - 비즈니스 로직 테스트

**Key Test Scenarios**:
1. 현장 출석 정보 조회 (페이징, 필터링, 정렬)
2. 출석 정보 생성/수정/삭제
3. 출석 승인/반려 처리
4. 권한 기반 접근 제어
5. 트랜잭션 롤백 시나리오

### Migration Considerations

1. **테이블 생성**: TypeORM 마이그레이션으로 자동 생성
2. **인덱스 최적화**: 복합 인덱스 추가 고려
3. **데이터 마이그레이션**: 기존 출석 데이터를 AttendanceInfo로 변환
4. **외래키 제약조건**: User, TongPlace, JobTitle, Team과의 참조 무결성

---

*이 문서는 tong-place-attendance-infos 모듈의 완전한 분석을 제공합니다. 현장 출석 관리의 핵심 기능으로서 사용자 출석 상태 추적과 관리를 담당합니다.*