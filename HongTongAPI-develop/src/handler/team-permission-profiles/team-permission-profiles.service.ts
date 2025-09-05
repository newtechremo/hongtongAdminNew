import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  JOB_TITLES_REPOSITORY,
  TEAM_PERMISSION_PROFILES_REPOSITORY,
  TEAM_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TeamPermissionProfile } from './entities/team-permission-profile.entity';
import { User } from '../users/entities/user.entity';
import { Team } from '../teams/entities/team.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import {
  Equal,
  FindManyOptions,
  FindOneOptions,
  QueryRunner,
  Repository,
  UpdateResult,
} from 'typeorm';
import { CreateTeamPermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { FindTeamPermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { UpsertTeamPermissionDto } from '../team-permissions/dto/upsert-team-permission.dto';
import {
  UpdateAffiliationFromTeamToTeamPermissionProfileDto,
  UpdatePermissionProfileDto,
} from '../permissions/dto/update-permission-profile.dto';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { findJobTitle } from '../../utils/findRelations/find-job-title';

@Injectable()
export class TeamPermissionProfilesService {
  constructor(
    @Inject(TEAM_PERMISSION_PROFILES_REPOSITORY)
    private teamPermissionProfilesRepository: Repository<TeamPermissionProfile>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
    @Inject(TEAM_PERMISSIONS_REPOSITORY)
    private teamPermissionsRepository: Repository<TeamPermission>,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
  ) {}

  async findUserTeamAndPermission(
    params: CreateTeamPermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    user: User;
    team: Team;
    teamPermission: TeamPermission;
  }> {
    let user: User;
    let team: Team;
    let teamPermission: TeamPermission;
    if (queryRunner) {
      [user, team, teamPermission] = await Promise.all([
        queryRunner.manager.findOne<User>(User, {
          where: {
            uuid: params.userUUID,
          },
          relations: {
            profile: true,
          },
        }),
        queryRunner.manager.findOne<Team>(Team, {
          where: {
            uuid: params.teamUUID,
          },
        }),
        queryRunner.manager.findOne<TeamPermission>(TeamPermission, {
          where: {
            user: Equal(params.userUUID),
            team: Equal(params.teamUUID),
          },
          relations: {
            jobTitle: true,
          },
        }),
      ]);
    } else {
      [user, team, teamPermission] = await Promise.all([
        this.usersRepository.findOne({
          where: {
            uuid: params.userUUID,
          },
          relations: {
            profile: true,
          },
        }),
        this.teamsRepository.findOne({
          where: {
            uuid: params.teamUUID,
          },
        }),
        this.teamPermissionsRepository.findOne({
          where: {
            user: Equal(params.userUUID),
            team: Equal(params.teamUUID),
          },
          relations: {
            jobTitle: true,
          },
        }),
      ]);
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
    if (!teamPermission) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} team permission.`,
      });
    }
    return { user, team, teamPermission };
  }

  async createTeamPermissionProfile(
    params: CreateTeamPermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<TeamPermissionProfile> {
    const { user, team, teamPermission } = await this.findUserTeamAndPermission(
      params,
      queryRunner,
    );
    if (queryRunner) {
      const teamPermissionProfile = queryRunner.manager.create(
        TeamPermissionProfile,
      );
      Object.entries(teamPermission).forEach(([key, value]) => {
        if (key === 'role' || key === 'uuid' || key.includes('edAt')) return;
        teamPermissionProfile[key] = value;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        teamPermissionProfile[key] = value;
      });
      if (params.jobTitleUUID) {
        teamPermissionProfile.jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
      }
      if (params.state) teamPermissionProfile.state = params.state;
      teamPermissionProfile.affiliation = params.affiliation
        ? params.affiliation
        : team.name;
      teamPermissionProfile.userUUID = params.userUUID;
      teamPermissionProfile.teamUUID = params.teamUUID;
      await queryRunner.manager.save(
        TeamPermissionProfile,
        teamPermissionProfile,
      );
      return teamPermissionProfile;
    } else {
      const teamPermissionProfile =
        this.teamPermissionProfilesRepository.create();
      Object.entries(teamPermission).forEach(([key, value]) => {
        if (key === 'role' || key === 'uuid' || key.includes('edAt')) return;
        teamPermissionProfile[key] = value;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        teamPermissionProfile[key] = value;
      });
      if (params.jobTitleUUID) {
        teamPermissionProfile.jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
      }
      if (params.state) teamPermissionProfile.state = params.state;
      teamPermissionProfile.affiliation = params.affiliation
        ? params.affiliation
        : team.name;
      teamPermissionProfile.userUUID = params.userUUID;
      teamPermissionProfile.teamUUID = params.teamUUID;
      await teamPermissionProfile.save();
      return teamPermissionProfile;
    }
  }

  async findOneTeamPermissionProfile(
    params: FindTeamPermissionProfileDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<TeamPermissionProfile> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        where[key] = value;
      }
    });
    const findOneOptions: FindOneOptions<TeamPermissionProfile> = {
      withDeleted: withDeleted ? withDeleted : false,
      where,
    };
    if (queryRunner) {
      const teamPermissionProfile =
        await queryRunner.manager.findOne<TeamPermissionProfile>(
          TeamPermissionProfile,
          findOneOptions,
        );
      return teamPermissionProfile;
    } else {
      const teamPermissionProfile =
        await this.teamPermissionProfilesRepository.findOne(findOneOptions);
      return teamPermissionProfile;
    }
  }
  async updateTeamPermissionProfileAffiliationWithTeamUUID(
    team: Team,
    name: string,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<UpdateResult> {
    const findOneOptions: FindOneOptions<TeamPermissionProfile> = {
      withDeleted: withDeleted ? withDeleted : false,
      where: {
        teamUUID: team.uuid,
      },
    };
    if (queryRunner) {
      const updateResult = await queryRunner.manager.update(
        TeamPermissionProfile,
        { teamUUID: team.uuid },
        {
          affiliation: name,
        },
      );
      return updateResult;
    } else {
      const updateResult = await this.teamPermissionProfilesRepository.update(
        { teamUUID: team.uuid },
        {
          affiliation: name,
        },
      );
      return updateResult;
    }
  }

  async findAllUserTeamPermissionProfiles(
    params: FindTeamPermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<TeamPermissionProfile[]> {
    const findManyOptions: FindManyOptions<TeamPermissionProfile> = {
      where: {
        userUUID: Equal(params.userUUID),
      },
    };
    if (queryRunner) {
      const teamPermissionProfile =
        await queryRunner.manager.find<TeamPermissionProfile>(
          TeamPermissionProfile,
          findManyOptions,
        );
      return teamPermissionProfile;
    } else {
      const teamPermissionProfile =
        await this.teamPermissionProfilesRepository.find(findManyOptions);
      return teamPermissionProfile;
    }
  }

  async upsertTeamPermission(
    teamPermissionProfile: TeamPermissionProfile,
    teamPermission: TeamPermission, // permission 먼저 업데이트 한 이후에 진행이라 updated된 permission을 받는 것
    params: UpsertTeamPermissionDto,
    queryRunner?: QueryRunner,
  ) {
    if (teamPermissionProfile) {
      if (params.teamUUID)
        teamPermissionProfile.teamUUID = teamPermission.team.toString();
      if (params.jobTitleUUID)
        teamPermissionProfile.jobTitle = teamPermission.jobTitle;
      if (params.phone) {
        teamPermissionProfile.phone = params.phone.phone;
      }
      if (params.state) teamPermissionProfile.state = teamPermission.state;
      if (params.userName) teamPermissionProfile.name = params.userName;
      if (queryRunner) {
        await queryRunner.manager.update(
          TeamPermissionProfile,
          { uuid: teamPermissionProfile.uuid },
          teamPermissionProfile,
        );
        return teamPermissionProfile;
      }
      await this.teamPermissionProfilesRepository.update(
        { uuid: teamPermissionProfile.uuid },
        teamPermissionProfile,
      );
      return teamPermissionProfile;
    }
    return await this.createTeamPermissionProfile(
      params as CreateTeamPermissionProfileDto,
      queryRunner,
    );
  }

  async updateTeamPermissionProfile(
    teamPermissionProfile: TeamPermissionProfile,
    params: UpdatePermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    if (teamPermissionProfile) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          if (key === 'phone') {
            teamPermissionProfile['phone'] = value.phone;
          } else {
            teamPermissionProfile[key] = value;
          }
        }
      });
      if (params.jobTitleUUID) {
        const jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
        teamPermissionProfile.jobTitle = jobTitle;
      }
      if (queryRunner) {
        await queryRunner.manager.update(
          TeamPermissionProfile,
          { uuid: teamPermissionProfile.uuid },
          teamPermissionProfile,
        );
        return teamPermissionProfile;
      } else {
        await this.teamPermissionProfilesRepository.update(
          { uuid: teamPermissionProfile.uuid },
          teamPermissionProfile,
        );
        return teamPermissionProfile;
      }
    } else {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} team permission profile.`,
      });
    }
  }

  async updateTeamPermissionProfileAffiliation(
    params: UpdateAffiliationFromTeamToTeamPermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    const findTeamPermissionProfileDto = new FindTeamPermissionProfileDto({
      userUUID: params.userUUID,
      teamUUID: params.team.uuid,
    });
    const teamPermissionProfile = await this.findOneTeamPermissionProfile(
      findTeamPermissionProfileDto,
      false,
      queryRunner,
    );
    await this.updateTeamPermissionProfileAffiliationWithTeamUUID(
      params.team,
      params.team.name,
      false,
      queryRunner,
    );
    if (teamPermissionProfile)
      teamPermissionProfile.affiliation = params.team.name;
    if (queryRunner) {
      if (teamPermissionProfile)
        await queryRunner.manager.update(
          TeamPermissionProfile,
          { uuid: teamPermissionProfile },
          teamPermissionProfile,
        );
      return teamPermissionProfile;
    }
    if (teamPermissionProfile)
      await this.teamPermissionProfilesRepository.update(
        { uuid: teamPermissionProfile.uuid },
        { affiliation: params.team.name },
      );
    return teamPermissionProfile;
  }

  async removeTeamPermissionProfile(
    params: FindTeamPermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    const teamPermissionProfile = await this.findOneTeamPermissionProfile(
      params,
      false,
      queryRunner,
    );
    if (teamPermissionProfile) {
      if (queryRunner) {
        const removedTeamPermissionProfile = await queryRunner.manager.remove(
          TeamPermissionProfile,
          teamPermissionProfile,
        );
        return removedTeamPermissionProfile;
      } else {
        const removedTeamPermissionProfile =
          await this.teamPermissionProfilesRepository.remove(
            teamPermissionProfile,
          );
        return removedTeamPermissionProfile;
      }
    }
  }

  async recoverTeamPermissionProfile(
    teamPermissionProfile: TeamPermissionProfile,
    queryRunner?: QueryRunner,
  ) {
    let recoverTeamPermissionProfile: TeamPermissionProfile;
    if (queryRunner) {
      recoverTeamPermissionProfile = await queryRunner.manager.recover(
        TeamPermissionProfile,
        teamPermissionProfile,
      );
    } else {
      recoverTeamPermissionProfile =
        await this.teamPermissionProfilesRepository.recover(
          teamPermissionProfile,
        );
    }
    return recoverTeamPermissionProfile;
  }
}
