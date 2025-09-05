import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  JOB_TITLES_REPOSITORY,
  TEAM_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import {
  Equal,
  FindManyOptions,
  FindOneOptions,
  QueryRunner,
  Repository,
} from 'typeorm';
import { Team } from '../teams/entities/team.entity';
import { User } from '../users/entities/user.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { CreateTeamPermissionDto } from '../permissions/dto/create-permission.dto';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { JobTitleDefaultSelect } from '../job-titles/constants/job-title.default-select';
import { TeamDefaultSelect } from '../teams/constants/team.default-select';
import { UserWithoutPasswordSelect } from '../users/constants/user.default-select';
import { TeamPermission } from './entities/team-permission.entity';
import { FindTeamPermissionDto } from '../permissions/dto/find-permission.dto';
import { UpsertTeamPermissionDto } from './dto/upsert-team-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { UpdatePermissionDto } from '../permissions/dto/update-permission.dto';
import { findUser } from '../../utils/findRelations/find-user';
import { findJobTitle } from '../../utils/findRelations/find-job-title';
import { TeamPermissionWithPKSelect } from './constants/team-permission.default-select';

@Injectable()
export class TeamPermissionsService {
  constructor(
    @Inject(TEAM_PERMISSIONS_REPOSITORY)
    private teamPermissionsRepository: Repository<TeamPermission>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
  ) {}

  async findRelation(
    params: CreateTeamPermissionDto,
    queryRunner?: QueryRunner,
  ) {
    let user: User;
    let provider: User;
    let jobTitle: JobTitle;
    let team: Team;
    if (queryRunner) {
      [user, team] = await Promise.all([
        queryRunner.manager.findOne<User>(User, {
          select: UserWithoutPasswordSelect,
          where: {
            uuid: params.userUUID,
          },
        }),
        queryRunner.manager.findOne<Team>(Team, {
          select: TeamDefaultSelect,
          where: {
            uuid: params.teamUUID,
          },
        }),
      ]);
      if (params.providerUUID) {
        provider = await queryRunner.manager.findOne<User>(User, {
          select: UserWithoutPasswordSelect,
          where: {
            uuid: params.providerUUID,
          },
        });
      }
      if (params.jobTitleUUID) {
        jobTitle = await queryRunner.manager.findOne<JobTitle>(JobTitle, {
          select: JobTitleDefaultSelect,
          where: {
            uuid: params.jobTitleUUID,
          },
        });
      }
    } else {
      [user, team] = await Promise.all([
        this.usersRepository.findOne({
          select: UserWithoutPasswordSelect,
          where: {
            uuid: params.userUUID,
          },
        }),
        this.teamsRepository.findOne({
          select: TeamDefaultSelect,
          where: {
            uuid: params.teamUUID,
          },
        }),
      ]);
      if (params.providerUUID) {
        provider = await this.usersRepository.findOne({
          select: UserWithoutPasswordSelect,
          where: {
            uuid: params.providerUUID,
          },
        });
      }
      if (params.jobTitleUUID) {
        jobTitle = await this.jobTitlesRepository.findOne({
          select: JobTitleDefaultSelect,
          where: {
            uuid: params.jobTitleUUID,
          },
        });
      }
    }
    if (!user) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
      });
    }
    if (!team) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} team.`,
      });
    }
    if (params.providerUUID && !provider) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} provider.`,
      });
    }
    if (params.jobTitleUUID && !jobTitle) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} job title.`,
      });
    }

    return { user, provider, jobTitle, team };
  }

  async createTeamPermission(
    params: CreateTeamPermissionDto,
    queryRunner?: QueryRunner,
  ): Promise<TeamPermission> {
    /**
     * team permission check
     * 권한은 VIEWER포함해서 2개까지 가질 수 있다.
     */
    const teamPermissions = await this.findAllTeamPermission(
      new FindTeamPermissionDto({
        userUUID: params.userUUID,
        teamUUID: params.teamUUID,
      }),
      true,
      queryRunner,
    );
    if (teamPermissions.length === 2) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} cannot have more than two team permission.`,
      });
    } else if (teamPermissions.length === 1) {
      if (
        teamPermissions[0].role !== USER_TYPE.VIEWER &&
        params.role !== USER_TYPE.VIEWER
      ) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} already have ${teamPermissions[0].role} team permission.`,
        });
      }
    }

    const { user, provider, jobTitle, team } = await this.findRelation(
      params,
      queryRunner,
    );
    if (queryRunner) {
      const teamPermission = queryRunner.manager.create(TeamPermission);
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key.includes('UUID')) return;
          teamPermission[key] = value;
        }
      });
      teamPermission.user = user;
      teamPermission.provider = provider;
      teamPermission.jobTitle = jobTitle;
      teamPermission.team = team;
      await queryRunner.manager.save(TeamPermission, teamPermission);
      delete teamPermission.provider;
      delete teamPermission.jobTitle;
      return teamPermission;
    } else {
      const teamPermission = this.teamPermissionsRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key.includes('UUID')) return;
          teamPermission[key] = value;
        }
      });
      teamPermission.user = user;
      teamPermission.provider = provider;
      teamPermission.jobTitle = jobTitle;
      teamPermission.team = team;
      await teamPermission.save();
      delete teamPermission.provider;
      delete teamPermission.jobTitle;
      return teamPermission;
    }
  }

  async findAllTeamPermission(
    params: FindTeamPermissionDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<TeamPermission[]> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = Equal(params.userUUID);
        } else if (key === 'teamUUID') {
          where['team'] = Equal(params.teamUUID);
        } else {
          where[key] = value;
        }
      }
    });
    const findManyOptions: FindManyOptions<TeamPermission> = {
      select: TeamPermissionWithPKSelect,
      withDeleted: withDeleted ? withDeleted : false,
      where,
    };
    if (queryRunner) {
      const teamPermission = await queryRunner.manager.find<TeamPermission>(
        TeamPermission,
        findManyOptions,
      );
      return teamPermission;
    } else {
      const teamPermission = await this.teamPermissionsRepository.find(
        findManyOptions,
      );
      return teamPermission;
    }
  }

  async findOneTeamPermission(
    params: FindTeamPermissionDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<TeamPermission> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = Equal(params.userUUID);
        } else if (key === 'teamUUID') {
          where['team'] = Equal(params.teamUUID);
        } else {
          where[key] = value;
        }
      }
    });
    const findOneOptions: FindOneOptions<TeamPermission> = {
      withDeleted: withDeleted ? withDeleted : false,
      where,
    };
    if (queryRunner) {
      const teamPermission = await queryRunner.manager.findOne<TeamPermission>(
        TeamPermission,
        findOneOptions,
      );
      return teamPermission;
    } else {
      const teamPermission = await this.teamPermissionsRepository.findOne(
        findOneOptions,
      );
      return teamPermission;
    }
  }

  async upsertTeamPermission(
    teamPermission: TeamPermission | null,
    teamViewerPermission: TeamPermission | null,
    params: UpsertTeamPermissionDto,
    queryRunner?: QueryRunner,
  ) {
    if (teamPermission) {
      if (queryRunner) {
        const { user, provider, jobTitle, team } = await this.findRelation(
          params,
          queryRunner,
        );
        if (provider) teamPermission.provider = provider;
        if (jobTitle) teamPermission.jobTitle = jobTitle;
        if (params.role) teamPermission.role = USER_TYPE[params.role];
        if (params.state) teamPermission.state = params.state;
        if (params.isIncludeAttendanceAggregation !== undefined) {
          if (!params.isIncludeAttendanceAggregation) {
            const createViewerParam = new CreateTeamPermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              userUUID: params.userUUID,
              providerUUID: params.providerUUID,
              jobTitleUUID: jobTitle ? jobTitle.uuid : null,
              teamUUID: params.teamUUID,
              role: USER_TYPE.VIEWER,
            });
            await this.createTeamPermission(createViewerParam, queryRunner);
          } else {
            if (teamViewerPermission) {
              await queryRunner.manager.remove(
                TeamPermission,
                teamViewerPermission,
              );
            }
          }
        }
        await queryRunner.manager.update(
          TeamPermission,
          { uuid: teamPermission.uuid },
          teamPermission,
        );
        return teamPermission;
      }
      const { user, provider, jobTitle, team } = await this.findRelation(
        params,
      );
      if (provider) teamPermission.provider = provider;
      if (jobTitle) teamPermission.jobTitle = jobTitle;
      if (params.role) teamPermission.role = USER_TYPE[params.role];
      if (params.state) teamPermission.state = params.state;
      if (params.isIncludeAttendanceAggregation !== undefined) {
        if (!params.isIncludeAttendanceAggregation) {
          const createViewerParam = new CreateTeamPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: params.userUUID,
            providerUUID: params.providerUUID,
            jobTitleUUID: jobTitle ? jobTitle.uuid : null,
            teamUUID: params.teamUUID,
            role: USER_TYPE.VIEWER,
          });
          await this.createTeamPermission(createViewerParam);
        } else {
          if (teamViewerPermission) {
            await teamViewerPermission.remove();
          }
        }
      }
      await this.teamPermissionsRepository.update(
        { uuid: teamPermission.uuid },
        teamPermission,
      );
      return teamPermission;
    } else {
      if (queryRunner) {
        return await this.createTeamPermission(params, queryRunner);
      } else {
        return await this.createTeamPermission(params);
      }
    }
  }

  async updateTeamPermission(
    updateTeamPermission: TeamPermission,
    params: UpdatePermissionDto,
    queryRunner?: QueryRunner,
  ) {
    if (updateTeamPermission) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          updateTeamPermission[key] = value;
        }
      });
      if (params.providerUUID) {
        const provider = await findUser(
          params.providerUUID,
          this.usersRepository,
          queryRunner,
        );
        updateTeamPermission.provider = provider;
      }
      if (params.jobTitleUUID) {
        const jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
        updateTeamPermission.jobTitle = jobTitle;
      }

      if (queryRunner) {
        await queryRunner.manager.update<TeamPermission>(
          TeamPermission,
          { uuid: updateTeamPermission.uuid },
          updateTeamPermission,
        );
      } else {
        await this.teamPermissionsRepository.update(
          { uuid: updateTeamPermission.uuid },
          updateTeamPermission,
        );
      }
      return updateTeamPermission;
    } else {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} team permission.`,
      });
    }
  }

  async removeTeamPermission(
    params: FindTeamPermissionDto,
    queryRunner?: QueryRunner,
  ) {
    const teamPermission = await this.findOneTeamPermission(
      params,
      false,
      queryRunner,
    );
    if (teamPermission) {
      if (queryRunner) {
        const removedTeamPermission = await queryRunner.manager.remove(
          TeamPermission,
          teamPermission,
        );
        return removedTeamPermission;
      } else {
        const removedTeamPermission =
          await this.teamPermissionsRepository.remove(teamPermission);
        return removedTeamPermission;
      }
    }
  }

  async recoverTeamPermission(
    teamPermission: TeamPermission,
    queryRunner?: QueryRunner,
  ) {
    let recoverTeamPermission: TeamPermission;
    if (queryRunner) {
      recoverTeamPermission = await queryRunner.manager.recover(
        TeamPermission,
        teamPermission,
      );
    } else {
      recoverTeamPermission = await this.teamPermissionsRepository.recover(
        teamPermission,
      );
    }
    return recoverTeamPermission;
  }
}
