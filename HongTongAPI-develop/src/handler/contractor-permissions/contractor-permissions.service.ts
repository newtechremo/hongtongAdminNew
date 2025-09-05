import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  JOB_TITLES_REPOSITORY,
  TEAMS_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import {
  Equal,
  FindManyOptions,
  In,
  Like,
  Not,
  QueryRunner,
  Repository,
} from 'typeorm';
import { ContractorPermission } from './entities/contractor-permission.entity';
import { User } from '../users/entities/user.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { UserWithoutPasswordSelect } from '../users/constants/user.default-select';
import { ContractorDefaultSelect } from '../contractors/constants/contractor.default-select';
import { CreateContractorPermissionDto } from '../permissions/dto/create-permission.dto';
import {
  FindContractorPermissionDto,
  FindContractorPermissionListDto,
  FindContractorPermissionWithOutRoleDto,
  FindOneContractorPermissionByUserUUIDDto,
  FindUsersContractorPermissionDto,
  SearchContractorPermissionListDto,
} from '../permissions/dto/find-permission.dto';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Team } from '../teams/entities/team.entity';
import { JobTitleDefaultSelect } from '../job-titles/constants/job-title.default-select';
import { TeamDefaultSelect } from '../teams/constants/team.default-select';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { UpsertContractorPermissionDto } from './dto/upsert-contractor-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { GetPageNo } from '../../utils/PageNationUtils';
import {
  ContractorPermissionFindContractorPermissionForSendInitStateSelect,
  ContractorPermissionFindContractorPermissionListSelect,
} from './constants/contractor-permission.relation-select';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { UpdatePermissionDto } from '../permissions/dto/update-permission.dto';
import { findUser } from '../../utils/findRelations/find-user';
import { findJobTitle } from '../../utils/findRelations/find-job-title';
import { findTeam } from '../../utils/findRelations/find-team';
import {
  ContractorPermissionRoleCheckSelect,
  ContractorPermissionWithPKSelect,
} from './constants/contractor-permission.default-select';
import {
  FindContractorPermissionListWithOutRelationDto,
  FindPermissionWithUserUUIDListAndAnnouncementDto,
} from '../permissions/dto/find-permission-with-announcement.dto';
import { AnnouncementTargetPermission } from '../announcements/enum/announcement-type.enum';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { criteriaType } from '../../types/type-orm/criteria-type';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';

@Injectable()
export class ContractorPermissionsService {
  constructor(
    @Inject(CONTRACTOR_PERMISSIONS_REPOSITORY)
    private contractorPermissionsRepository: Repository<ContractorPermission>,
    @Inject(CONTRACTOR_PERMISSION_PROFILES_REPOSITORY)
    private contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(CONTRACTORS_REPOSITORY)
    private contractorsRepository: Repository<Contractor>,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
  ) {}
  find(
    findManyOptions: FindManyOptions<ContractorPermission>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(ContractorPermission, findManyOptions);
    return this.contractorPermissionsRepository.find(findManyOptions);
  }
  findAndCount(
    findManyOptions: FindManyOptions<ContractorPermission>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        ContractorPermission,
        findManyOptions,
      );
    return this.contractorPermissionsRepository.findAndCount(findManyOptions);
  }
  findOne(
    findOneOptions: FindOneOptions<ContractorPermission>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(ContractorPermission, findOneOptions);
    return this.contractorPermissionsRepository.findOne(findOneOptions);
  }
  update(
    criteria: criteriaType,
    partialEntity: QueryDeepPartialEntity<ContractorPermission>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      return queryRunner.manager.update(
        ContractorPermission,
        criteria,
        partialEntity,
      );
    }
    return this.contractorPermissionsRepository.update(criteria, partialEntity);
  }
  async findRelation(
    params: CreateContractorPermissionDto,
    queryRunner?: QueryRunner,
  ) {
    let user: User;
    let provider: User;
    let contractor: Contractor;
    let jobTitle: JobTitle;
    let team: Team;
    if (queryRunner) {
      [user, contractor] = await Promise.all([
        queryRunner.manager.findOne<User>(User, {
          select: UserWithoutPasswordSelect,
          where: {
            uuid: params.userUUID,
          },
        }),
        queryRunner.manager.findOne<Contractor>(Contractor, {
          select: ContractorDefaultSelect,
          where: {
            uuid: params.contractorUUID,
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
      [user, contractor] = await Promise.all([
        this.usersRepository.findOne({
          select: UserWithoutPasswordSelect,
          where: {
            uuid: params.userUUID,
          },
        }),
        this.contractorsRepository.findOne({
          select: ContractorDefaultSelect,
          where: {
            uuid: params.contractorUUID,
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
    if (!contractor) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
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
    return { user, provider, contractor, jobTitle, team };
  }

  async createContractorPermission(
    params: CreateContractorPermissionDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorPermission> {
    /**
     * contractor permission check
     * 권한은 VIEWER포함해서 2개까지 가질 수 있다.
     */
    const contractorPermissions = await this.findAllContractorPermission(
      new FindContractorPermissionDto({
        userUUID: params.userUUID,
        contractorUUID: params.contractorUUID,
      }),
      true,
      queryRunner,
    );
    if (contractorPermissions.length === 2) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} cannot have more than two contractor permission.`,
      });
    } else if (contractorPermissions.length === 1) {
      if (
        contractorPermissions[0].role !== USER_TYPE.VIEWER &&
        params.role !== USER_TYPE.VIEWER
      ) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} already have ${contractorPermissions[0].role} contractor permission.`,
        });
      }
    }

    const { user, provider, contractor, jobTitle, team } =
      await this.findRelation(params, queryRunner);
    if (queryRunner) {
      const contractorPermission =
        queryRunner.manager.create(ContractorPermission);
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key.includes('UUID')) return;
          contractorPermission[key] = value;
        }
      });
      contractorPermission.user = user;
      contractorPermission.provider = provider;
      contractorPermission.contractor = contractor;
      contractorPermission.jobTitle = jobTitle;
      contractorPermission.team = team;
      await queryRunner.manager.save(
        ContractorPermission,
        contractorPermission,
      );
      delete contractorPermission.provider;
      delete contractorPermission.jobTitle;
      delete contractorPermission.team;
      return contractorPermission;
    } else {
      const contractorPermission =
        this.contractorPermissionsRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key.includes('UUID')) return;
          contractorPermission[key] = value;
        }
      });
      contractorPermission.user = user;
      contractorPermission.provider = provider;
      contractorPermission.contractor = contractor;
      contractorPermission.jobTitle = jobTitle;
      contractorPermission.team = team;
      await contractorPermission.save();
      delete contractorPermission.provider;
      delete contractorPermission.jobTitle;
      delete contractorPermission.team;
      return contractorPermission;
    }
  }

  async findAllContractorPermission(
    params: FindContractorPermissionDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<ContractorPermission[]> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = Equal(params.userUUID);
        } else if (key === 'contractorUUID') {
          where['contractor'] = Equal(params.contractorUUID);
        } else {
          where[key] = value;
        }
      }
    });
    const findManyOptions: FindManyOptions<ContractorPermission> = {
      select: ContractorPermissionWithPKSelect,
      withDeleted: withDeleted ? withDeleted : false,
      where,
    };
    if (queryRunner) {
      const contractorPermission =
        await queryRunner.manager.find<ContractorPermission>(
          ContractorPermission,
          findManyOptions,
        );
      return contractorPermission;
    } else {
      const contractorPermission =
        await this.contractorPermissionsRepository.find(findManyOptions);
      return contractorPermission;
    }
  }

  async findOneContractorPermission(
    params: FindContractorPermissionDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<ContractorPermission> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = Equal(params.userUUID);
        } else if (key === 'contractorUUID') {
          where['contractor'] = Equal(params.contractorUUID);
        } else {
          where[key] = value;
        }
      }
    });
    const findOneOptions: FindOneOptions<ContractorPermission> = {
      withDeleted: withDeleted ? withDeleted : false,
      where,
    };
    if (queryRunner) {
      const contractorPermission =
        await queryRunner.manager.findOne<ContractorPermission>(
          ContractorPermission,
          findOneOptions,
        );
      return contractorPermission;
    } else {
      const contractorPermission =
        await this.contractorPermissionsRepository.findOne(findOneOptions);
      return contractorPermission;
    }
  }

  async findUsersContractorPermission(
    params: FindUsersContractorPermissionDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<ContractorPermission[]> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = Equal(params.userUUID);
        } else if (key === 'contractorUUID') {
          where['contractor'] = Equal(params.contractorUUID);
        } else if (key === 'roles') {
          where['role'] = In(params.roles);
        } else {
          where[key] = value;
        }
      }
    });
    const findManyOptions: FindManyOptions<ContractorPermission> = {
      withDeleted: withDeleted ? withDeleted : false,
      where,
    };
    if (queryRunner) {
      const contractorPermission =
        await queryRunner.manager.find<ContractorPermission>(
          ContractorPermission,
          findManyOptions,
        );
      return contractorPermission;
    } else {
      const contractorPermission =
        await this.contractorPermissionsRepository.find(findManyOptions);
      return contractorPermission;
    }
  }

  async findContractorOwnerPermissionList(
    params: FindContractorPermissionWithOutRoleDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorPermission[]> {
    const findManyOptions: FindManyOptions<ContractorPermission> = {
      where: {
        user: Equal(params.userUUID),
        contractor: Equal(params.contractorUUID),
        role: Equal(USER_TYPE.OWNER),
      },
    };
    if (queryRunner) {
      const contractorPermissionList =
        await queryRunner.manager.find<ContractorPermission>(
          ContractorPermission,
          findManyOptions,
        );
      return contractorPermissionList;
    } else {
      const contractorPermissionList =
        await this.contractorPermissionsRepository.find(findManyOptions);
      return contractorPermissionList;
    }
  }

  async findContractorPermissionWithOutViewerRole(
    params: FindContractorPermissionWithOutRoleDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<ContractorPermission> {
    const findOneOptions: FindOneOptions<ContractorPermission> = {
      withDeleted: withDeleted ? withDeleted : false,
      where: {
        user: Equal(params.userUUID),
        contractor: Equal(params.contractorUUID),
        role: Not(Equal(USER_TYPE.VIEWER)),
      },
    };
    if (queryRunner) {
      const contractorPermission =
        await queryRunner.manager.findOne<ContractorPermission>(
          ContractorPermission,
          findOneOptions,
        );
      return contractorPermission;
    } else {
      const contractorPermission =
        await this.contractorPermissionsRepository.findOne(findOneOptions);
      return contractorPermission;
    }
  }

  async upsertContractorPermission(
    contractorPermission: ContractorPermission | null,
    contractorViewerPermission: ContractorPermission | null,
    params: UpsertContractorPermissionDto,
    queryRunner?: QueryRunner,
  ) {
    if (contractorPermission) {
      if (queryRunner) {
        const { user, contractor, provider, jobTitle, team } =
          await this.findRelation(params, queryRunner);
        if (provider) contractorPermission.provider = provider;
        if (jobTitle) contractorPermission.jobTitle = jobTitle;
        if (team) contractorPermission.team = team;
        if (params.role) {
          contractorPermission.role = USER_TYPE[params.role];
          if (
            params.role === USER_TYPE.OWNER &&
            contractor.ownerUUID !== user.uuid
          ) {
            await queryRunner.manager.update(
              ContractorPermission,
              {
                user: contractor.ownerUUID,
                contractor,
                role: USER_TYPE.OWNER,
              },
              { role: USER_TYPE.CO_OWNER },
            );
            contractor.owner = user;
            await queryRunner.manager.save(Contractor, contractor);
          }
        }
        if (params.state) contractorPermission.state = params.state;
        if (params.isIncludeAttendanceAggregation !== undefined) {
          if (!params.isIncludeAttendanceAggregation) {
            const createViewerParam = new CreateContractorPermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              userUUID: params.userUUID,
              providerUUID: params.providerUUID,
              jobTitleUUID: jobTitle ? jobTitle.uuid : null,
              teamUUID: team ? team.uuid : null,
              contractorUUID: params.contractorUUID,
              role: USER_TYPE.VIEWER,
            });
            if (!contractorViewerPermission)
              await this.createContractorPermission(
                createViewerParam,
                queryRunner,
              );
          } else {
            if (contractorViewerPermission) {
              await queryRunner.manager.remove(
                ContractorPermission,
                contractorViewerPermission,
              );
            }
          }
        }
        await queryRunner.manager.update(
          ContractorPermission,
          { uuid: contractorPermission.uuid },
          contractorPermission,
        );
        return contractorPermission;
      }
      const { user, contractor, provider, jobTitle, team } =
        await this.findRelation(params);
      if (provider) contractorPermission.provider = provider;
      if (jobTitle) contractorPermission.jobTitle = jobTitle;
      if (team) contractorPermission.team = team;
      if (params.role) {
        contractorPermission.role = USER_TYPE[params.role];
        if (
          params.role === USER_TYPE.OWNER &&
          contractor.ownerUUID !== user.uuid
        ) {
          await this.contractorPermissionsRepository.update(
            {
              user: contractor.ownerUUID,
              contractor,
              role: USER_TYPE.OWNER,
            },
            { role: USER_TYPE.CO_OWNER },
          );
          contractor.owner = user;
          await contractor.save();
        }
      }
      if (params.state) contractorPermission.state = params.state;
      if (params.isIncludeAttendanceAggregation !== undefined) {
        if (!params.isIncludeAttendanceAggregation) {
          const createViewerParam = new CreateContractorPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: params.userUUID,
            providerUUID: params.providerUUID,
            jobTitleUUID: jobTitle ? jobTitle.uuid : null,
            teamUUID: team ? team.uuid : null,
            contractorUUID: params.contractorUUID,
            role: USER_TYPE.VIEWER,
          });
          if (!contractorViewerPermission)
            await this.createContractorPermission(createViewerParam);
        } else {
          if (contractorViewerPermission) {
            await contractorViewerPermission.remove();
          }
        }
      }
      await this.contractorPermissionsRepository.update(
        { uuid: contractorPermission.uuid },
        contractorPermission,
      );
      return contractorPermission;
    } else {
      if (queryRunner) {
        return await this.createContractorPermission(params, queryRunner);
      } else {
        return await this.createContractorPermission(params);
      }
    }
  }

  async updateContractorPermission(
    updateContractorPermission: ContractorPermission,
    params: UpdatePermissionDto,
    queryRunner?: QueryRunner,
  ) {
    if (updateContractorPermission) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          updateContractorPermission[key] = value;
        }
      });
      if (params.providerUUID) {
        const provider = await findUser(
          params.providerUUID,
          this.usersRepository,
          queryRunner,
        );
        updateContractorPermission.provider = provider;
      }
      if (params.jobTitleUUID) {
        const jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
        updateContractorPermission.jobTitle = jobTitle;
      }
      if (params.teamUUID) {
        const team = await findTeam(
          params.teamUUID,
          this.teamsRepository,
          queryRunner,
        );
        updateContractorPermission.team = team;
      }

      if (queryRunner) {
        await queryRunner.manager.update<ContractorPermission>(
          ContractorPermission,
          { uuid: updateContractorPermission.uuid },
          updateContractorPermission,
        );
      } else {
        await this.contractorPermissionsRepository.update(
          { uuid: updateContractorPermission.uuid },
          updateContractorPermission,
        );
      }
      return updateContractorPermission;
    } else {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor permission.`,
      });
    }
  }

  async findContractorPermissionList(
    params: FindContractorPermissionListDto,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<ContractorPermission> = {
      select: ContractorPermissionFindContractorPermissionListSelect,
      where: {
        contractor: Equal(params.contractorUUID),
        role: In(params.roles),
      },
      relations: {
        user: {
          profile: true,
        },
        provider: {
          profile: true,
        },
        contractor: true,
        team: true,
        jobTitle: true,
      },
    };
    const itemCount = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    findManyOptions.skip = GetPageNo(params.page) * itemCount;
    findManyOptions.take = itemCount;
    if (queryRunner) {
      const [contractorPermissions, totalCount] =
        await queryRunner.manager.findAndCount(
          ContractorPermission,
          findManyOptions,
        );
      return params.withCount
        ? { contractorPermissions, totalCount }
        : { contractorPermissions };
    }
    const [contractorPermissions, totalCount] =
      await this.contractorPermissionsRepository.findAndCount(findManyOptions);
    return params.withCount
      ? { contractorPermissions, totalCount }
      : { contractorPermissions };
  }

  async searchContractorPermissionList(
    params: SearchContractorPermissionListDto,
    queryRunner?: QueryRunner,
  ) {
    const findMembersOptions: FindManyOptions<ContractorPermissionProfile> = {
      select: {
        uuid: true,
        name: true,
        phone: true,
        contractorUUID: true,
        contractor: true,
        userUUID: true,
        user: true,
      },
      where: [
        {
          contractorUUID: Equal(params.contractorUUID),
          name: Like(`%${params.keyword}%`),
        },
        {
          contractorUUID: Equal(params.contractorUUID),
          phone: Like(`%${params.keyword}%`),
        },
      ],
    };
    const findManyOptions: FindManyOptions<ContractorPermission> = {
      select: ContractorPermissionFindContractorPermissionListSelect,
      where: {
        contractor: Equal(params.contractorUUID),
        role: In(params.roles),
      },
      relations: {
        user: {
          profile: true,
        },
        provider: {
          profile: true,
        },
        contractor: true,
        team: true,
        jobTitle: true,
      },
    };
    const itemCount = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    findManyOptions.skip = GetPageNo(params.page) * itemCount;
    findManyOptions.take = itemCount;
    if (queryRunner) {
      const contractorPermissionProfiles = await queryRunner.manager.find(
        ContractorPermissionProfile,
        findMembersOptions,
      );
      findManyOptions.where['user'] = In(
        contractorPermissionProfiles.map(
          (permissionProfile) => permissionProfile.userUUID as string,
        ),
      );
      const [contractorPermissions, totalCount] =
        await queryRunner.manager.findAndCount(
          ContractorPermission,
          findManyOptions,
        );
      return params.withCount
        ? { contractorPermissions, contractorPermissionProfiles, totalCount }
        : { contractorPermissions, contractorPermissionProfiles };
    }
    const contractorPermissionProfiles =
      await this.contractorPermissionProfilesRepository.find(
        findMembersOptions,
      );
    findManyOptions.where['user'] = In(
      contractorPermissionProfiles.map(
        (permissionProfile) => permissionProfile.userUUID as string,
      ),
    );
    const [contractorPermissions, totalCount] =
      await this.contractorPermissionsRepository.findAndCount(findManyOptions);
    return params.withCount
      ? { contractorPermissions, contractorPermissionProfiles, totalCount }
      : { contractorPermissions, contractorPermissionProfiles };
  }

  async findOneContractorPermissionByUserUUID(
    params: FindOneContractorPermissionByUserUUIDDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<ContractorPermission> = {
      select: ContractorPermissionFindContractorPermissionListSelect,
      where: {
        contractor: Equal(params.contractorUUID),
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
        contractor: true,
        team: true,
        jobTitle: true,
      },
    };
    if (queryRunner) {
      const contractorPermission = await queryRunner.manager.findOne(
        ContractorPermission,
        findOneOptions,
      );
      return contractorPermission;
    }
    const contractorPermission =
      await this.contractorPermissionsRepository.findOne(findOneOptions);
    return contractorPermission;
  }
  async findOneContractorPermissionByOnlyUserUUID(
    userUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<ContractorPermission> = {
      select: ContractorPermissionFindContractorPermissionListSelect,
      where: {
        user: Equal(userUUID),
      },
      relations: {
        user: {
          profile: true,
        },
        provider: {
          profile: true,
        },
        contractor: true,
        team: true,
        jobTitle: true,
      },
    };
    if (queryRunner) {
      const contractorPermission = await queryRunner.manager.findOne(
        ContractorPermission,
        findOneOptions,
      );
      return contractorPermission;
    }
    const contractorPermission =
      await this.contractorPermissionsRepository.findOne(findOneOptions);
    return contractorPermission;
  }
  async findAllContractorPermissionByContractorUUID(
    contractorUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<ContractorPermission> = {
      select:
        ContractorPermissionFindContractorPermissionForSendInitStateSelect,
      where: {
        contractor: Equal(contractorUUID),
      },
      relations: {
        user: {
          profile: true,
        },
      },
    };
    if (queryRunner) {
      const permissions = await queryRunner.manager.find(
        ContractorPermission,
        findManyOptions,
      );
      return { permissions };
    }
    const permissions = await this.contractorPermissionsRepository.find(
      findManyOptions,
    );
    return { permissions };
  }

  async findPermissionsByUserUUIDListAndAnnouncement(
    paramsDto: FindPermissionWithUserUUIDListAndAnnouncementDto,
    queryRunner?: QueryRunner,
  ) {
    const roles =
      paramsDto.announcement.targetPermissions.length === 0
        ? AnnouncementTargetPermission.allMember
        : paramsDto.announcement.targetPermissions;
    const findManyOptions: FindManyOptions<ContractorPermission> = {
      select: ContractorPermissionRoleCheckSelect,
      where: {
        user: In(paramsDto.userUUIDList),
        role: In(roles),
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.find(
        ContractorPermission,
        findManyOptions,
      );
    }
    return await this.contractorPermissionsRepository.find(findManyOptions);
  }

  async recoverContractorPermission(
    contractorPermission: ContractorPermission,
    queryRunner?: QueryRunner,
  ) {
    let recoverContractorPermission: ContractorPermission;
    if (queryRunner) {
      recoverContractorPermission = await queryRunner.manager.recover(
        ContractorPermission,
        contractorPermission,
      );
    } else {
      recoverContractorPermission =
        await this.contractorPermissionsRepository.recover(
          contractorPermission,
        );
    }
    return recoverContractorPermission;
  }

  async findContractorPermissionListWithOutRelation(
    params: FindContractorPermissionListWithOutRelationDto,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<ContractorPermission> = {
      select: ContractorPermissionRoleCheckSelect,
      where: {
        contractor: Equal(params.contractorUUID),
        role: In(params.roles),
        state: PERMISSION_STATE.ALLOWED,
      },
    };
    if (queryRunner) {
      const contractorPermissions = await queryRunner.manager.find(
        ContractorPermission,
        findManyOptions,
      );
      return { contractorPermissions };
    }
    const contractorPermissions =
      await this.contractorPermissionsRepository.find(findManyOptions);
    return { contractorPermissions };
  }

  async removeContractorPermissionByAttendanceInfo(
    contractorAttendanceInfo: ContractorAttendanceInfo,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<ContractorPermission> = {
      where: {
        contractor: Equal(contractorAttendanceInfo.contractorUUID),
        user: Equal(contractorAttendanceInfo.userUUID),
      },
    };
    if (queryRunner) {
      const permission = await queryRunner.manager.find(
        ContractorPermission,
        findManyOptions,
      );
      return await queryRunner.manager.remove(ContractorPermission, permission);
    }
    const permission = await this.contractorPermissionsRepository.find(
      findManyOptions,
    );
    return await this.contractorPermissionsRepository.remove(permission);
  }
}
