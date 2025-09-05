import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  JOB_TITLES_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlacePermission } from './entities/tong-place-permission.entity';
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
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  TongPlacePermissionFindTongPlacePermissionForSendInitStateSelect,
  TongPlacePermissionFindTongPlacePermissionListSelect,
  TongPlacePermissionWithTongPlaceSelect,
} from './constants/tong-place-permission.relation-select';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { CreateTongPlacePermissionDto } from '../permissions/dto/create-permission.dto';
import {
  FindOneTongPlacePermissionByUserUUIDDto,
  FindTongPlacePermissionDto,
  FindTongPlacePermissionListDto,
  FindTongPlacePermissionListWithRelationsDto,
  FindTongPlacePermissionRelatedPartnerCompanyDto,
  FindTongPlacePermissionWithOutRoleDto,
  SearchTongPlacePermissionListDto,
} from '../permissions/dto/find-permission.dto';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Team } from '../teams/entities/team.entity';
import { JobTitleDefaultSelect } from '../job-titles/constants/job-title.default-select';
import { TeamDefaultSelect } from '../teams/constants/team.default-select';
import { UserWithoutPasswordSelect } from '../users/constants/user.default-select';
import { TongPlaceDefaultSelect } from '../tong-places/constants/tong-place.default-select';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { GetPageNo } from '../../utils/PageNationUtils';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { UpsertTongPlacePermissionDto } from './dto/upsert-tong-place-permission.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { UpdatePermissionDto } from '../permissions/dto/update-permission.dto';
import { findUser } from '../../utils/findRelations/find-user';
import { findJobTitle } from '../../utils/findRelations/find-job-title';
import { findTeam } from '../../utils/findRelations/find-team';
import {
  TongPlacePermissionRoleCheckSelect,
  TongPlacePermissionWithPKSelect,
} from './constants/tong-place-permission.default-select';
import {
  FindPermissionWithUserUUIDListAndAnnouncementDto,
  FindTongPlacePermissionListWithOutRelationDto,
} from '../permissions/dto/find-permission-with-announcement.dto';
import { AnnouncementTargetPermission } from '../announcements/enum/announcement-type.enum';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { criteriaType } from '../../types/type-orm/criteria-type';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';

@Injectable()
export class TongPlacePermissionsService {
  constructor(
    @Inject(TONG_PLACE_PERMISSIONS_REPOSITORY)
    private tongPlacePermissionsRepository: Repository<TongPlacePermission>,
    @Inject(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY)
    private tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
  ) {}
  find(
    findManyOptions: FindManyOptions<TongPlacePermission>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(TongPlacePermission, findManyOptions);
    return this.tongPlacePermissionsRepository.find(findManyOptions);
  }
  findAndCount(
    findManyOptions: FindManyOptions<TongPlacePermission>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        TongPlacePermission,
        findManyOptions,
      );
    return this.tongPlacePermissionsRepository.findAndCount(findManyOptions);
  }
  findOne(
    findOneOptions: FindOneOptions<TongPlacePermission>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(TongPlacePermission, findOneOptions);
    return this.tongPlacePermissionsRepository.findOne(findOneOptions);
  }
  update(
    criteria: criteriaType,
    partialEntity: QueryDeepPartialEntity<TongPlacePermission>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      return queryRunner.manager.update(
        TongPlacePermission,
        criteria,
        partialEntity,
      );
    }
    return this.tongPlacePermissionsRepository.update(criteria, partialEntity);
  }

  async findRelation(
    params: CreateTongPlacePermissionDto,
    queryRunner?: QueryRunner,
  ) {
    let user: User;
    let provider: User;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    if (queryRunner) {
      [user, tongPlace] = await Promise.all([
        queryRunner.manager.findOne<User>(User, {
          select: UserWithoutPasswordSelect,
          where: {
            uuid: params.userUUID,
          },
        }),
        queryRunner.manager.findOne<TongPlace>(TongPlace, {
          select: TongPlaceDefaultSelect,
          where: {
            uuid: params.tongPlaceUUID,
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
      [user, tongPlace] = await Promise.all([
        this.usersRepository.findOne({
          select: UserWithoutPasswordSelect,
          where: {
            uuid: params.userUUID,
          },
        }),
        this.tongPlacesRepository.findOne({
          select: TongPlaceDefaultSelect,
          where: {
            uuid: params.tongPlaceUUID,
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
    if (!tongPlace) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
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
    return { user, provider, tongPlace, jobTitle, team };
  }

  async createTongPlacePermission(
    params: CreateTongPlacePermissionDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlacePermission> {
    /**
     * tong place permission check
     * 권한은 VIEWER 포함해서 2개까지 가질 수 있다.
     */
    const tongPlacePermissions = await this.findAllTongPlacePermission(
      new FindTongPlacePermissionDto({
        userUUID: params.userUUID,
        tongPlaceUUID: params.tongPlaceUUID,
      }),
      true,
      queryRunner,
    );
    if (tongPlacePermissions.length === 2) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} cannot have more than two tong place permission.`,
      });
    } else if (tongPlacePermissions.length === 1) {
      if (
        tongPlacePermissions[0].role !== USER_TYPE.VIEWER &&
        params.role !== USER_TYPE.VIEWER
      ) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} already have ${tongPlacePermissions[0].role} tong place permission.`,
        });
      }
    }

    const { user, provider, tongPlace, jobTitle, team } =
      await this.findRelation(params, queryRunner);
    if (queryRunner) {
      const tongPlacePermission =
        queryRunner.manager.create(TongPlacePermission);
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key.includes('UUID')) return;
          tongPlacePermission[key] = value;
        }
      });
      tongPlacePermission.user = user;
      tongPlacePermission.provider = provider;
      tongPlacePermission.tongPlace = tongPlace;
      tongPlacePermission.jobTitle = jobTitle;
      tongPlacePermission.team = team;
      await queryRunner.manager.save(TongPlacePermission, tongPlacePermission);
      delete tongPlacePermission.provider;
      delete tongPlacePermission.jobTitle;
      delete tongPlacePermission.team;
      return tongPlacePermission;
    } else {
      const tongPlacePermission = this.tongPlacePermissionsRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key.includes('UUID')) return;
          tongPlacePermission[key] = value;
        }
      });
      tongPlacePermission.user = user;
      tongPlacePermission.provider = provider;
      tongPlacePermission.tongPlace = tongPlace;
      tongPlacePermission.jobTitle = jobTitle;
      tongPlacePermission.team = team;
      await tongPlacePermission.save();
      delete tongPlacePermission.provider;
      delete tongPlacePermission.jobTitle;
      delete tongPlacePermission.team;
      return tongPlacePermission;
    }
  }

  async findAllTongPlacePermission(
    params: FindTongPlacePermissionDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<TongPlacePermission[]> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = Equal(params.userUUID);
        } else if (key === 'tongPlaceUUID') {
          where['tongPlace'] = Equal(params.tongPlaceUUID);
        } else {
          where[key] = value;
        }
      }
    });
    const findManyOptions: FindManyOptions<TongPlacePermission> = {
      select: TongPlacePermissionWithPKSelect,
      withDeleted: withDeleted ? withDeleted : false,
      where,
    };
    return await this.find(findManyOptions, queryRunner);
  }

  async findOneTongPlacePermission(
    params: FindTongPlacePermissionDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<TongPlacePermission> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = Equal(params.userUUID);
        } else if (key === 'tongPlaceUUID') {
          where['tongPlace'] = Equal(params.tongPlaceUUID);
        } else {
          where[key] = value;
        }
      }
    });
    const findOneOptions: FindOneOptions<TongPlacePermission> = {
      withDeleted: withDeleted ? withDeleted : false,
      where,
    };
    return await this.findOne(findOneOptions, queryRunner);
  }

  async findTongPlacePermissionList(
    params: FindTongPlacePermissionListDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    tongPlacePermissions: TongPlacePermission[];
    totalCount?: number;
  }> {
    const findManyOptions: FindManyOptions<TongPlacePermission> = {
      select: TongPlacePermissionFindTongPlacePermissionListSelect,
      where: {
        tongPlace: Equal(params.tongPlaceUUID),
        role: In(params.roles),
      },
      relations: {
        user: {
          profile: true,
        },
        provider: {
          profile: true,
        },
        tongPlace: true,
        team: true,
        jobTitle: true,
      },
    };
    const itemCount = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    findManyOptions.skip = GetPageNo(params.page) * itemCount;
    findManyOptions.take = itemCount;

    const [tongPlacePermissions, totalCount] = await this.findAndCount(
      findManyOptions,
      queryRunner,
    );
    return params.withCount
      ? { tongPlacePermissions, totalCount }
      : { tongPlacePermissions };
  }

  async searchTongPlacePermissionList(
    params: SearchTongPlacePermissionListDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    tongPlacePermissions: TongPlacePermission[];
    tongPlacePermissionProfiles: TongPlacePermissionProfile[];
    totalCount?: number;
  }> {
    const findMembersOptions: FindManyOptions<TongPlacePermissionProfile> = {
      select: {
        uuid: true,
        name: true,
        phone: true,
        tongPlaceUUID: true,
        tongPlace: true,
        user: true,
        userUUID: true,
      },
      where: [
        {
          tongPlaceUUID: Equal(params.tongPlaceUUID),
          name: Like(`%${params.keyword}%`),
        },
        {
          tongPlaceUUID: Equal(params.tongPlaceUUID),
          phone: Like(`%${params.keyword}%`),
        },
      ],
    };
    const findManyOptions: FindManyOptions<TongPlacePermission> = {
      select: TongPlacePermissionFindTongPlacePermissionListSelect,
      where: {
        tongPlace: Equal(params.tongPlaceUUID),
        role: In(params.roles),
      },
      relations: {
        user: {
          profile: true,
        },
        provider: {
          profile: true,
        },
        tongPlace: true,
        team: true,
        jobTitle: true,
      },
    };
    const itemCount = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    findManyOptions.skip = GetPageNo(params.page) * itemCount;
    findManyOptions.take = itemCount;
    if (queryRunner) {
      const tongPlacePermissionProfiles = await queryRunner.manager.find(
        TongPlacePermissionProfile,
        findMembersOptions,
      );
      findManyOptions.where['user'] = In(
        tongPlacePermissionProfiles.map(
          (permissionProfile) => permissionProfile.userUUID as string,
        ),
      );
      const [tongPlacePermissions, totalCount] =
        await queryRunner.manager.findAndCount(
          TongPlacePermission,
          findManyOptions,
        );
      return params.withCount
        ? { tongPlacePermissions, tongPlacePermissionProfiles, totalCount }
        : { tongPlacePermissions, tongPlacePermissionProfiles };
    }
    const tongPlacePermissionProfiles =
      await this.tongPlacePermissionProfilesRepository.find(findMembersOptions);
    findManyOptions.where['user'] = In(
      tongPlacePermissionProfiles.map(
        (permissionProfile) => permissionProfile.userUUID as string,
      ),
    );
    const [tongPlacePermissions, totalCount] =
      await this.tongPlacePermissionsRepository.findAndCount(findManyOptions);
    return params.withCount
      ? { tongPlacePermissions, tongPlacePermissionProfiles, totalCount }
      : { tongPlacePermissions, tongPlacePermissionProfiles };
  }

  async findTongPlacePermissionListWithRelationParams(
    params: FindTongPlacePermissionListWithRelationsDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    tongPlacePermissions: TongPlacePermission[];
  }> {
    const relations = params.relations ? params.relations : {};
    const findManyOptions: FindManyOptions<TongPlacePermission> = {
      select: TongPlacePermissionFindTongPlacePermissionListSelect,
      where: params.list.map((param) => {
        return {
          tongPlace: Equal(param.tongPlaceUUID),
          user: Equal(param.userUUID),
          state: PERMISSION_STATE.ALLOWED,
        };
      }),
      relations,
    };
    if (queryRunner) {
      const tongPlacePermissions = await queryRunner.manager.find(
        TongPlacePermission,
        findManyOptions,
      );
      return {
        tongPlacePermissions,
      };
    }
    const tongPlacePermissions = await this.tongPlacePermissionsRepository.find(
      findManyOptions,
    );
    return {
      tongPlacePermissions,
    };
  }

  async accessibleTongPlace(userUUID: string, queryRunner?: QueryRunner) {
    const findManyOptions: FindManyOptions<TongPlacePermission> = {
      select: TongPlacePermissionWithTongPlaceSelect,
      where: {
        user: Equal(userUUID),
        state: PERMISSION_STATE.ALLOWED,
      },
      order: {
        createdAt: 'ASC',
      },
      relations: {
        tongPlace: true,
      },
    };
    if (queryRunner) {
      const tongPlacePermission =
        await queryRunner.manager.find<TongPlacePermission>(
          TongPlacePermission,
          findManyOptions,
        );
      const beforeAvailableTongPlace = tongPlacePermission.map(
        (item) => item.tongPlace,
      );
      const availableTongPlace = beforeAvailableTongPlace.filter(
        (obj: TongPlace, index, self) =>
          self.findIndex((item: TongPlace) => item.uuid === obj.uuid) === index,
      );
      return availableTongPlace;
    } else {
      const tongPlacePermission =
        await this.tongPlacePermissionsRepository.find(findManyOptions);
      const beforeAvailableTongPlace = tongPlacePermission.map(
        (item) => item.tongPlace,
      );
      const availableTongPlace = beforeAvailableTongPlace.filter(
        (obj: TongPlace, index, self) =>
          self.findIndex((item: TongPlace) => item.uuid === obj.uuid) === index,
      );
      return availableTongPlace;
    }
  }

  async accessibleAndNotAccessibleTongPlacePermission(
    userUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<TongPlacePermission> = {
      select: TongPlacePermissionWithTongPlaceSelect,
      where: {
        user: Equal(userUUID),
      },
      order: {
        createdAt: 'ASC',
      },
      relations: {
        tongPlace: true,
      },
    };

    let tongPlacePermissions: TongPlacePermission[];
    let availableTongPlace: TongPlace[];
    if (queryRunner) {
      tongPlacePermissions =
        await queryRunner.manager.find<TongPlacePermission>(
          TongPlacePermission,
          findManyOptions,
        );
      availableTongPlace = tongPlacePermissions.map(
        (item: TongPlacePermission) => item.tongPlace as TongPlace,
      );
    } else {
      tongPlacePermissions = await this.tongPlacePermissionsRepository.find(
        findManyOptions,
      );
      availableTongPlace = tongPlacePermissions.map(
        (item) => item.tongPlace as TongPlace,
      );
    }
    if (availableTongPlace.length === 0)
      return { availableTongPlace, tongPlacePermissions };
    const setAvailableTongPlace = availableTongPlace.filter(
      (obj, index, self) =>
        self.findIndex((item) => item.uuid === obj.uuid) === index,
    );
    const setTongPlacePermission = Array.from(
      { length: setAvailableTongPlace.length },
      (_k, v) => {
        const userOneTongPlacePermission = tongPlacePermissions.filter(
          (item) =>
            (item.tongPlace as TongPlace).uuid ===
            (setAvailableTongPlace[v] as TongPlace).uuid,
        );
        if (userOneTongPlacePermission.length <= 1)
          return userOneTongPlacePermission[0];
        const roles = userOneTongPlacePermission.map((item) => item.role);
        if (roles.includes(USER_TYPE.COMMON_MEMBER)) {
          const returnPermission = userOneTongPlacePermission.filter(
            (item) => item.role === USER_TYPE.VIEWER,
          );
          return returnPermission[0];
        }
        const returnPermission = userOneTongPlacePermission.filter(
          (item) => item.role !== USER_TYPE.VIEWER,
        );
        return returnPermission[0];
      },
    );
    return {
      availableTongPlace: setAvailableTongPlace,
      tongPlacePermissions: setTongPlacePermission,
    };
  }

  async findTongPlacePermissionWithOutViewerRole(
    params: FindTongPlacePermissionWithOutRoleDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<TongPlacePermission> = {
      withDeleted: withDeleted ? withDeleted : false,
      where: {
        user: Equal(params.userUUID),
        tongPlace: Equal(params.tongPlaceUUID),
        role: Not(Equal(USER_TYPE.VIEWER)),
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.findOne<TongPlacePermission>(
        TongPlacePermission,
        findOneOptions,
      );
    }
    return await this.tongPlacePermissionsRepository.findOne(findOneOptions);
  }

  async findTOngPlaceOwnerPermissionList(
    params: FindTongPlacePermissionWithOutRoleDto,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<TongPlacePermission> = {
      where: {
        user: Equal(params.userUUID),
        tongPlace: Equal(params.tongPlaceUUID),
        role: Equal(USER_TYPE.OWNER),
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.find<TongPlacePermission>(
        TongPlacePermission,
        findManyOptions,
      );
    }
    return await this.tongPlacePermissionsRepository.find(findManyOptions);
  }

  async upsertTongPlacePermission(
    tongPlacePermission: TongPlacePermission,
    tongPlaceViewerPermission: TongPlacePermission | null,
    params: UpsertTongPlacePermissionDto,
    queryRunner?: QueryRunner,
  ) {
    if (!tongPlacePermission) {
      if (queryRunner) {
        return await this.createTongPlacePermission(params, queryRunner);
      }
      return await this.createTongPlacePermission(params);
    }
    if (queryRunner) {
      const { user, tongPlace, provider, jobTitle, team } =
        await this.findRelation(params, queryRunner);
      if (provider) tongPlacePermission.provider = provider;
      if (jobTitle) tongPlacePermission.jobTitle = jobTitle;
      if (team) tongPlacePermission.team = team;
      if (params.role) {
        tongPlacePermission.role = USER_TYPE[params.role];
        if (
          params.role === USER_TYPE.OWNER &&
          tongPlace.ownerUUID !== user.uuid
        ) {
          await queryRunner.manager.update(
            TongPlacePermission,
            {
              user: Equal(tongPlace.ownerUUID),
              tongPlace: Equal(tongPlace.uuid),
              role: USER_TYPE.OWNER,
            },
            { role: USER_TYPE.CO_OWNER },
          );
          tongPlace.owner = user;
          await queryRunner.manager.save(TongPlace, tongPlace);
        }
      }
      if (params.state) tongPlacePermission.state = params.state;
      if (params.isIncludeAttendanceAggregation !== undefined) {
        if (!params.isIncludeAttendanceAggregation) {
          const createViewerParam = new CreateTongPlacePermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: params.userUUID,
            providerUUID: params.providerUUID,
            jobTitleUUID: jobTitle ? jobTitle.uuid : null,
            teamUUID: team ? team.uuid : null,
            tongPlaceUUID: params.tongPlaceUUID,
            role: USER_TYPE.VIEWER,
          });
          if (!tongPlaceViewerPermission)
            await this.createTongPlacePermission(
              createViewerParam,
              queryRunner,
            );
        } else {
          if (tongPlaceViewerPermission) {
            await queryRunner.manager.remove(
              TongPlacePermission,
              tongPlaceViewerPermission,
            );
          }
        }
      }
      await queryRunner.manager.update(
        TongPlacePermission,
        { uuid: tongPlacePermission.uuid },
        tongPlacePermission,
      );
      return tongPlacePermission;
    }
    const { user, tongPlace, provider, jobTitle, team } =
      await this.findRelation(params);
    if (provider) tongPlacePermission.provider = provider;
    if (jobTitle) tongPlacePermission.jobTitle = jobTitle;
    if (team) tongPlacePermission.team = team;
    if (params.role) {
      tongPlacePermission.role = USER_TYPE[params.role];
      if (
        params.role === USER_TYPE.OWNER &&
        tongPlace.ownerUUID !== user.uuid
      ) {
        await this.tongPlacePermissionsRepository.update(
          {
            user: Equal(tongPlace.ownerUUID),
            tongPlace: Equal(tongPlace.uuid),
            role: USER_TYPE.OWNER,
          },
          { role: USER_TYPE.CO_OWNER },
        );
        tongPlace.owner = user;
        await tongPlace.save();
      }
    }
    if (params.state) tongPlacePermission.state = params.state;
    if (params.isIncludeAttendanceAggregation !== undefined) {
      if (!params.isIncludeAttendanceAggregation) {
        const createViewerParam = new CreateTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          userUUID: params.userUUID,
          providerUUID: params.providerUUID,
          jobTitleUUID: jobTitle ? jobTitle.uuid : null,
          teamUUID: team ? team.uuid : null,
          tongPlaceUUID: params.tongPlaceUUID,
          role: USER_TYPE.VIEWER,
        });
        if (!tongPlaceViewerPermission)
          await this.createTongPlacePermission(createViewerParam);
      } else {
        if (tongPlaceViewerPermission) {
          await tongPlaceViewerPermission.remove();
        }
      }
    }
    await this.tongPlacePermissionsRepository.update(
      { uuid: tongPlacePermission.uuid },
      tongPlacePermission,
    );
    return tongPlacePermission;
  }

  async updateTongPlacePermission(
    updateTongPlacePermission: TongPlacePermission,
    params: UpdatePermissionDto,
    queryRunner?: QueryRunner,
  ) {
    if (!updateTongPlacePermission)
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place permission.`,
      });
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        if (key.includes('UUID')) return;
        updateTongPlacePermission[key] = value;
      }
    });
    if (params.providerUUID) {
      const provider = await findUser(
        params.providerUUID,
        this.usersRepository,
        queryRunner,
      );
      updateTongPlacePermission.provider = provider;
    }
    if (params.jobTitleUUID) {
      const jobTitle = await findJobTitle(
        params.jobTitleUUID,
        this.jobTitlesRepository,
        queryRunner,
      );
      updateTongPlacePermission.jobTitle = jobTitle;
    }
    if (params.teamUUID) {
      const team = await findTeam(
        params.teamUUID,
        this.teamsRepository,
        queryRunner,
      );
      updateTongPlacePermission.team = team;
    }

    if (queryRunner) {
      await queryRunner.manager.update<TongPlacePermission>(
        TongPlacePermission,
        { uuid: updateTongPlacePermission.uuid },
        updateTongPlacePermission,
      );

      return updateTongPlacePermission;
    }
    await this.tongPlacePermissionsRepository.update(
      { uuid: updateTongPlacePermission.uuid },
      updateTongPlacePermission,
    );

    return updateTongPlacePermission;
  }

  async findOneTongPlacePermissionByUserUUID(
    params: FindOneTongPlacePermissionByUserUUIDDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<TongPlacePermission> = {
      select: TongPlacePermissionFindTongPlacePermissionListSelect,
      where: {
        tongPlace: Equal(params.tongPlaceUUID),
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
        tongPlace: true,
        team: true,
        jobTitle: true,
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.findOne(
        TongPlacePermission,
        findOneOptions,
      );
    }
    return await this.tongPlacePermissionsRepository.findOne(findOneOptions);
  }
  async findOneTongPlaceOwnerPermission(
    params: { tongPlaceUUID: string },
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<TongPlacePermission> = {
      select: TongPlacePermissionFindTongPlacePermissionListSelect,
      where: {
        tongPlace: Equal(params.tongPlaceUUID),
        role: In([USER_TYPE.OWNER]),
      },
      relations: {
        user: {
          profile: true,
        },
        provider: {
          profile: true,
        },
        tongPlace: true,
        team: true,
        jobTitle: true,
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.findOne(
        TongPlacePermission,
        findOneOptions,
      );
    }
    return await this.tongPlacePermissionsRepository.findOne(findOneOptions);
  }

  async findTongPlacePermissionByUserUUID(
    params: FindOneTongPlacePermissionByUserUUIDDto,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<TongPlacePermission> = {
      select: TongPlacePermissionFindTongPlacePermissionListSelect,
      where: {
        tongPlace: Equal(params.tongPlaceUUID),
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
        tongPlace: true,
        team: true,
        jobTitle: true,
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.find(
        TongPlacePermission,
        findManyOptions,
      );
    }
    return await this.tongPlacePermissionsRepository.find(findManyOptions);
  }
  async findTongPlacePermissionByOnlyUserUUID(
    userUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<TongPlacePermission> = {
      select: TongPlacePermissionFindTongPlacePermissionListSelect,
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
        tongPlace: true,
        team: true,
        jobTitle: true,
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.find(
        TongPlacePermission,
        findManyOptions,
      );
    }
    return await this.tongPlacePermissionsRepository.find(findManyOptions);
  }
  async findTongPlacePermissionRelatedPartnerCompany(
    params: FindTongPlacePermissionRelatedPartnerCompanyDto,
  ) {
    const findManyOptions: FindManyOptions<TongPlacePermission> = {
      where: {
        tongPlace: In(params.tongPlaceUUIDList),
        user: Equal(params.userUUID),
        state: PERMISSION_STATE.ALLOWED,
      },
    };
    return await this.tongPlacePermissionsRepository.find(findManyOptions);
  }

  async recoverTongPlacePermission(
    tongPlacePermission: TongPlacePermission,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      return await queryRunner.manager.recover(
        TongPlacePermission,
        tongPlacePermission,
      );
    }
    return await this.tongPlacePermissionsRepository.recover(
      tongPlacePermission,
    );
  }

  async findPermissionsByUserUUIDListAndAnnouncement(
    paramsDto: FindPermissionWithUserUUIDListAndAnnouncementDto,
    queryRunner?: QueryRunner,
  ) {
    const roles =
      paramsDto.announcement.targetPermissions.length === 0
        ? AnnouncementTargetPermission.allMember
        : paramsDto.announcement.targetPermissions;
    const findManyOptions: FindManyOptions<TongPlacePermission> = {
      select: TongPlacePermissionRoleCheckSelect,
      where: {
        user: In(paramsDto.userUUIDList),
        role: In(roles),
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.find(
        TongPlacePermission,
        findManyOptions,
      );
    }
    return await this.tongPlacePermissionsRepository.find(findManyOptions);
  }

  async findTongPlacePermissionListWithOutRelation(
    paramsDto: FindTongPlacePermissionListWithOutRelationDto,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<TongPlacePermission> = {
      select: TongPlacePermissionRoleCheckSelect,
      where: {
        tongPlace: Equal(paramsDto.tongPlaceUUID),
        role: In(paramsDto.roles),
        state: PERMISSION_STATE.ALLOWED,
      },
    };
    if (queryRunner) {
      const tongPlacePermissions = await queryRunner.manager.find(
        TongPlacePermission,
        findManyOptions,
      );
      return { tongPlacePermissions };
    }
    const tongPlacePermissions = await this.tongPlacePermissionsRepository.find(
      findManyOptions,
    );
    return { tongPlacePermissions };
  }

  async findAllTongPlacePermissionByTongPlaceUUID(
    tongPlaceUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<TongPlacePermission> = {
      select: TongPlacePermissionFindTongPlacePermissionForSendInitStateSelect,
      where: {
        tongPlace: Equal(tongPlaceUUID),
      },
      relations: {
        user: {
          profile: true,
        },
      },
    };
    if (queryRunner) {
      const permissions = await queryRunner.manager.find(
        TongPlacePermission,
        findManyOptions,
      );
      return { permissions };
    }
    const permissions = await this.tongPlacePermissionsRepository.find(
      findManyOptions,
    );
    return { permissions };
  }

  async removeTongPlacePermissionByAttendanceInfo(
    tongPlaceAttendanceInfo: TongPlaceAttendanceInfo,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<TongPlacePermission> = {
      where: {
        tongPlace: Equal(tongPlaceAttendanceInfo.tongPlaceUUID),
        user: Equal(tongPlaceAttendanceInfo.userUUID),
      },
    };
    if (queryRunner) {
      const permission = await queryRunner.manager.findOne(
        TongPlacePermission,
        findManyOptions,
      );
      return await queryRunner.manager.remove(TongPlacePermission, permission);
    }
    const permission = await this.tongPlacePermissionsRepository.findOne(
      findManyOptions,
    );
    return await this.tongPlacePermissionsRepository.remove(permission);
  }
}
