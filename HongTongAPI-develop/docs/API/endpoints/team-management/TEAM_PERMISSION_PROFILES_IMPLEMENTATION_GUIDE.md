# Team Permission Profiles APIs - Implementation Guide

## 개요
이 문서는 Batch 30에서 요청된 팀 권한 프로필(Team Permission Profiles) 관리 API들의 구현 가이드를 제공합니다. 현재 이 API들은 기본 구조만 준비되어 있으며, 완전한 구현이 필요한 상태입니다.

## 미구현 API 목록

1. **GET /team-permission-profiles/:teamPermissionProfileUUID** - 팀 권한 프로필 조회
2. **PATCH /team-permission-profiles/:teamPermissionProfileUUID** - 팀 권한 프로필 업데이트  
3. **DELETE /team-permission-profiles/:teamPermissionProfileUUID** - 팀 권한 프로필 삭제

## 구현 상태 분석

### TeamPermissionProfiles 모듈 (/src/handler/team-permission-profiles/)

#### 현재 구현 상태
- ❌ **Entity**: 구현 필요
- ❌ **Service**: 존재하지 않음
- ❌ **Controller**: 빈 컨트롤러 (ApiTags만 설정)
- ❌ **DTOs**: 구현 필요
- ❌ **Provider**: 구현 필요

#### 필요한 구현 작업
전체 모듈의 완전한 구현이 필요합니다.

## 비즈니스 요구사항 분석

### 팀 기반 권한 관리 시스템
1. **팀 단위 권한 제어**: 개별 사용자가 아닌 팀 단위로 권한 관리
2. **역할 상속**: 팀 내 계층적 권한 구조 지원
3. **다중 팀 참여**: 한 사용자가 여러 팀에 소속 가능
4. **동적 권한 변경**: 실시간 권한 부여/제거
5. **감사 추적**: 권한 변경 이력 관리

### 한국 건설업 특화 요구사항
- **시공사-협력업체 계층구조**: 상위 조직의 권한이 하위 조직에 영향
- **현장별 팀 구성**: 현장마다 다른 팀 구성과 권한
- **임시 권한**: 특정 기간 동안만 유효한 권한
- **안전 관리**: 안전 관련 권한의 특별 관리

---

# Entity 및 데이터 모델 설계

## TeamPermissionProfile Entity

```typescript
// src/handler/team-permission-profiles/entities/team-permission-profile.entity.ts
import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { RemoBaseParanoidVersioningEntity } from '../../../base/remoBaseEntity';
import { ApiProperty } from '@nestjs/swagger';
import { Team } from '../../teams/entities/team.entity';
import { User } from '../../users/entities/user.entity';

export enum TeamPermissionState {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE', 
  PENDING = 'PENDING',
  SUSPENDED = 'SUSPENDED'
}

export interface TeamPermissionSet {
  // 기본 권한
  canRead: boolean;
  canWrite: boolean;
  canDelete: boolean;
  canManageMembers: boolean;
  
  // 건설 현장 특화 권한
  canManageAttendance: boolean;
  canManageSafety: boolean;
  canManageDocuments: boolean;
  canManageEquipment: boolean;
  canApproveWorkPlans: boolean;
  
  // 관리 권한
  canManageTeamSettings: boolean;
  canViewReports: boolean;
  canManagePermissions: boolean;
}

@Entity()
export class TeamPermissionProfile extends RemoBaseParanoidVersioningEntity {
  @ApiProperty({ description: '팀 UUID' })
  @Column({ nullable: false })
  teamUUID: string;

  @ApiProperty({ description: '사용자 UUID' })
  @Column({ nullable: false })
  userUUID: string;

  @ApiProperty({ description: '팀 내 역할' })
  @Column({ nullable: false })
  role: string; // LEADER, MEMBER, VIEWER 등

  @ApiProperty({ description: '권한 상태' })
  @Column({ type: 'enum', enum: TeamPermissionState, default: TeamPermissionState.ACTIVE })
  state: TeamPermissionState;

  @ApiProperty({ description: '상세 권한 설정' })
  @Column({ type: 'json' })
  permissions: TeamPermissionSet;

  @ApiProperty({ description: '권한 유효 시작일' })
  @Column({ nullable: true })
  validFrom?: Date;

  @ApiProperty({ description: '권한 유효 종료일' })
  @Column({ nullable: true })
  validUntil?: Date;

  @ApiProperty({ description: '권한 부여자 UUID' })
  @Column({ nullable: false })
  grantedBy: string;

  @ApiProperty({ description: '부여 사유' })
  @Column({ type: 'text', nullable: true })
  grantReason?: string;

  // Relations
  @ManyToOne(() => Team)
  @JoinColumn({ name: 'teamUUID', referencedColumnName: 'uuid' })
  team: Team;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userUUID', referencedColumnName: 'uuid' })
  user: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'grantedBy', referencedColumnName: 'uuid' })
  grantor: User;
}
```

## DTO 클래스 설계

```typescript
// src/handler/team-permission-profiles/dto/team-permission-profile.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsEnum, IsOptional, IsBoolean, IsString, IsDateString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { TeamPermissionState, TeamPermissionSet } from '../entities/team-permission-profile.entity';

export class TeamPermissionSetDto implements TeamPermissionSet {
  @ApiProperty({ description: '읽기 권한' })
  @IsBoolean()
  canRead: boolean;

  @ApiProperty({ description: '쓰기 권한' })
  @IsBoolean()
  canWrite: boolean;

  @ApiProperty({ description: '삭제 권한' })
  @IsBoolean()
  canDelete: boolean;

  @ApiProperty({ description: '멤버 관리 권한' })
  @IsBoolean()
  canManageMembers: boolean;

  @ApiProperty({ description: '출석 관리 권한' })
  @IsBoolean()
  canManageAttendance: boolean;

  @ApiProperty({ description: '안전 관리 권한' })
  @IsBoolean()
  canManageSafety: boolean;

  @ApiProperty({ description: '문서 관리 권한' })
  @IsBoolean()
  canManageDocuments: boolean;

  @ApiProperty({ description: '장비 관리 권한' })
  @IsBoolean()
  canManageEquipment: boolean;

  @ApiProperty({ description: '작업 계획 승인 권한' })
  @IsBoolean()
  canApproveWorkPlans: boolean;

  @ApiProperty({ description: '팀 설정 관리 권한' })
  @IsBoolean()
  canManageTeamSettings: boolean;

  @ApiProperty({ description: '보고서 조회 권한' })
  @IsBoolean()
  canViewReports: boolean;

  @ApiProperty({ description: '권한 관리 권한' })
  @IsBoolean()
  canManagePermissions: boolean;
}

export class CreateTeamPermissionProfileDto {
  @ApiProperty({ description: '팀 UUID' })
  @IsUUID(4)
  teamUUID: string;

  @ApiProperty({ description: '사용자 UUID' })
  @IsUUID(4)
  userUUID: string;

  @ApiProperty({ description: '팀 내 역할' })
  @IsString()
  role: string;

  @ApiProperty({ description: '권한 설정' })
  @ValidateNested()
  @Type(() => TeamPermissionSetDto)
  permissions: TeamPermissionSetDto;

  @ApiProperty({ description: '권한 유효 시작일', required: false })
  @IsOptional()
  @IsDateString()
  validFrom?: string;

  @ApiProperty({ description: '권한 유효 종료일', required: false })
  @IsOptional()
  @IsDateString()
  validUntil?: string;

  @ApiProperty({ description: '부여 사유', required: false })
  @IsOptional()
  @IsString()
  grantReason?: string;
}

export class UpdateTeamPermissionProfileDto {
  @ApiProperty({ description: '팀 내 역할', required: false })
  @IsOptional()
  @IsString()
  role?: string;

  @ApiProperty({ description: '권한 상태', required: false })
  @IsOptional()
  @IsEnum(TeamPermissionState)
  state?: TeamPermissionState;

  @ApiProperty({ description: '권한 설정', required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => TeamPermissionSetDto)
  permissions?: TeamPermissionSetDto;

  @ApiProperty({ description: '권한 유효 시작일', required: false })
  @IsOptional()
  @IsDateString()
  validFrom?: string;

  @ApiProperty({ description: '권한 유효 종료일', required: false })
  @IsOptional()
  @IsDateString()
  validUntil?: string;

  @ApiProperty({ description: '변경 사유', required: false })
  @IsOptional()
  @IsString()
  updateReason?: string;
}

export class FindTeamPermissionProfileDto {
  @ApiProperty({ description: '팀 UUID', required: false })
  @IsOptional()
  @IsUUID(4)
  teamUUID?: string;

  @ApiProperty({ description: '사용자 UUID', required: false })
  @IsOptional()
  @IsUUID(4)
  userUUID?: string;

  @ApiProperty({ description: '권한 상태', required: false })
  @IsOptional()
  @IsEnum(TeamPermissionState)
  state?: TeamPermissionState;

  @ApiProperty({ description: '역할', required: false })
  @IsOptional()
  @IsString()
  role?: string;
}
```

---

# GET /team-permission-profiles/:teamPermissionProfileUUID

## API 스펙 (구현 필요)

### 개요
특정 팀 권한 프로필의 상세 정보를 조회하는 API입니다. 팀 멤버의 권한 현황과 유효성을 확인할 수 있습니다.

### 비즈니스 로직
1. **권한 프로필 조회**: 지정된 UUID의 팀 권한 프로필 정보 반환
2. **권한 유효성 검증**: 현재 시간 기준으로 권한이 유효한지 확인
3. **관련 정보 포함**: 팀, 사용자, 권한 부여자 정보 포함
4. **접근 권한 검증**: 요청자가 해당 정보에 접근할 권한이 있는지 확인

### Request

#### Method & Path
- **Method**: `GET`
- **Path**: `/v1/team-permission-profiles/{teamPermissionProfileUUID}`
- **Authentication**: Bearer Token (JWT User Guard + Role Guard)

#### Path Parameters
```typescript
{
  "teamPermissionProfileUUID": string  // UUID v4 형식
}
```

### Response Schema
```json
{
  "uuid": "string",
  "teamUUID": "string", 
  "userUUID": "string",
  "role": "LEADER",
  "state": "ACTIVE",
  "permissions": {
    "canRead": true,
    "canWrite": true,
    "canDelete": false,
    "canManageMembers": true,
    "canManageAttendance": true,
    "canManageSafety": true,
    "canManageDocuments": true,
    "canManageEquipment": false,
    "canApproveWorkPlans": true,
    "canManageTeamSettings": false,
    "canViewReports": true,
    "canManagePermissions": false
  },
  "validFrom": "2025-01-01T00:00:00.000Z",
  "validUntil": "2025-12-31T23:59:59.000Z",
  "grantedBy": "string",
  "grantReason": "팀 리더 임명",
  "isCurrentlyValid": true,
  "team": {
    "uuid": "string",
    "name": "현장 안전 관리팀",
    "description": "현장 안전 및 보안 담당팀"
  },
  "user": {
    "uuid": "string",
    "name": "김현장",
    "email": "manager@company.com",
    "phone": "010-1234-5678"
  },
  "grantor": {
    "uuid": "string", 
    "name": "박소장",
    "role": "PROJECT_MANAGER"
  },
  "createdAt": "2025-01-15T10:30:00.000Z",
  "updatedAt": "2025-02-01T14:20:00.000Z"
}
```

### Implementation
```typescript
// TeamPermissionProfilesController (구현 필요)
@Get('/:teamPermissionProfileUUID')
@ApiOperation({
  summary: 'Get team permission profile',
  description: 'Team-based access control and permissions'
})
@ApiBearerAuth('authorization')
@UseGuards(JWTUserGuard, RoleGuard)
async getTeamPermissionProfile(
  @Param('teamPermissionProfileUUID') teamPermissionProfileUUID: string,
  @Req() req: Request
) {
  try {
    const profile = await this.teamPermissionProfilesService.findOneWithRelations(
      teamPermissionProfileUUID
    );

    if (!profile) {
      throw new NotFoundException('Team permission profile not found');
    }

    // 권한 유효성 검증
    const now = new Date();
    const isCurrentlyValid = 
      profile.state === TeamPermissionState.ACTIVE &&
      (!profile.validFrom || profile.validFrom <= now) &&
      (!profile.validUntil || profile.validUntil >= now);

    return {
      ...profile,
      isCurrentlyValid,
      team: {
        uuid: profile.team.uuid,
        name: profile.team.name,
        description: profile.team.description
      },
      user: {
        uuid: profile.user.uuid,
        name: profile.user.profile.name,
        email: profile.user.email,
        phone: profile.user.profile.phone
      },
      grantor: {
        uuid: profile.grantor.uuid,
        name: profile.grantor.profile.name,
        role: profile.grantor.role
      }
    };
  } catch (error) {
    if (error instanceof NotFoundException) {
      throw error;
    }
    throw new BadRequestException('Failed to retrieve team permission profile');
  }
}
```

---

# PATCH /team-permission-profiles/:teamPermissionProfileUUID

## API 스펙 (구현 필요)

### 개요
기존 팀 권한 프로필의 설정을 업데이트하는 API입니다. 역할 변경, 권한 수정, 상태 변경 등을 지원합니다.

### 비즈니스 로직
1. **부분 업데이트**: 전달된 필드만 업데이트
2. **권한 검증**: 요청자가 해당 권한을 변경할 수 있는지 검증
3. **변경 이력**: 권한 변경 사항을 로그에 기록
4. **즉시 반영**: 변경된 권한은 즉시 시스템에 반영

### Request

#### Method & Path
- **Method**: `PATCH`
- **Path**: `/v1/team-permission-profiles/{teamPermissionProfileUUID}`
- **Authentication**: Bearer Token (JWT User Guard + Role Guard)

#### Request Body Schema
```typescript
{
  "role"?: "LEADER" | "MEMBER" | "VIEWER",
  "state"?: "ACTIVE" | "INACTIVE" | "PENDING" | "SUSPENDED",
  "permissions"?: {
    "canRead"?: boolean,
    "canWrite"?: boolean,
    "canDelete"?: boolean,
    "canManageMembers"?: boolean,
    "canManageAttendance"?: boolean,
    "canManageSafety"?: boolean,
    "canManageDocuments"?: boolean,
    "canManageEquipment"?: boolean,
    "canApproveWorkPlans"?: boolean,
    "canManageTeamSettings"?: boolean,
    "canViewReports"?: boolean,
    "canManagePermissions"?: boolean
  },
  "validFrom"?: string,
  "validUntil"?: string,
  "updateReason": string
}
```

### Response Schema
```json
{
  "uuid": "string",
  "updatedFields": ["role", "permissions"],
  "previousValues": {
    "role": "MEMBER",
    "permissions": { ... }
  },
  "newValues": {
    "role": "LEADER", 
    "permissions": { ... }
  },
  "updatedBy": "string",
  "updatedAt": "2025-08-28T10:30:00.000Z",
  "updateReason": "승진으로 인한 권한 승격",
  "changeLog": {
    "id": "string",
    "timestamp": "2025-08-28T10:30:00.000Z"
  }
}
```

### Implementation
```typescript
// TeamPermissionProfilesController (구현 필요)
@Patch('/:teamPermissionProfileUUID')
@ApiOperation({
  summary: 'Update team permissions',
  description: 'Dynamic team permission management'
})
@ApiBearerAuth('authorization')
@UseGuards(JWTUserGuard, RoleGuard)
async updateTeamPermissions(
  @Param('teamPermissionProfileUUID') teamPermissionProfileUUID: string,
  @Body() updateDto: UpdateTeamPermissionProfileDto,
  @Req() req: Request
) {
  try {
    const updatedBy = req.decodedToken.user.user.uuid;

    // 기존 프로필 조회
    const existingProfile = await this.teamPermissionProfilesService.findOne(
      teamPermissionProfileUUID
    );

    if (!existingProfile) {
      throw new NotFoundException('Team permission profile not found');
    }

    // 권한 검증 - 요청자가 해당 팀의 관리 권한이 있는지 확인
    await this.teamPermissionProfilesService.validateUpdatePermission(
      updatedBy, 
      existingProfile.teamUUID
    );

    // 업데이트 실행
    const result = await this.teamPermissionProfilesService.updateProfile(
      teamPermissionProfileUUID,
      updateDto,
      updatedBy
    );

    return {
      uuid: teamPermissionProfileUUID,
      updatedFields: Object.keys(updateDto).filter(key => key !== 'updateReason'),
      previousValues: result.previousValues,
      newValues: result.newValues,
      updatedBy,
      updatedAt: new Date().toISOString(),
      updateReason: updateDto.updateReason,
      changeLog: result.changeLog
    };
  } catch (error) {
    if (error instanceof NotFoundException || error instanceof ForbiddenException) {
      throw error;
    }
    throw new BadRequestException('Failed to update team permission profile');
  }
}
```

---

# DELETE /team-permission-profiles/:teamPermissionProfileUUID

## API 스펙 (구현 필요)

### 개요
팀 권한 프로필을 삭제하는 API입니다. 팀에서 멤버를 제거하거나 권한을 완전히 철회할 때 사용됩니다.

### 비즈니스 로직
1. **Soft Delete**: 실제 데이터는 유지하고 deleted_at 타임스탬프로 삭제 표시
2. **권한 검증**: 삭제 권한이 있는 사용자만 실행 가능
3. **연관 데이터 처리**: 관련된 권한 캐시 무효화
4. **삭제 이력**: 삭제 사유와 담당자 정보 로그 기록

### Request

#### Method & Path
- **Method**: `DELETE`
- **Path**: `/v1/team-permission-profiles/{teamPermissionProfileUUID}`
- **Authentication**: Bearer Token (JWT User Guard + Role Guard)

#### Query Parameters
```typescript
{
  "reason": string  // 필수: 삭제 사유
}
```

### Response Schema
```json
{
  "uuid": "string",
  "deletedAt": "2025-08-28T10:30:00.000Z",
  "deletedBy": "string",
  "reason": "팀 재편성으로 인한 권한 재배치",
  "previousState": {
    "role": "MEMBER",
    "state": "ACTIVE",
    "teamName": "현장 안전 관리팀",
    "userName": "김직원"
  },
  "message": "Team permission profile deleted successfully"
}
```

### Implementation
```typescript
// TeamPermissionProfilesController (구현 필요)
@Delete('/:teamPermissionProfileUUID')
@ApiOperation({
  summary: 'Delete team permission profile',
  description: 'Team permission lifecycle management'
})
@ApiBearerAuth('authorization')
@UseGuards(JWTUserGuard, RoleGuard)
async deleteTeamPermissionProfile(
  @Param('teamPermissionProfileUUID') teamPermissionProfileUUID: string,
  @Query('reason') reason: string,
  @Req() req: Request
) {
  try {
    const deletedBy = req.decodedToken.user.user.uuid;

    if (!reason) {
      throw new BadRequestException('Deletion reason is required');
    }

    // 기존 프로필 조회
    const existingProfile = await this.teamPermissionProfilesService.findOneWithRelations(
      teamPermissionProfileUUID
    );

    if (!existingProfile) {
      throw new NotFoundException('Team permission profile not found');
    }

    // 삭제 권한 검증
    await this.teamPermissionProfilesService.validateDeletePermission(
      deletedBy,
      existingProfile.teamUUID
    );

    // 삭제 실행
    const result = await this.teamPermissionProfilesService.softDelete(
      teamPermissionProfileUUID,
      {
        deletedBy,
        reason
      }
    );

    // 권한 캐시 무효화
    await this.cacheService.invalidateUserPermissions(existingProfile.userUUID);

    return {
      uuid: teamPermissionProfileUUID,
      deletedAt: result.deletedAt,
      deletedBy,
      reason,
      previousState: {
        role: existingProfile.role,
        state: existingProfile.state,
        teamName: existingProfile.team.name,
        userName: existingProfile.user.profile.name
      },
      message: 'Team permission profile deleted successfully'
    };
  } catch (error) {
    if (error instanceof NotFoundException || error instanceof ForbiddenException) {
      throw error;
    }
    throw new BadRequestException('Failed to delete team permission profile');
  }
}
```

## Service 구현 가이드

### TeamPermissionProfilesService

```typescript
// src/handler/team-permission-profiles/team-permission-profiles.service.ts
import { Injectable, Inject, NotFoundException, ForbiddenException } from '@nestjs/common';
import { Repository, QueryRunner } from 'typeorm';
import { TEAM_PERMISSION_PROFILE_REPOSITORY } from '../../../constants/ProvideConstants';
import { TeamPermissionProfile } from './entities/team-permission-profile.entity';
import { CreateTeamPermissionProfileDto, UpdateTeamPermissionProfileDto } from './dto/team-permission-profile.dto';

@Injectable()
export class TeamPermissionProfilesService {
  constructor(
    @Inject(TEAM_PERMISSION_PROFILE_REPOSITORY)
    private readonly teamPermissionProfileRepository: Repository<TeamPermissionProfile>
  ) {}

  async findOne(uuid: string): Promise<TeamPermissionProfile | null> {
    return await this.teamPermissionProfileRepository.findOne({
      where: { uuid }
    });
  }

  async findOneWithRelations(uuid: string): Promise<TeamPermissionProfile | null> {
    return await this.teamPermissionProfileRepository.findOne({
      where: { uuid },
      relations: ['team', 'user', 'user.profile', 'grantor', 'grantor.profile']
    });
  }

  async create(
    createDto: CreateTeamPermissionProfileDto,
    grantedBy: string,
    queryRunner?: QueryRunner
  ): Promise<TeamPermissionProfile> {
    const repository = queryRunner ? 
      queryRunner.manager.getRepository(TeamPermissionProfile) : 
      this.teamPermissionProfileRepository;

    const profile = repository.create({
      ...createDto,
      grantedBy,
      validFrom: createDto.validFrom ? new Date(createDto.validFrom) : null,
      validUntil: createDto.validUntil ? new Date(createDto.validUntil) : null
    });

    return await repository.save(profile);
  }

  async updateProfile(
    uuid: string,
    updateDto: UpdateTeamPermissionProfileDto,
    updatedBy: string,
    queryRunner?: QueryRunner
  ): Promise<{
    previousValues: any;
    newValues: any;
    changeLog: any;
  }> {
    const repository = queryRunner ? 
      queryRunner.manager.getRepository(TeamPermissionProfile) : 
      this.teamPermissionProfileRepository;

    const existingProfile = await repository.findOne({ where: { uuid } });
    if (!existingProfile) {
      throw new NotFoundException('Team permission profile not found');
    }

    // 이전 값 저장
    const previousValues = {
      role: existingProfile.role,
      state: existingProfile.state,
      permissions: existingProfile.permissions,
      validFrom: existingProfile.validFrom,
      validUntil: existingProfile.validUntil
    };

    // 업데이트 적용
    Object.assign(existingProfile, {
      ...updateDto,
      validFrom: updateDto.validFrom ? new Date(updateDto.validFrom) : existingProfile.validFrom,
      validUntil: updateDto.validUntil ? new Date(updateDto.validUntil) : existingProfile.validUntil,
      updatedAt: new Date()
    });

    const updatedProfile = await repository.save(existingProfile);

    // 변경 로그 생성
    const changeLog = await this.createChangeLog({
      profileUUID: uuid,
      changedBy: updatedBy,
      previousValues,
      newValues: {
        role: updatedProfile.role,
        state: updatedProfile.state,
        permissions: updatedProfile.permissions,
        validFrom: updatedProfile.validFrom,
        validUntil: updatedProfile.validUntil
      },
      reason: updateDto.updateReason
    });

    return {
      previousValues,
      newValues: updatedProfile,
      changeLog
    };
  }

  async softDelete(
    uuid: string,
    deleteInfo: { deletedBy: string; reason: string },
    queryRunner?: QueryRunner
  ): Promise<{ deletedAt: Date }> {
    const repository = queryRunner ? 
      queryRunner.manager.getRepository(TeamPermissionProfile) : 
      this.teamPermissionProfileRepository;

    const profile = await repository.findOne({ where: { uuid } });
    if (!profile) {
      throw new NotFoundException('Team permission profile not found');
    }

    const deletedAt = new Date();
    profile.deletedAt = deletedAt;

    await repository.save(profile);

    // 삭제 로그 생성
    await this.createDeletionLog({
      profileUUID: uuid,
      deletedBy: deleteInfo.deletedBy,
      reason: deleteInfo.reason,
      deletedAt
    });

    return { deletedAt };
  }

  async validateUpdatePermission(requestorUUID: string, teamUUID: string): Promise<void> {
    // 요청자가 팀 관리 권한이 있는지 확인
    const requestorPermission = await this.teamPermissionProfileRepository.findOne({
      where: {
        userUUID: requestorUUID,
        teamUUID,
        state: TeamPermissionState.ACTIVE
      }
    });

    if (!requestorPermission || !requestorPermission.permissions.canManagePermissions) {
      throw new ForbiddenException('Insufficient permissions to update team permissions');
    }
  }

  async validateDeletePermission(requestorUUID: string, teamUUID: string): Promise<void> {
    // 삭제는 더 높은 권한이 필요 (팀 설정 관리 권한)
    const requestorPermission = await this.teamPermissionProfileRepository.findOne({
      where: {
        userUUID: requestorUUID,
        teamUUID,
        state: TeamPermissionState.ACTIVE
      }
    });

    if (!requestorPermission || 
        (!requestorPermission.permissions.canManageTeamSettings && 
         !requestorPermission.permissions.canManagePermissions)) {
      throw new ForbiddenException('Insufficient permissions to delete team permissions');
    }
  }

  private async createChangeLog(logData: any): Promise<any> {
    // 변경 이력 로그 생성 로직
    // 실제 구현에서는 별도의 ChangeLog 테이블에 저장
    return {
      id: 'change-log-' + Date.now(),
      timestamp: new Date()
    };
  }

  private async createDeletionLog(logData: any): Promise<any> {
    // 삭제 이력 로그 생성 로직
    return {
      id: 'deletion-log-' + Date.now(),
      timestamp: new Date()
    };
  }
}
```

## 데이터베이스 마이그레이션

### 테이블 생성
```sql
CREATE TABLE team_permission_profile (
  uuid VARCHAR(36) PRIMARY KEY,
  teamUUID VARCHAR(36) NOT NULL,
  userUUID VARCHAR(36) NOT NULL, 
  role VARCHAR(50) NOT NULL,
  state ENUM('ACTIVE', 'INACTIVE', 'PENDING', 'SUSPENDED') DEFAULT 'ACTIVE',
  permissions JSON NOT NULL,
  validFrom DATETIME NULL,
  validUntil DATETIME NULL,
  grantedBy VARCHAR(36) NOT NULL,
  grantReason TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  version INT DEFAULT 1,
  
  INDEX idx_team_permission_team (teamUUID),
  INDEX idx_team_permission_user (userUUID), 
  INDEX idx_team_permission_state (state),
  INDEX idx_team_permission_valid (validFrom, validUntil),
  UNIQUE KEY uk_team_user_active (teamUUID, userUUID, deleted_at),
  
  FOREIGN KEY (teamUUID) REFERENCES teams(uuid),
  FOREIGN KEY (userUUID) REFERENCES users(uuid),
  FOREIGN KEY (grantedBy) REFERENCES users(uuid)
);

CREATE TABLE team_permission_change_log (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  profileUUID VARCHAR(36) NOT NULL,
  changedBy VARCHAR(36) NOT NULL,
  changeType ENUM('CREATE', 'UPDATE', 'DELETE') NOT NULL,
  previousValues JSON NULL,
  newValues JSON NULL,
  reason TEXT NULL,
  changedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_change_log_profile (profileUUID),
  INDEX idx_change_log_user (changedBy),
  INDEX idx_change_log_date (changedAt)
);
```

## 구현 로드맵

### Phase 1: 기본 구조 구현 (2-3일)
1. Entity 및 DTO 클래스 작성
2. Repository Provider 설정
3. Service 기본 CRUD 메서드 구현
4. Controller 엔드포인트 추가

### Phase 2: 비즈니스 로직 구현 (3-4일)
1. 권한 검증 로직 추가
2. 변경 이력 관리 시스템
3. 권한 유효성 검증
4. 캐시 시스템 연동

### Phase 3: 통합 및 테스트 (2-3일)
1. 기존 시스템과의 통합
2. 권한 상속 로직 구현
3. 성능 최적화
4. 단위 테스트 및 E2E 테스트

### Phase 4: 문서화 및 배포 (1-2일)
1. API 문서 완성
2. 사용자 가이드 작성
3. 배포 및 모니터링 설정

## 보안 고려사항

### 권한 에스컬레이션 방지
- 사용자가 자신보다 높은 권한을 부여하는 것 방지
- 팀 리더만 멤버 권한을 관리할 수 있도록 제한

### 감사 및 추적
- 모든 권한 변경 사항을 상세히 로그 기록
- 변경 사유 및 승인자 정보 필수 기록

### 권한 유효성 관리
- 시간 기반 권한 만료 자동 처리
- 비활성 사용자 권한 자동 정리

---
**구현 상태**: 계획 단계  
**예상 구현 기간**: 2-3주  
**담당자**: 개발팀  
**업데이트**: 2025-08-28