# 시공사 관리자 페이지 API 설계 문서

## 프로젝트 개요

### 목표
- 시공사 소속 사용자가 로그인하여 해당 시공사의 현장 리스트를 조회할 수 있는 관리자 페이지 구축
- 기존 HongTongAPI-develop 구조를 기반으로 한 NestJS API 서버 개발
- 읽기 전용(READ-ONLY) 접근을 통한 안전한 데이터 조회 시스템

### 핵심 요구사항
- **인증**: 시공사 소속 사용자 로그인 기능
- **권한**: 해당 시공사 데이터만 조회 가능
- **기능**: 현장 리스트 조회 및 관련 정보 표시

## 기존 시스템 분석 요약

### 1. 데이터 구조
```typescript
// 시공사 (Contractor)
- UUID: 고유 식별자
- name: 시공사명
- allowState: 승인상태 (ALLOWED/REQUESTED/DISALLOWED)
- businessRegisterNumber: 사업자등록번호
- ownerUUID: 소유자 사용자 UUID

// 현장 (TongPlace)
- UUID: 고유 식별자
- name: 현장명
- state: 진행상태 (NOT_STARTED/IN_OPERATION/STOPPED/COMPLETED)
- contractor: 시공사 관계
- constructionStartDate: 공사시작일
- constructionEndDate: 공사종료일
- address: 현장주소

// 사용자 (User)
- UUID: 고유 식별자
- userType: OWNER/CO_OWNER/MANAGER/VIEWER 등
- contractorPermission: 시공사 권한 관계
```

### 2. 기존 인증 시스템
- JWT 토큰 기반 인증
- Role-based 접근 제어
- 기존 가드: `JWTUserGuard`, `RoleGuard`

## 새로운 API 서버 설계

### 1. 프로젝트 구조 (기존 HongTongAPI 구조 기반)

```
hongtong-contractor-admin-api/
├── src/
│   ├── main.ts                           # 애플리케이션 진입점
│   ├── handler/                          # 핵심 비즈니스 로직 (기존 패턴 따름)
│   │   ├── app.module.ts                 # 루트 모듈
│   │   ├── app.controller.ts             # 기본 컨트롤러
│   │   ├── app.service.ts                # 기본 서비스
│   │   ├── config.module.ts              # 설정 모듈
│   │   ├── http.module.ts                # HTTP 모듈
│   │   ├── admin-auth/                   # 관리자 인증 (기존 패턴)
│   │   │   ├── admin-auth.module.ts
│   │   │   ├── admin-auth.controller.ts
│   │   │   ├── admin-auth.service.ts
│   │   │   ├── admin-auth.provider.ts
│   │   │   ├── dto/
│   │   │   │   ├── admin-login.dto.ts
│   │   │   │   └── admin-auth.response.dto.ts
│   │   │   ├── entities/
│   │   │   │   ├── user.entity.ts        # 기존 user 엔티티 재사용
│   │   │   │   └── contractor-permission.entity.ts
│   │   │   └── responses/
│   │   │       └── admin-auth.success.response.ts
│   │   ├── admin-contractors/            # 관리자용 시공사 조회
│   │   │   ├── admin-contractors.module.ts
│   │   │   ├── admin-contractors.controller.ts
│   │   │   ├── admin-contractors.service.ts
│   │   │   ├── admin-contractors.provider.ts
│   │   │   ├── constants/
│   │   │   │   └── admin-contractors.default-select.ts
│   │   │   ├── dto/
│   │   │   │   ├── find-admin-contractor.dto.ts
│   │   │   │   └── search-admin-contractor.dto.ts
│   │   │   ├── entities/
│   │   │   │   ├── contractor.entity.ts  # 기존 contractor 엔티티 재사용
│   │   │   │   ├── user.entity.ts        # 기존 user 엔티티 재사용
│   │   │   │   └── contractor-permission.entity.ts
│   │   │   ├── responses/
│   │   │   │   ├── admin-contractor-info.success.response.ts
│   │   │   │   └── admin-contractor-list.success.response.ts
│   │   │   └── utils/
│   │   │       └── admin-contractor.util.ts
│   │   └── admin-tong-places/            # 관리자용 현장 조회 (기존 tong-places 패턴)
│   │       ├── admin-tong-places.module.ts
│   │       ├── admin-tong-places.controller.ts
│   │       ├── admin-tong-places.service.ts
│   │       ├── admin-tong-places.provider.ts
│   │       ├── constants/
│   │       │   └── admin-tong-places.default-select.ts
│   │       ├── dto/
│   │       │   ├── find-admin-tong-place.dto.ts
│   │       │   ├── search-admin-tong-place.dto.ts
│   │       │   └── admin-tong-place-statistics.dto.ts
│   │       ├── entities/
│   │       │   ├── tong-place.entity.ts  # 기존 tong-place 엔티티 재사용
│   │       │   ├── contractor.entity.ts  # 기존 contractor 엔티티 재사용
│   │       │   ├── tong-place-attendance.entity.ts
│   │       │   ├── tong-place-attendance-info.entity.ts
│   │       │   └── tong-place-attendance-count.entity.ts
│   │       ├── responses/
│   │       │   ├── admin-tong-place-list.success.response.ts
│   │       │   ├── admin-tong-place-detail.success.response.ts
│   │       │   └── admin-tong-place-statistics.success.response.ts
│   │       ├── enum/
│   │       │   ├── admin-tong-place-filter.enum.ts
│   │       │   ├── tong-place-state.enum.ts    # 기존 enum 재사용
│   │       │   └── tong-place-type.enum.ts     # 기존 enum 재사용
│   │       └── utils/
│   │           ├── admin-tong-place.util.ts
│   │           └── admin-tong-place-progress.util.ts
│   ├── database/                         # 데이터베이스 설정 (기존 구조)
│   │   ├── database.module.ts
│   │   ├── database.providers.ts
│   │   └── typeorm.config.ts
│   ├── guard/                            # 가드 (기존 패턴)
│   │   ├── JWTAdminUserGuard.ts          # 관리자 JWT 가드
│   │   ├── ContractorAccessGuard.ts      # 시공사 접근 제어
│   │   └── RoleGuard.ts                  # 역할 기반 권한
│   ├── base/                             # 기본 클래스들 (기존 활용)
│   ├── baseResponse/                     # 응답 기본 클래스들
│   ├── constants/                        # 상수들
│   ├── enums/                           # 열거형들
│   ├── exceptions/                       # 예외 처리
│   ├── exceptionFilters/                # 예외 필터
│   ├── interceptors/                    # 인터셉터들
│   ├── decorators/                      # 데코레이터들
│   ├── validation-pipe/                 # 검증 파이프
│   └── utils/                           # 유틸리티들
├── test/                                # 테스트
├── package.json
├── nest-cli.json
├── tsconfig.json
└── README.md
```

### 2. API 엔드포인트 설계

#### 2.1 인증 API (기존 패턴 따름)
```typescript
// POST /v1/admin-auth/login (기존 /v1 네이밍 패턴)
interface AdminLoginRequest {
  email: string;
  password: string;
}

interface AdminLoginSuccessResponse {
  success: true;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    user: {
      uuid: string;
      email: string;
      name: string;
      userType: string;
      contractor: {
        uuid: string;
        name: string;
        businessRegisterNumber: string;
      };
    };
  };
}

// POST /v1/admin-auth/refresh
interface RefreshTokenRequest {
  refreshToken: string;
}

// POST /v1/admin-auth/logout
interface LogoutSuccessResponse {
  success: true;
  message: string;
  data: null;
}
```

#### 2.2 시공사 정보 API (기존 contractors 패턴)
```typescript
// GET /v1/admin-contractors/infos (기존 패턴 유지)
interface AdminContractorInfoSuccessResponse {
  success: true;
  message: string;
  data: {
    uuid: string;
    name: string;
    businessRegisterNumber: string;
    address?: string;
    logoImg?: string;
    allowState: 'ALLOWED' | 'REQUESTED' | 'DISALLOWED';
    initializationState: number;
    // 통계 정보 추가
    statistics: {
      totalSites: number;
      activeSites: number;
      completedSites: number;
      totalWorkers: number;
    };
  };
}

// GET /v1/admin-contractors/search/list (기존 백오피스 패턴)
interface AdminContractorListRequest {
  page?: number;
  limit?: number;
  keyword?: string;
  allowState?: 'ALLOWED' | 'REQUESTED' | 'DISALLOWED';
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'ASC' | 'DESC';
}
```

#### 2.3 현장 목록 API (기존 tong-places 패턴)
```typescript
// GET /v1/admin-tong-places/search/list (기존 패턴)
interface AdminTongPlaceListRequest {
  page?: number;
  limit?: number;
  state?: 'NOT_STARTED' | 'IN_OPERATION' | 'STOPPED' | 'COMPLETED';
  keyword?: string; // 현장명 검색
  sortBy?: 'name' | 'constructionStartDate' | 'constructionEndDate' | 'createdAt';
  sortOrder?: 'ASC' | 'DESC';
  // 시공사 필터링 (자동 적용 - 로그인한 사용자의 시공사만)
  contractorUUID?: string; // 내부적으로 설정됨
}

interface AdminTongPlaceListSuccessResponse {
  success: true;
  message: string;
  data: {
    tongPlaces: Array<{
      uuid: string;
      name: string;
      state: string;
      allowState: string;
      address: string;
      constructionStartDate: string;
      constructionEndDate: string;
      constructionType: string;
      constructionAmount: number;
      industryClassification: string;
      placeImg?: string;
      // 계산된 값들
      progress: number;
      remainingDays: number;
    }>;
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
}

// GET /v1/admin-tong-places/detail/:uuid (기존 패턴)
interface AdminTongPlaceDetailSuccessResponse {
  success: true;
  message: string;
  data: {
    uuid: string;
    name: string;
    state: string;
    allowState: string;
    address: string;
    constructionStartDate: string;
    constructionEndDate: string;
    constructionType: string;
    constructionAmount: number;
    industryClassification: string;
    placeClassification: string;
    placeImg?: string;
    businessRegisterNumberImg?: string;
    // 통계 정보 (읽기 전용)
    statistics: {
      totalWorkers: number;
      todayAttendance: number;
      thisMonthAttendance: number;
      safetyEducationCount: number;
      documentCount: number;
      progress: number;
    };
    // 관련 정보
    contractor: {
      uuid: string;
      name: string;
      businessRegisterNumber: string;
    };
  };
}

// GET /v1/admin-tong-places/statistics (새로운 통계 API)
interface AdminTongPlaceStatisticsSuccessResponse {
  success: true;
  message: string;
  data: {
    summary: {
      total: number;
      byState: {
        NOT_STARTED: number;
        IN_OPERATION: number;
        STOPPED: number;
        COMPLETED: number;
      };
      byAllowState: {
        ALLOWED: number;
        REQUESTED: number;
        DISALLOWED: number;
      };
    };
    charts: {
      monthlyProgress: Array<{
        month: string;
        started: number;
        completed: number;
        inProgress: number;
      }>;
      constructionTypes: Array<{
        type: string;
        count: number;
        percentage: number;
      }>;
      industryClassification: Array<{
        classification: string;
        count: number;
        percentage: number;
      }>;
    };
  };
}
```

### 3. 데이터베이스 설계

#### 3.1 기존 엔티티 활용 (각 모듈별 entities 폴더)
기존 HongTongAPI-develop의 엔티티를 각 기능 모듈의 entities 폴더에 복사하여 사용

```typescript
// admin-auth/entities/ - 인증 관련 엔티티들
- user.entity.ts: 사용자 정보
- contractor-permission.entity.ts: 시공사 권한

// admin-contractors/entities/ - 시공사 관련 엔티티들
- contractor.entity.ts: 시공사 정보
- user.entity.ts: 사용자 정보
- contractor-permission.entity.ts: 시공사 권한

// admin-tong-places/entities/ - 현장 관련 엔티티들
- tong-place.entity.ts: 현장 정보
- contractor.entity.ts: 시공사 정보
- tong-place-attendance.entity.ts: 현장 출입 기록
- tong-place-attendance-info.entity.ts: 출입 정보
- tong-place-attendance-count.entity.ts: 출입 통계
```

#### 3.2 각 모듈별 enum 활용
```typescript
// admin-tong-places/enum/ - 현장 관련 열거형
- tong-place-state.enum.ts: 현장 상태 (NOT_STARTED/IN_OPERATION/STOPPED/COMPLETED)
- tong-place-type.enum.ts: 공사 종류
- permission-state.enum.ts: 승인 상태 (ALLOWED/REQUESTED/DISALLOWED)
```

#### 3.3 읽기 전용 Provider 패턴 (기존 패턴)
```typescript
// admin-contractors.provider.ts (기존 패턴 따름)
import { DataSource } from 'typeorm';
import { DATA_SOURCE } from '../../database/database.providers';
import { Contractor } from './entities/contractor.entity';
import { User } from './entities/user.entity';
import { ContractorPermission } from './entities/contractor-permission.entity';

export const ADMIN_CONTRACTOR_REPOSITORY = 'ADMIN_CONTRACTOR_REPOSITORY';
export const ADMIN_USER_REPOSITORY = 'ADMIN_USER_REPOSITORY';
export const ADMIN_CONTRACTOR_PERMISSION_REPOSITORY = 'ADMIN_CONTRACTOR_PERMISSION_REPOSITORY';

export const adminContractorProviders = [
  {
    provide: ADMIN_CONTRACTOR_REPOSITORY,
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(Contractor),
    inject: [DATA_SOURCE],
  },
  {
    provide: ADMIN_USER_REPOSITORY,
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(User),
    inject: [DATA_SOURCE],
  },
  {
    provide: ADMIN_CONTRACTOR_PERMISSION_REPOSITORY,
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(ContractorPermission),
    inject: [DATA_SOURCE],
  },
];

// admin-tong-places.provider.ts
import { TongPlace } from './entities/tong-place.entity';
import { Contractor } from './entities/contractor.entity';
import { TongPlaceAttendance } from './entities/tong-place-attendance.entity';
import { TongPlaceAttendanceInfo } from './entities/tong-place-attendance-info.entity';
import { TongPlaceAttendanceCount } from './entities/tong-place-attendance-count.entity';

export const ADMIN_TONG_PLACE_REPOSITORY = 'ADMIN_TONG_PLACE_REPOSITORY';
export const ADMIN_CONTRACTOR_REPOSITORY = 'ADMIN_CONTRACTOR_REPOSITORY';
export const ADMIN_TONG_PLACE_ATTENDANCE_REPOSITORY = 'ADMIN_TONG_PLACE_ATTENDANCE_REPOSITORY';
export const ADMIN_TONG_PLACE_ATTENDANCE_INFO_REPOSITORY = 'ADMIN_TONG_PLACE_ATTENDANCE_INFO_REPOSITORY';
export const ADMIN_TONG_PLACE_ATTENDANCE_COUNT_REPOSITORY = 'ADMIN_TONG_PLACE_ATTENDANCE_COUNT_REPOSITORY';

export const adminTongPlaceProviders = [
  {
    provide: ADMIN_TONG_PLACE_REPOSITORY,
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(TongPlace),
    inject: [DATA_SOURCE],
  },
  {
    provide: ADMIN_CONTRACTOR_REPOSITORY,
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(Contractor),
    inject: [DATA_SOURCE],
  },
  {
    provide: ADMIN_TONG_PLACE_ATTENDANCE_REPOSITORY,
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(TongPlaceAttendance),
    inject: [DATA_SOURCE],
  },
  {
    provide: ADMIN_TONG_PLACE_ATTENDANCE_INFO_REPOSITORY,
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(TongPlaceAttendanceInfo),
    inject: [DATA_SOURCE],
  },
  {
    provide: ADMIN_TONG_PLACE_ATTENDANCE_COUNT_REPOSITORY,
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(TongPlaceAttendanceCount),
    inject: [DATA_SOURCE],
  },
];

// admin-contractors.service.ts (읽기 전용 서비스)
@Injectable()
export class AdminContractorsService {
  constructor(
    @Inject(ADMIN_CONTRACTOR_REPOSITORY)
    private contractorRepository: Repository<Contractor>,
    @Inject(ADMIN_TONG_PLACE_REPOSITORY)
    private tongPlaceRepository: Repository<TongPlace>,
    @Inject(ADMIN_USER_REPOSITORY)
    private userRepository: Repository<User>,
  ) {}

  async findContractorByUserUUID(userUUID: string): Promise<Contractor | null> {
    return this.contractorRepository
      .createQueryBuilder('contractor')
      .innerJoin('contractor.contractorPermissionList', 'permission')
      .where('permission.userUUID = :userUUID', { userUUID })
      .andWhere('permission.deletedAt IS NULL')
      .andWhere('contractor.deletedAt IS NULL')
      .getOne();
  }

  async findTongPlacesByContractorUUID(
    contractorUUID: string,
    options: AdminTongPlaceListRequest
  ): Promise<[TongPlace[], number]> {
    const queryBuilder = this.tongPlaceRepository
      .createQueryBuilder('tongPlace')
      .where('tongPlace.contractorUUID = :contractorUUID', { contractorUUID })
      .andWhere('tongPlace.deletedAt IS NULL');

    // 검색 조건
    if (options.state) {
      queryBuilder.andWhere('tongPlace.state = :state', { state: options.state });
    }

    if (options.keyword) {
      queryBuilder.andWhere('tongPlace.name LIKE :keyword', { 
        keyword: `%${options.keyword}%` 
      });
    }

    // 정렬
    const sortBy = options.sortBy || 'createdAt';
    const sortOrder = options.sortOrder || 'DESC';
    queryBuilder.orderBy(`tongPlace.${sortBy}`, sortOrder);

    // 페이징
    const page = options.page || 1;
    const limit = options.limit || 20;
    queryBuilder
      .skip((page - 1) * limit)
      .take(limit);

    return queryBuilder.getManyAndCount();
  }
}
```

### 4. 인증 및 권한 제어

#### 4.1 JWT 관리자 가드 (기존 패턴)
```typescript
// JWTAdminUserGuard.ts (기존 JWTUserGuard 패턴 따름)
@Injectable()
export class JWTAdminUserGuard implements CanActivate {
  constructor(
    @Inject(ADMIN_USER_REPOSITORY)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    
    try {
      const authorization = request.headers.authorization;
      if (!authorization) {
        throw new UnauthorizedException('No authorization header');
      }

      const token = authorization.replace('Bearer ', '');
      const decoded = this.jwtService.verify(token);
      
      const user = await this.userRepository.findOne({
        where: { uuid: decoded.uuid, deletedAt: IsNull() },
        relations: ['contractorPermissionList', 'contractorPermissionList.contractor']
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // 시공사 권한이 있는 사용자인지 확인
      const contractorPermission = user.contractorPermissionList?.find(
        permission => permission.contractor && permission.deletedAt === null
      );

      if (!contractorPermission) {
        throw new ForbiddenException('No contractor permission');
      }

      request.user = user;
      request.contractorPermission = contractorPermission;
      
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
```

#### 4.2 시공사 접근 제어 가드 (기존 RoleGuard 패턴)
```typescript
// ContractorAccessGuard.ts
@Injectable()
export class ContractorAccessGuard implements CanActivate {
  constructor() {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const contractorPermission = request.contractorPermission;
    
    // 사용자가 시공사 권한을 가지고 있는지 확인
    if (!contractorPermission || !contractorPermission.contractor) {
      throw new ForbiddenException('시공사 접근 권한이 없습니다.');
    }

    // 시공사가 승인된 상태인지 확인
    if (contractorPermission.contractor.allowState !== 'ALLOWED') {
      throw new ForbiddenException('승인되지 않은 시공사입니다.');
    }

    // 사용자의 권한 레벨 확인 (OWNER, CO_OWNER, MANAGER 등)
    const allowedUserTypes = ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'];
    if (!allowedUserTypes.includes(user.userType)) {
      throw new ForbiddenException('시공사 관리 권한이 없습니다.');
    }

    // Request에 시공사 정보 추가
    request.contractor = contractorPermission.contractor;
    
    return true;
  }
}
```

#### 4.3 컨트롤러에서 가드 사용 (기존 패턴)
```typescript
// admin-contractors.controller.ts
@Controller('v1/admin-contractors')
@UseGuards(JWTAdminUserGuard, ContractorAccessGuard)
export class AdminContractorsController {
  
  @Get('infos')
  @ApiOperation({ summary: '내 시공사 정보 조회' })
  async getMyContractorInfo(@Request() req: any) {
    const user = req.user;
    const contractor = req.contractor;
    
    return this.adminContractorsService.getContractorInfoWithStatistics(
      contractor.uuid
    );
  }

  @Get('search/list')
  @ApiOperation({ summary: '시공사 현장 목록 조회' })
  async getMyContractorTongPlaces(
    @Request() req: any,
    @Query() query: AdminTongPlaceListRequest
  ) {
    const contractor = req.contractor;
    
    return this.adminTongPlacesService.findTongPlacesByContractorUUID(
      contractor.uuid,
      query
    );
  }
}
```

### 5. 서비스 계층 설계

#### 5.1 ContractorsService
```typescript
@Injectable()
export class ContractorsService {
  constructor(
    private contractorRepository: ReadOnlyContractorRepository,
    private siteRepository: ReadOnlySiteRepository,
  ) {}

  async getMyContractorInfo(userUUID: string): Promise<ContractorInfoDto> {
    const contractor = await this.contractorRepository.findByUserUUID(userUUID);
    if (!contractor) {
      throw new NotFoundException('시공사 정보를 찾을 수 없습니다.');
    }

    const stats = await this.getSiteStatistics(contractor.uuid);
    
    return {
      uuid: contractor.uuid,
      name: contractor.name,
      businessRegisterNumber: contractor.businessRegisterNumber,
      address: contractor.address,
      logoImg: contractor.logoImg,
      allowState: contractor.allowState,
      ...stats,
    };
  }

  private async getSiteStatistics(contractorUUID: string) {
    // 현장 통계 계산 로직
    return {
      totalSites: 0,
      activeSites: 0,
      completedSites: 0,
    };
  }
}
```

#### 5.2 SitesService
```typescript
@Injectable()
export class SitesService {
  constructor(
    private siteRepository: ReadOnlySiteRepository,
  ) {}

  async getSiteList(
    contractorUUID: string, 
    options: SiteListRequest
  ): Promise<SiteListResponse> {
    const queryBuilder = this.siteRepository
      .createQueryBuilder('site')
      .where('site.contractorUUID = :contractorUUID', { contractorUUID });

    // 필터링
    if (options.state) {
      queryBuilder.andWhere('site.state = :state', { state: options.state });
    }

    if (options.search) {
      queryBuilder.andWhere('site.name LIKE :search', { 
        search: `%${options.search}%` 
      });
    }

    // 정렬
    if (options.sortBy) {
      queryBuilder.orderBy(`site.${options.sortBy}`, options.sortOrder || 'ASC');
    }

    // 페이징
    const page = options.page || 1;
    const limit = options.limit || 10;
    queryBuilder.skip((page - 1) * limit).take(limit);

    const [sites, total] = await queryBuilder.getManyAndCount();

    return {
      sites: sites.map(site => this.mapToSiteDto(site)),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  private mapToSiteDto(site: TongPlace): SiteDto {
    return {
      uuid: site.uuid,
      name: site.name,
      state: site.state,
      address: site.address,
      constructionStartDate: site.constructionStartDate.toISOString(),
      constructionEndDate: site.constructionEndDate.toISOString(),
      constructionType: site.constructionType,
      constructionAmount: site.constructionAmount,
      placeImg: site.placeImg,
      progress: this.calculateProgress(site),
    };
  }

  private calculateProgress(site: TongPlace): number {
    const now = new Date();
    const start = new Date(site.constructionStartDate);
    const end = new Date(site.constructionEndDate);
    
    if (now < start) return 0;
    if (now > end) return 100;
    
    const total = end.getTime() - start.getTime();
    const elapsed = now.getTime() - start.getTime();
    
    return Math.round((elapsed / total) * 100);
  }
}
```

## 구현 단계

### Phase 1: 기본 인프라 구축
1. NestJS 프로젝트 초기화
2. 데이터베이스 연결 설정 (기존 DB 사용)
3. 기본 모듈 구조 생성
4. JWT 인증 시스템 구축

### Phase 2: 인증 시스템 구현
1. 로그인 API 구현
2. JWT 가드 구현
3. 시공사 접근 제어 가드 구현
4. 권한 검증 로직 구현

### Phase 3: 핵심 기능 구현
1. 시공사 정보 조회 API
2. 현장 목록 조회 API
3. 현장 상세 조회 API
4. 검색 및 필터링 기능

### Phase 4: 고도화 기능
1. 현장 통계 대시보드 API
2. 페이징 및 정렬 기능 최적화
3. 캐싱 레이어 추가
4. API 문서화 (Swagger)

### Phase 5: 테스트 및 배포
1. 단위 테스트 작성
2. 통합 테스트 작성
3. 성능 테스트
4. 프로덕션 배포 준비

## 기술 스택

### Backend
- **Framework**: NestJS 10+
- **Language**: TypeScript
- **Database**: MySQL (기존 DB 활용)
- **ORM**: TypeORM
- **Authentication**: JWT
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI

### DevOps
- **Container**: Docker
- **Process Manager**: PM2
- **Environment**: Node.js 18+
- **Package Manager**: npm/yarn

## 보안 고려사항

### 1. 인증 보안
- JWT 토큰 만료 시간 설정 (Access: 1시간, Refresh: 7일)
- 토큰 갱신 메커니즘
- 로그아웃 시 토큰 무효화

### 2. 접근 제어
- 사용자는 본인이 속한 시공사의 데이터만 접근 가능
- API 레벨에서 시공사 UUID 검증
- SQL 인젝션 방지 (TypeORM 사용)

### 3. 데이터 보안
- 민감 정보 마스킹
- HTTPS 통신 강제
- 로그에 개인정보 기록 방지

## 성능 고려사항

### 1. 데이터베이스 최적화
- 인덱스 활용 (contractor_uuid, user_uuid 등)
- 쿼리 최적화 (N+1 문제 해결)
- 읽기 전용 연결 풀 설정

### 2. 캐싱 전략
- Redis를 활용한 세션 캐싱
- 자주 조회되는 데이터 캐싱
- API 응답 캐싱 (짧은 TTL)

### 3. 페이징 최적화
- 커서 기반 페이징 고려
- 적절한 페이지 사이즈 설정
- 총 건수 조회 최적화

## 모니터링 및 로깅

### 1. 로깅 전략
- 구조화된 로깅 (JSON 형태)
- 요청/응답 로깅
- 에러 로깅 및 알림

### 2. 모니터링 메트릭
- API 응답 시간
- 에러율 모니터링
- 데이터베이스 성능 모니터링

### 3. 헬스체크
- `/health` 엔드포인트
- 데이터베이스 연결 상태 확인
- 의존 서비스 상태 확인

## 확장성 고려사항

### 1. 마이크로서비스 준비
- 도메인별 모듈 분리
- 독립적인 배포 가능한 구조
- API Gateway 연동 준비

### 2. 다중 시공사 지원
- 멀티 테넌트 아키텍처 고려
- 시공사별 데이터 격리
- 확장 가능한 권한 모델

### 3. 추가 기능 확장
- 알림 시스템 연동 준비
- 파일 업로드/다운로드 기능
- 실시간 데이터 업데이트 (WebSocket)

이 설계를 바탕으로 단계적으로 구현하여 안정적이고 확장 가능한 시공사 관리자 페이지 API 서버를 구축할 수 있습니다.