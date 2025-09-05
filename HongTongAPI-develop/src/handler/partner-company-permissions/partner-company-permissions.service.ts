import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyPermission } from './entities/partner-company-permission.entity';
import {
  Equal,
  FindManyOptions,
  In,
  Like,
  Not,
  QueryRunner,
  Repository,
} from 'typeorm';
import { User } from '../users/entities/user.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { CreatePartnerCompanyPermissionDto } from '../permissions/dto/create-permission.dto';
import { UserWithoutPasswordSelect } from '../users/constants/user.default-select';
import { PartnerCompanyDefaultSelect } from '../partner-companies/constants/partner-company.default-select';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  FindOnePartnerCompanyPermissionByUserUUIDDto,
  FindPartnerCompanyPermissionDto,
  FindPartnerCompanyPermissionListDto,
  FindPartnerCompanyPermissionWithOutRoleDto,
  FindPartnerCompanyUsersParticipatedTongPlacePermissionWhenNeedRoleCheckFromRoleCheckGuardDto,
  SearchPartnerCompanyPermissionListDto,
} from '../permissions/dto/find-permission.dto';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Team } from '../teams/entities/team.entity';
import { JobTitleDefaultSelect } from '../job-titles/constants/job-title.default-select';
import { TeamDefaultSelect } from '../teams/constants/team.default-select';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { UpsertPartnerCompanyPermissionDto } from './dto/upsert-partner-company-permission.dto';
import { GetPageNo } from '../../utils/PageNationUtils';
import {
  PartnerCompanyPermissionFindPartnerCompanyPermissionForSendInitStateSelect,
  PartnerCompanyPermissionFindPartnerCompanyPermissionListSelect,
} from './constants/partner-company-permission.relation-select';
import { GetPartnerCompanyPermissionQueryDto } from '../permissions/dto/getPermissionByKeywordQuery.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { SearchPartnerCompanyPermissionByKeywordConditionBuilder } from './utils/searchPartnerCompanyPermissionByKeywordConditionBuilder';
import {
  PartnerCompanyPermissionRoleCheckSelect,
  PartnerCompanyPermissionWithPKSelect,
} from './constants/partner-company-permission.default-select';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { UpdatePermissionDto } from '../permissions/dto/update-permission.dto';
import { findUser } from '../../utils/findRelations/find-user';
import { findJobTitle } from '../../utils/findRelations/find-job-title';
import { findTeam } from '../../utils/findRelations/find-team';
import {
  FindPartnerCompanyPermissionListWithOutRelationDto,
  FindPermissionWithUserUUIDListAndAnnouncementDto,
} from '../permissions/dto/find-permission-with-announcement.dto';
import { AnnouncementTargetPermission } from '../announcements/enum/announcement-type.enum';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { criteriaType } from '../../types/type-orm/criteria-type';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';

@Injectable()
export class PartnerCompanyPermissionsService {
  constructor(
    @Inject(PARTNER_COMPANY_PERMISSIONS_REPOSITORY)
    private partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>,
    @Inject(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY)
    private partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(PARTNER_COMPANIES_REPOSITORY)
    private partnerCompaniesRepository: Repository<PartnerCompany>,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
  ) {}
  find(
    findManyOptions: FindManyOptions<PartnerCompanyPermission>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(
        PartnerCompanyPermission,
        findManyOptions,
      );
    return this.partnerCompanyPermissionsRepository.find(findManyOptions);
  }
  findAndCount(
    findManyOptions: FindManyOptions<PartnerCompanyPermission>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        PartnerCompanyPermission,
        findManyOptions,
      );
    return this.partnerCompanyPermissionsRepository.findAndCount(
      findManyOptions,
    );
  }
  findOne(
    findOneOptions: FindOneOptions<PartnerCompanyPermission>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(
        PartnerCompanyPermission,
        findOneOptions,
      );
    return this.partnerCompanyPermissionsRepository.findOne(findOneOptions);
  }
  update(
    criteria: criteriaType,
    partialEntity: QueryDeepPartialEntity<PartnerCompanyPermission>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      return queryRunner.manager.update(
        PartnerCompanyPermission,
        criteria,
        partialEntity,
      );
    }
    return this.partnerCompanyPermissionsRepository.update(
      criteria,
      partialEntity,
    );
  }
  async findRelation(
    params: CreatePartnerCompanyPermissionDto,
    queryRunner?: QueryRunner,
  ) {
    let user: User;
    let provider: User;
    let partnerCompany: PartnerCompany;
    let jobTitle: JobTitle;
    let team: Team;
    if (queryRunner) {
      [user, partnerCompany] = await Promise.all([
        queryRunner.manager.findOne<User>(User, {
          select: UserWithoutPasswordSelect,
          where: {
            uuid: params.userUUID,
          },
        }),
        queryRunner.manager.findOne<PartnerCompany>(PartnerCompany, {
          select: PartnerCompanyDefaultSelect,
          where: {
            uuid: params.partnerCompanyUUID,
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
      if (params.teamUUID) {
        team = await queryRunner.manager.findOne<Team>(Team, {
          select: TeamDefaultSelect,
          where: {
            uuid: params.teamUUID,
          },
        });
      }
    } else {
      [user, partnerCompany] = await Promise.all([
        this.usersRepository.findOne({
          select: UserWithoutPasswordSelect,
          where: {
            uuid: params.userUUID,
          },
        }),
        this.partnerCompaniesRepository.findOne({
          select: PartnerCompanyDefaultSelect,
          where: {
            uuid: params.partnerCompanyUUID,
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
      if (params.teamUUID) {
        team = await this.teamsRepository.findOne({
          select: TeamDefaultSelect,
          where: {
            uuid: params.teamUUID,
          },
        });
      }
    }
    if (!user) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
      });
    }
    if (!partnerCompany) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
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
    if (params.teamUUID && !team) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} team.`,
      });
    }
    return { user, provider, partnerCompany, jobTitle, team };
  }

  async createPartnerCompanyPermission(
    params: CreatePartnerCompanyPermissionDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyPermission> {
    /**
     * partner company permission chech
     * 권한은 VIEWER포함해서 2개까지 가질 수 있다.
     */
    const partnerCompanyPermissions =
      await this.findAllPartnerCompanyPermission(
        new FindPartnerCompanyPermissionDto({
          userUUID: params.userUUID,
          partnerCompanyUUID: params.partnerCompanyUUID,
        }),
        true,
        queryRunner,
      );
    if (partnerCompanyPermissions.length === 2) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} cannot have more than two partner company permission.`,
      });
    } else if (partnerCompanyPermissions.length === 1) {
      if (
        partnerCompanyPermissions[0].role !== USER_TYPE.VIEWER &&
        params.role !== USER_TYPE.VIEWER
      ) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} already have ${partnerCompanyPermissions[0].role} partner company permission.`,
        });
      }
    }

    const { user, provider, partnerCompany, jobTitle, team } =
      await this.findRelation(params, queryRunner);
    if (queryRunner) {
      const partnerCompanyPermission = queryRunner.manager.create(
        PartnerCompanyPermission,
      );
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key.includes('UUID')) return;
          partnerCompanyPermission[key] = value;
        }
      });
      partnerCompanyPermission.user = user;
      partnerCompanyPermission.provider = provider;
      partnerCompanyPermission.partnerCompany = partnerCompany;
      partnerCompanyPermission.jobTitle = jobTitle;
      partnerCompanyPermission.team = team;
      await queryRunner.manager.save(
        PartnerCompanyPermission,
        partnerCompanyPermission,
      );
      delete partnerCompanyPermission.provider;
      delete partnerCompanyPermission.jobTitle;
      delete partnerCompanyPermission.team;
      return partnerCompanyPermission;
    } else {
      const partnerCompanyPermission =
        this.partnerCompanyPermissionsRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key.includes('UUID')) return;
          partnerCompanyPermission[key] = value;
        }
      });
      partnerCompanyPermission.user = user;
      partnerCompanyPermission.provider = provider;
      partnerCompanyPermission.partnerCompany = partnerCompany;
      partnerCompanyPermission.jobTitle = jobTitle;
      partnerCompanyPermission.team = team;
      await partnerCompanyPermission.save();
      delete partnerCompanyPermission.provider;
      delete partnerCompanyPermission.jobTitle;
      delete partnerCompanyPermission.team;
      return partnerCompanyPermission;
    }
  }

  async findAllPartnerCompanyPermission(
    params: FindPartnerCompanyPermissionDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyPermission[]> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = Equal(params.userUUID);
        } else if (key === 'partnerCompanyUUID') {
          where['partnerCompany'] = Equal(params.partnerCompanyUUID);
        } else {
          where[key] = value;
        }
      }
    });
    const findManyOptions: FindManyOptions<PartnerCompanyPermission> = {
      select: PartnerCompanyPermissionWithPKSelect,
      withDeleted: withDeleted ? withDeleted : false,
      where,
    };
    if (queryRunner) {
      const partnerCompanyPermission =
        await queryRunner.manager.find<PartnerCompanyPermission>(
          PartnerCompanyPermission,
          findManyOptions,
        );
      return partnerCompanyPermission;
    } else {
      const partnerCompanyPermission =
        await this.partnerCompanyPermissionsRepository.find(findManyOptions);
      return partnerCompanyPermission;
    }
  }

  async findOnePartnerCompanyPermission(
    params: FindPartnerCompanyPermissionDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyPermission> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = Equal(params.userUUID);
        } else if (key === 'partnerCompanyUUID') {
          where['partnerCompany'] = Equal(params.partnerCompanyUUID);
        } else {
          where[key] = value;
        }
      }
    });
    const findOneOptions: FindOneOptions<PartnerCompanyPermission> = {
      withDeleted: withDeleted ? withDeleted : false,
      where,
    };
    if (queryRunner) {
      const partnerCompanyPermission =
        await queryRunner.manager.findOne<PartnerCompanyPermission>(
          PartnerCompanyPermission,
          findOneOptions,
        );
      return partnerCompanyPermission;
    } else {
      const partnerCompanyPermission =
        await this.partnerCompanyPermissionsRepository.findOne(findOneOptions);
      return partnerCompanyPermission;
    }
  }

  async findOnePartnerCompanyPermissionByUserUUID(
    params: FindOnePartnerCompanyPermissionByUserUUIDDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<PartnerCompanyPermission> = {
      select: PartnerCompanyPermissionFindPartnerCompanyPermissionListSelect,
      where: {
        partnerCompany: Equal(params.partnerCompanyUUID),
        user: Equal(params.userUUID),
        role: In(params.roles),
      },
      relations: {
        user: {
          profile: true,
        },
        provider: {
          profile: true,
        },
        partnerCompany: true,
        team: true,
        jobTitle: true,
      },
    };
    if (queryRunner) {
      const partnerCompanyPermission = await queryRunner.manager.findOne(
        PartnerCompanyPermission,
        findOneOptions,
      );
      return partnerCompanyPermission;
    }
    const partnerCompanyPermission =
      await this.partnerCompanyPermissionsRepository.findOne(findOneOptions);
    return partnerCompanyPermission;
  }

  async findPartnerCompanyPermissionByUserUUID(
    params: FindOnePartnerCompanyPermissionByUserUUIDDto,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<PartnerCompanyPermission> = {
      where: {
        partnerCompany: Equal(params.partnerCompanyUUID),
        user: Equal(params.userUUID),
        role: In(params.roles),
      },
      relations: {
        user: {
          profile: true,
        },
        provider: {
          profile: true,
        },
        partnerCompany: true,
        team: true,
        jobTitle: true,
      },
    };
    if (queryRunner) {
      const partnerCompanyPermissions = await queryRunner.manager.find(
        PartnerCompanyPermission,
        findManyOptions,
      );
      return partnerCompanyPermissions;
    }
    const partnerCompanyPermissions =
      await this.partnerCompanyPermissionsRepository.find(findManyOptions);
    return partnerCompanyPermissions;
  }

  async findPartnerCompanyPermissionWithOutViewerRole(
    params: FindPartnerCompanyPermissionWithOutRoleDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<PartnerCompanyPermission> = {
      withDeleted: withDeleted ? withDeleted : false,
      where: {
        user: Equal(params.userUUID),
        partnerCompany: Equal(params.partnerCompanyUUID),
        role: Not(Equal(USER_TYPE.VIEWER)),
      },
    };
    if (queryRunner) {
      const partnerCompanyPermission =
        await queryRunner.manager.findOne<PartnerCompanyPermission>(
          PartnerCompanyPermission,
          findOneOptions,
        );
      return partnerCompanyPermission;
    } else {
      const partnerCompanyPermission =
        await this.partnerCompanyPermissionsRepository.findOne(findOneOptions);
      return partnerCompanyPermission;
    }
  }

  async findPartnerCompanyOwnerPermissionList(
    params: FindPartnerCompanyPermissionWithOutRoleDto,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<PartnerCompanyPermission> = {
      where: {
        user: Equal(params.userUUID),
        partnerCompany: Equal(params.partnerCompanyUUID),
        role: Equal(USER_TYPE.OWNER),
      },
    };
    if (queryRunner) {
      const partnerCompanyPermissionList =
        await queryRunner.manager.find<PartnerCompanyPermission>(
          PartnerCompanyPermission,
          findManyOptions,
        );
      return partnerCompanyPermissionList;
    } else {
      const partnerCompanyPermissionList =
        await this.partnerCompanyPermissionsRepository.find(findManyOptions);
      return partnerCompanyPermissionList;
    }
  }

  async upsertPartnerCompanyPermission(
    partnerCompanyPermission: PartnerCompanyPermission,
    partnerCompanyViewerPermission: PartnerCompanyPermission | null,
    params: UpsertPartnerCompanyPermissionDto,
    queryRunner?: QueryRunner,
  ) {
    if (partnerCompanyPermission) {
      if (queryRunner) {
        const { user, partnerCompany, provider, jobTitle, team } =
          await this.findRelation(params, queryRunner);
        if (provider) partnerCompanyPermission.provider = provider;
        if (jobTitle) partnerCompanyPermission.jobTitle = jobTitle;
        if (team) partnerCompanyPermission.team = team;
        if (params.role) {
          partnerCompanyPermission.role = USER_TYPE[params.role];
          if (
            params.role === USER_TYPE.OWNER &&
            partnerCompany.ownerUUID !== user.uuid
          ) {
            await queryRunner.manager.update(
              PartnerCompanyPermission,
              {
                user: partnerCompany.ownerUUID,
                partnerCompany,
                role: USER_TYPE.OWNER,
              },
              { role: USER_TYPE.CO_OWNER },
            );
            partnerCompany.owner = user;
            await queryRunner.manager.save(PartnerCompany, partnerCompany);
          }
        }
        if (params.state) partnerCompanyPermission.state = params.state;
        if (params.isIncludeAttendanceAggregation !== undefined) {
          if (!params.isIncludeAttendanceAggregation) {
            const createViewerParam = new CreatePartnerCompanyPermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              userUUID: params.userUUID,
              providerUUID: params.providerUUID,
              jobTitleUUID: jobTitle ? jobTitle.uuid : null,
              teamUUID: team ? team.uuid : null,
              partnerCompanyUUID: params.partnerCompanyUUID,
              role: USER_TYPE.VIEWER,
            });
            if (!partnerCompanyViewerPermission)
              await this.createPartnerCompanyPermission(
                createViewerParam,
                queryRunner,
              );
          } else {
            if (partnerCompanyViewerPermission) {
              await queryRunner.manager.remove(
                PartnerCompanyPermission,
                partnerCompanyViewerPermission,
              );
            }
          }
        }
        await queryRunner.manager.update(
          PartnerCompanyPermission,
          { uuid: partnerCompanyPermission.uuid },
          partnerCompanyPermission,
        );
        return partnerCompanyPermission;
      }
      const { user, partnerCompany, provider, jobTitle, team } =
        await this.findRelation(params);
      if (provider) partnerCompanyPermission.provider = provider;
      if (jobTitle) partnerCompanyPermission.jobTitle = jobTitle;
      if (team) partnerCompanyPermission.team = team;
      if (params.role) {
        partnerCompanyPermission.role = USER_TYPE[params.role];
        if (
          params.role === USER_TYPE.OWNER &&
          partnerCompany.ownerUUID !== user.uuid
        ) {
          await this.partnerCompanyPermissionsRepository.update(
            {
              user: partnerCompany.ownerUUID,
              partnerCompany,
              role: USER_TYPE.OWNER,
            },
            { role: USER_TYPE.CO_OWNER },
          );
          partnerCompany.owner = user;
          await partnerCompany.save();
        }
      }
      if (params.state) partnerCompanyPermission.state = params.state;
      if (params.isIncludeAttendanceAggregation !== undefined) {
        if (!params.isIncludeAttendanceAggregation) {
          const createViewerParam = new CreatePartnerCompanyPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: params.userUUID,
            providerUUID: params.providerUUID,
            jobTitleUUID: jobTitle ? jobTitle.uuid : null,
            teamUUID: team ? team.uuid : null,
            partnerCompanyUUID: params.partnerCompanyUUID,
            role: USER_TYPE.VIEWER,
          });
          if (!partnerCompanyViewerPermission)
            await this.createPartnerCompanyPermission(createViewerParam);
        } else {
          if (partnerCompanyViewerPermission) {
            await partnerCompanyViewerPermission.remove();
          }
        }
      }
      await this.partnerCompanyPermissionsRepository.update(
        { uuid: partnerCompanyPermission.uuid },
        partnerCompanyPermission,
      );
      return partnerCompanyPermission;
    } else {
      if (queryRunner) {
        return await this.createPartnerCompanyPermission(params, queryRunner);
      } else {
        return await this.createPartnerCompanyPermission(params);
      }
    }
  }

  async updatePartnerCompanyPermission(
    updatePartnerCompanyPermission: PartnerCompanyPermission,
    params: UpdatePermissionDto,
    queryRunner?: QueryRunner,
  ) {
    if (updatePartnerCompanyPermission) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          updatePartnerCompanyPermission[key] = value;
        }
      });
      if (params.providerUUID) {
        const provider = await findUser(
          params.providerUUID,
          this.usersRepository,
          queryRunner,
        );
        updatePartnerCompanyPermission.provider = provider;
      }
      if (params.jobTitleUUID) {
        const jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
        updatePartnerCompanyPermission.jobTitle = jobTitle;
      }
      if (params.teamUUID) {
        const team = await findTeam(
          params.teamUUID,
          this.teamsRepository,
          queryRunner,
        );
        updatePartnerCompanyPermission.team = team;
      }

      if (queryRunner) {
        await queryRunner.manager.update<PartnerCompanyPermission>(
          PartnerCompanyPermission,
          { uuid: updatePartnerCompanyPermission.uuid },
          updatePartnerCompanyPermission,
        );
      } else {
        await this.partnerCompanyPermissionsRepository.update(
          { uuid: updatePartnerCompanyPermission.uuid },
          updatePartnerCompanyPermission,
        );
      }
      return updatePartnerCompanyPermission;
    } else {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company permission.`,
      });
    }
  }

  async findPartnerCompanyPermissionList(
    params: FindPartnerCompanyPermissionListDto,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<PartnerCompanyPermission> = {
      select: PartnerCompanyPermissionFindPartnerCompanyPermissionListSelect,
      where: {
        partnerCompany: Equal(params.partnerCompanyUUID),
        role: In(params.roles),
      },
      relations: {
        user: {
          profile: true,
        },
        provider: {
          profile: true,
        },
        partnerCompany: true,
        team: true,
        jobTitle: true,
      },
    };
    const itemCount = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    findManyOptions.skip = GetPageNo(params.page) * itemCount;
    findManyOptions.take = itemCount;
    if (queryRunner) {
      const [partnerCompanyPermissions, totalCount] =
        await queryRunner.manager.findAndCount(
          PartnerCompanyPermission,
          findManyOptions,
        );
      return params.withCount
        ? { partnerCompanyPermissions, totalCount }
        : { partnerCompanyPermissions };
    }
    const [partnerCompanyPermissions, totalCount] =
      await this.partnerCompanyPermissionsRepository.findAndCount(
        findManyOptions,
      );
    return params.withCount
      ? { partnerCompanyPermissions, totalCount }
      : { partnerCompanyPermissions };
  }

  async searchPartnerCompanyPermissionList(
    params: SearchPartnerCompanyPermissionListDto,
    queryRunner?: QueryRunner,
  ) {
    const findMembersOptions: FindManyOptions<PartnerCompanyPermissionProfile> =
      {
        select: {
          uuid: true,
          name: true,
          phone: true,
          partnerCompanyUUID: true,
          partnerCompany: true,
          userUUID: true,
          user: true,
        },
        where: [
          {
            partnerCompanyUUID: Equal(params.partnerCompanyUUID),
            name: Like(`%${params.keyword}%`),
          },
          {
            partnerCompanyUUID: Equal(params.partnerCompanyUUID),
            phone: Like(`%${params.keyword}%`),
          },
        ],
      };
    const findManyOptions: FindManyOptions<PartnerCompanyPermission> = {
      select: PartnerCompanyPermissionFindPartnerCompanyPermissionListSelect,
      where: {
        partnerCompany: Equal(params.partnerCompanyUUID),
        role: In(params.roles),
      },
      relations: {
        user: {
          profile: true,
        },
        provider: {
          profile: true,
        },
        partnerCompany: true,
        team: true,
        jobTitle: true,
      },
    };
    const itemCount = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    findManyOptions.skip = GetPageNo(params.page) * itemCount;
    findManyOptions.take = itemCount;
    if (queryRunner) {
      const partnerCompanyPermissionProfiles = await queryRunner.manager.find(
        PartnerCompanyPermissionProfile,
        findMembersOptions,
      );
      findManyOptions.where['user'] = In(
        partnerCompanyPermissionProfiles.map(
          (permissionProfile) => permissionProfile.userUUID as string,
        ),
      );
      const [partnerCompanyPermissions, totalCount] =
        await queryRunner.manager.findAndCount(
          PartnerCompanyPermission,
          findManyOptions,
        );
      return params.withCount
        ? {
            partnerCompanyPermissions,
            partnerCompanyPermissionProfiles,
            totalCount,
          }
        : { partnerCompanyPermissions, partnerCompanyPermissionProfiles };
    }
    const partnerCompanyPermissionProfiles =
      await this.partnerCompanyPermissionProfilesRepository.find(
        findMembersOptions,
      );
    findManyOptions.where['user'] = In(
      partnerCompanyPermissionProfiles.map(
        (permissionProfile) => permissionProfile.userUUID as string,
      ),
    );
    const [partnerCompanyPermissions, totalCount] =
      await this.partnerCompanyPermissionsRepository.findAndCount(
        findManyOptions,
      );
    return params.withCount
      ? {
          partnerCompanyPermissions,
          partnerCompanyPermissionProfiles,
          totalCount,
        }
      : { partnerCompanyPermissions, partnerCompanyPermissionProfiles };
  }

  async getPartnerCompanyPermissionWithUser(
    query: GetPartnerCompanyPermissionQueryDto,
  ) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder =
      new SearchPartnerCompanyPermissionByKeywordConditionBuilder();
    whereBuilder.setPartnerCompanyCondition(query.partnerCompanyUUID);
    if (query.searchUserType) {
      whereBuilder.setSearchUserTypeCondition(query.searchUserType);
    }
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    const where = whereBuilder.build();
    const [partnerCompanyPermission, count] =
      await this.partnerCompanyPermissionsRepository.findAndCount({
        select: PartnerCompanyPermissionWithPKSelect,
        where,
        skip: GetPageNo(query.page) * pageItemCount,
        take: pageItemCount,
        relations: {
          user: true,
          partnerCompany: true,
          team: true,
          jobTitle: true,
        },
        order: {
          team: {
            name: 'ASC',
          },
        },
      });
    return { partnerCompanyPermission, count };
  }

  async findPartnerCompanyPermissionsWhenNeedRoleCheckFromRoleCheckGuard(
    params: FindPartnerCompanyUsersParticipatedTongPlacePermissionWhenNeedRoleCheckFromRoleCheckGuardDto,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<PartnerCompanyPermission> = {
      select: PartnerCompanyPermissionWithPKSelect,
      where: {
        user: Equal(params.userUUID),
        partnerCompany: In(params.partnerCompanyUUIDList),
      },
    };
    const itemCount = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    findManyOptions.skip = GetPageNo(params.page) * itemCount;
    findManyOptions.take = itemCount;
    if (queryRunner) {
      const [partnerCompanyPermissions, totalCount] =
        await queryRunner.manager.findAndCount<PartnerCompanyPermission>(
          PartnerCompanyPermission,
          findManyOptions,
        );
      return params.withCount
        ? {
            partnerCompanyPermissions,
            totalCount,
            preparedTask: params.preparedTask,
          }
        : { partnerCompanyPermissions, preparedTask: params.preparedTask };
    } else {
      const [partnerCompanyPermissions, totalCount] =
        await this.partnerCompanyPermissionsRepository.findAndCount(
          findManyOptions,
        );
      return params.withCount
        ? {
            partnerCompanyPermissions,
            totalCount,
            preparedTask: params.preparedTask,
          }
        : { partnerCompanyPermissions, preparedTask: params.preparedTask };
    }
  }

  async findPermissionsByUserUUIDListAndAnnouncement(
    paramsDto: FindPermissionWithUserUUIDListAndAnnouncementDto,
    queryRunner?: QueryRunner,
  ) {
    const roles =
      paramsDto.announcement.targetPermissions.length === 0
        ? AnnouncementTargetPermission.allMember
        : paramsDto.announcement.targetPermissions;
    const findManyOptions: FindManyOptions<PartnerCompanyPermission> = {
      select: PartnerCompanyPermissionRoleCheckSelect,
      where: {
        user: In(paramsDto.userUUIDList),
        role: In(roles),
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.find(
        PartnerCompanyPermission,
        findManyOptions,
      );
    }
    return await this.partnerCompanyPermissionsRepository.find(findManyOptions);
  }

  async findPartnerCompanyPermissionListInAttendance(
    userUUIDList: string[],
    partnerCompanyUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const FindManyOptions: FindManyOptions<PartnerCompanyPermission> = {
      select: PartnerCompanyPermissionWithPKSelect,
      where: {
        user: In(userUUIDList),
        partnerCompany: Equal(partnerCompanyUUID),
      },
    };
    let partnerCompanyPermissionList;
    if (queryRunner) {
      partnerCompanyPermissionList =
        await queryRunner.manager.find<PartnerCompanyPermission>(
          PartnerCompanyPermission,
          FindManyOptions,
        );
    } else {
      partnerCompanyPermissionList =
        await this.partnerCompanyPermissionsRepository.find(FindManyOptions);
    }
    return partnerCompanyPermissionList;
  }

  async recoverPartnerCompanyPermission(
    partnerCompanyPermission: PartnerCompanyPermission,
    queryRunner?: QueryRunner,
  ) {
    let recoverPartnerCompanyPermission: PartnerCompanyPermission;
    if (queryRunner) {
      recoverPartnerCompanyPermission = await queryRunner.manager.recover(
        PartnerCompanyPermission,
        partnerCompanyPermission,
      );
    } else {
      recoverPartnerCompanyPermission =
        await this.partnerCompanyPermissionsRepository.recover(
          partnerCompanyPermission,
        );
    }
    return recoverPartnerCompanyPermission;
  }

  async findPartnerCompanyPermissionListWithOutRelation(
    paramsDto: FindPartnerCompanyPermissionListWithOutRelationDto,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<PartnerCompanyPermission> = {
      select: PartnerCompanyPermissionRoleCheckSelect,
      where: {
        partnerCompany: Equal(paramsDto.partnerCompanyUUID),
        role: In(paramsDto.roles),
        state: PERMISSION_STATE.ALLOWED,
      },
    };
    if (queryRunner) {
      const partnerCompanyPermissions = await queryRunner.manager.find(
        PartnerCompanyPermission,
        findManyOptions,
      );
      return { partnerCompanyPermissions };
    }
    const partnerCompanyPermissions =
      await this.partnerCompanyPermissionsRepository.find(findManyOptions);
    return { partnerCompanyPermissions };
  }

  async findAllPartnerCompanyPermissionByPartnerCompanyUUID(
    partnerCompanyUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<PartnerCompanyPermission> = {
      select:
        PartnerCompanyPermissionFindPartnerCompanyPermissionForSendInitStateSelect,
      where: {
        partnerCompany: Equal(partnerCompanyUUID),
      },
      relations: {
        user: {
          profile: true,
        },
      },
    };
    if (queryRunner) {
      const permissions = await queryRunner.manager.find(
        PartnerCompanyPermission,
        findManyOptions,
      );
      return { permissions };
    }
    const permissions = await this.partnerCompanyPermissionsRepository.find(
      findManyOptions,
    );
    return { permissions };
  }
  async findMyAllPartnerCompanyPermissionsByUserUUID(
    userUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<PartnerCompanyPermission> = {
      select: PartnerCompanyPermissionWithPKSelect,
      where: {
        user: Equal(userUUID),
      },
      withDeleted: false,
    };
    if (queryRunner) {
      const permissions = await queryRunner.manager.find(
        PartnerCompanyPermission,
        findManyOptions,
      );
      return { permissions };
    }
    const permissions = await this.partnerCompanyPermissionsRepository.find(
      findManyOptions,
    );
    return { permissions };
  }

  async removePartnerCompanyPermissionByAttendanceInfo(
    partnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<PartnerCompanyPermission> = {
      select: PartnerCompanyPermissionWithPKSelect,
      where: {
        partnerCompany: Equal(partnerCompanyAttendanceInfo.partnerCompanyUUID),
        user: Equal(partnerCompanyAttendanceInfo.userUUID),
      },
    };
    if (queryRunner) {
      const permission = await queryRunner.manager.find(
        PartnerCompanyPermission,
        findManyOptions,
      );
      if (!permission.length) return permission;
      return await queryRunner.manager.remove(
        PartnerCompanyPermission,
        permission,
      );
    }
    const permission = await this.partnerCompanyPermissionsRepository.find(
      findManyOptions,
    );
    if (!permission.length) return permission;
    return await this.partnerCompanyPermissionsRepository.remove(permission);
  }
}
