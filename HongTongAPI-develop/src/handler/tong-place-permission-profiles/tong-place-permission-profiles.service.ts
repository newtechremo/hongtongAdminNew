import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  JOB_TITLES_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlacePermissionProfile } from './entities/tong-place-permission-profile.entity';
import {
  Equal,
  FindManyOptions,
  FindOptionsSelect,
  In,
  Like,
  QueryRunner,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { User } from '../users/entities/user.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { CreateTongPlacePermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { FindTongPlacePermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { UpsertTongPlacePermissionDto } from '../tong-place-permissions/dto/upsert-tong-place-permission.dto';
import {
  FindContractorUsersParticipatedTongPlacePermission,
  FindPartnerCompanyUsersParticipatedTongPlacePermission,
  FindTongPlacePermissionProfilesRelatedContractorDto,
  FindTongPlacePermissionProfilesWhenNeedRoleCheckFromRoleCheckGuardDto,
  SearchContractorPermissionListDto,
  SearchPartnerCompanyPermissionListDto,
  SearchTongPlacePermissionListDto,
} from '../permissions/dto/find-permission.dto';
import {
  TongPlacePermissionProfileParticipantsSelect,
  TongPlacePermissionProfileWithAllRelationSelect,
  TongPlacePermissionProfileWithOutFileRelationSelect,
  TongPlacePermissionProfileWithRelationSelect,
  TongPlacePermissionProfileWithUserTeamJobTitleSelect,
} from './constants/tong-place-permission-profile.relation-select';
import { GetPageNo } from '../../utils/PageNationUtils';
import { DEFAULT_PAGE_ITEM_COUNT, PageNation } from '../../base/pageNation';
import {
  addSelectWithPreparedAddSelectTasks,
  generateAddSelectTasksForTypeORM,
} from '../../utils/executeQueryWithTransaction';
import { Team } from '../teams/entities/team.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import {
  TongPlacePermissionProfileCheckPermissionSelect,
  TongPlacePermissionProfileDefaultSelect,
} from './constants/tong-place-permission-profile.default-select';
import { TRoleGuardResourceTypeTongPlaceAndResourceKeyContractorCheckDBItem } from '../../guard/dto/role-guard.dto';
import {
  GetTongPlacePermissionProfileQueryDto,
  GetWorkerTongPlacePermissionProfileQueryDto,
} from '../permissions/dto/getPermissionProfileByKeywordQuery.dto';
import {
  SearchTongPlacePermissionByKeywordConditionBuilder,
  SearchWorkerTongPlacePermissionByKeywordConditionBuilder,
} from './utils/searchTongPlacePermissionByKeywordConditionBuilder';
import { UpdatePermissionProfileDto } from '../permissions/dto/update-permission-profile.dto';
import { findJobTitle } from '../../utils/findRelations/find-job-title';
import { findTeam } from '../../utils/findRelations/find-team';
import { CreateFileShareDto } from '../files/dto/create-file.dto';
import { FILE_ENUM } from '../files/enum/file.enum';
import { FileShareTongPlacePermissionProfile } from '../file-share-tong-place-permission-profiles/entities/file-share-tong-place-permission-profile.entity';
import { FindMyTongPlacePermissionProfileDto } from '../permissions/dto/find-my-permission.dto';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { DeepPartial } from 'typeorm/common/DeepPartial';
import { criteriaType } from '../../types/type-orm/criteria-type';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';

@Injectable()
export class TongPlacePermissionProfilesService {
  private readonly tongPlacePermissionProfileSelectKeys = [
    'uuid',
    'state',
    'affiliation',
    'phone',
    'name',
    'birthDay',
    'gender',
    'nationality',
    'address',
    'addressDetail',
    'representativeIndustry',
    'career',
    'locale',
    'emergencyContactName',
    'emergencyContactGender',
    'emergencyContactRelation',
    'emergencyContactPhone',
    'emergencyContactLocale',
    'bloodType',
    'dailySmoking',
    'weeklyDrinking',
    'oneTimeAlcoholDrink',
    'careerDisclosureStatus',
    'highestBloodPressure',
    'lowestBloodPressure',
    'underlyingDiseases',
    'profileImg',
    'profileImg_thumbnail',
    'signature',
    'signature_thumbnail',
    'contractorUUID',
    'partnerCompanyUUID',
    'createdAt',
    'updatedAt',
    'deletedAt',
  ];
  private readonly userSelectKeys = [
    'id',
    'uuid',
    'phone',
    'locale',
    'state',
    'deviceToken',
  ];
  private readonly teamSelectKeys = [
    'id',
    'uuid',
    'address',
    'addressDetail',
    'longitude',
    'latitude',
    'email',
    'tel',
    'phone',
    'businessRegisterNumber',
    'dunsNumber',
    'timeZoneLocale',
    'logoImg',
    'businessRegisterNumberImg',
    'version',
    'createdAt',
    'updatedAt',
    'deletedAt',
  ];
  private readonly jobTitleSelectKeys = [
    'id',
    'uuid',
    'position',
    'occupation',
    'category',
    'default',
    'version',
    'createdAt',
    'updatedAt',
    'deletedAt',
  ];

  constructor(
    @Inject(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY)
    private tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
    @Inject(TONG_PLACE_PERMISSIONS_REPOSITORY)
    private tongPlacePermissionsRepository: Repository<TongPlacePermission>,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
    @Inject(FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY)
    private readonly fileShareTongPlacePermissionProfilesRepository: Repository<FileShareTongPlacePermissionProfile>,
  ) {}
  find(
    findManyOptions: FindManyOptions<TongPlacePermissionProfile>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(
        TongPlacePermissionProfile,
        findManyOptions,
      );
    return this.tongPlacePermissionProfilesRepository.find(findManyOptions);
  }
  findAndCount(
    findManyOptions: FindManyOptions<TongPlacePermissionProfile>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        TongPlacePermissionProfile,
        findManyOptions,
      );
    return this.tongPlacePermissionProfilesRepository.findAndCount(
      findManyOptions,
    );
  }
  findOne(
    findOneOptions: FindOneOptions<TongPlacePermissionProfile>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(
        TongPlacePermissionProfile,
        findOneOptions,
      );
    return this.tongPlacePermissionProfilesRepository.findOne(findOneOptions);
  }
  createQueryBuilder(alias?: string, queryRunner?: QueryRunner) {
    if (queryRunner)
      return this.tongPlacePermissionProfilesRepository.createQueryBuilder(
        alias,
        queryRunner,
      );
    return this.tongPlacePermissionProfilesRepository.createQueryBuilder(alias);
  }
  save(
    params:
      | DeepPartial<TongPlacePermissionProfile>
      | DeepPartial<TongPlacePermissionProfile>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.save(TongPlacePermissionProfile, params);
      return queryRunner.manager.save(TongPlacePermissionProfile, params);
    }
    if (Array.isArray(params))
      return this.tongPlacePermissionProfilesRepository.save(params);
    return this.tongPlacePermissionProfilesRepository.save(params);
  }
  update(
    criteria: criteriaType,
    partialEntity: QueryDeepPartialEntity<TongPlacePermissionProfile>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      return queryRunner.manager.update(
        TongPlacePermissionProfile,
        criteria,
        partialEntity,
      );
    }
    return this.tongPlacePermissionProfilesRepository.update(
      criteria,
      partialEntity,
    );
  }
  softRemove(
    params: TongPlacePermissionProfile | TongPlacePermissionProfile[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.softRemove(params);
      return queryRunner.manager.softRemove(params);
    }
    if (Array.isArray(params))
      return this.tongPlacePermissionProfilesRepository.softRemove(params);
    return this.tongPlacePermissionProfilesRepository.softRemove(params);
  }
  remove(
    tongPlacePermissionProfile: TongPlacePermissionProfile,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.remove(
        TongPlacePermissionProfile,
        tongPlacePermissionProfile,
      );
    return this.tongPlacePermissionProfilesRepository.remove(
      tongPlacePermissionProfile,
    );
  }
  delete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.delete(TongPlacePermissionProfile, criteria);
    return this.tongPlacePermissionProfilesRepository.delete(criteria);
  }
  softDelete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.softDelete(
        TongPlacePermissionProfile,
        criteria,
      );
    return this.tongPlacePermissionProfilesRepository.softDelete(criteria);
  }
  async findUserTongPlaceAndPermission(
    params: CreateTongPlacePermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    user: User;
    tongPlace: TongPlace;
    tongPlacePermission: TongPlacePermission;
  }> {
    let user: User;
    let tongPlace: TongPlace;
    let tongPlacePermission: TongPlacePermission;
    if (queryRunner) {
      [user, tongPlace, tongPlacePermission] = await Promise.all([
        queryRunner.manager.findOne<User>(User, {
          where: {
            uuid: params.userUUID,
          },
          relations: {
            profile: {
              fileList: true,
            },
          },
        }),
        queryRunner.manager.findOne<TongPlace>(TongPlace, {
          where: {
            uuid: params.tongPlaceUUID,
          },
        }),
        queryRunner.manager.findOne<TongPlacePermission>(TongPlacePermission, {
          where: {
            user: Equal(params.userUUID),
            tongPlace: Equal(params.tongPlaceUUID),
          },
          relations: {
            jobTitle: true,
            team: true,
          },
        }),
      ]);
    } else {
      [user, tongPlace, tongPlacePermission] = await Promise.all([
        this.usersRepository.findOne({
          where: {
            uuid: params.userUUID,
          },
          relations: {
            profile: {
              fileList: true,
            },
          },
        }),
        this.tongPlacesRepository.findOne({
          where: {
            uuid: params.tongPlaceUUID,
          },
        }),
        this.tongPlacePermissionsRepository.findOne({
          where: {
            user: Equal(params.userUUID),
            tongPlace: Equal(params.tongPlaceUUID),
          },
          relations: {
            jobTitle: true,
            team: true,
          },
        }),
      ]);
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
    if (!tongPlacePermission) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place permission.`,
      });
    }
    return { user, tongPlace, tongPlacePermission };
  }

  async createTongPlacePermissionProfile(
    params: CreateTongPlacePermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlacePermissionProfile> {
    const { user, tongPlace, tongPlacePermission } =
      await this.findUserTongPlaceAndPermission(params, queryRunner);
    if (queryRunner) {
      const tongPlacePermissionProfile = queryRunner.manager.create(
        TongPlacePermissionProfile,
      );
      Object.entries(tongPlacePermission).forEach(([key, value]) => {
        if (key === 'role' || key === 'uuid' || key.includes('edAt')) return;
        tongPlacePermissionProfile[key] = value;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (
          key === 'id' ||
          key === 'uuid' ||
          key.includes('edAt') ||
          key === 'fileList'
        )
          return;
        tongPlacePermissionProfile[key] = value;
      });
      if (params.contractorUUID) {
        tongPlacePermissionProfile.contractorUUID = params.contractorUUID;
      }
      if (params.partnerCompanyUUID) {
        tongPlacePermissionProfile.partnerCompanyUUID =
          params.partnerCompanyUUID;
      }
      if (params.jobTitleUUID) {
        tongPlacePermissionProfile.jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
      }
      if (params.teamUUID) {
        tongPlacePermissionProfile.team = await findTeam(
          params.teamUUID,
          this.teamsRepository,
          queryRunner,
        );
      }
      if (params.state) tongPlacePermissionProfile.state = params.state;
      tongPlacePermissionProfile.affiliation = params.affiliation
        ? params.affiliation
        : tongPlace.name;
      tongPlacePermissionProfile.userUUID = params.userUUID;
      tongPlacePermissionProfile.tongPlaceUUID = params.tongPlaceUUID;
      await queryRunner.manager.save(
        TongPlacePermissionProfile,
        tongPlacePermissionProfile,
      );

      // other file 공유
      const userFileList = user.profile.fileList.filter(
        (item) => item.type === FILE_ENUM.OTHER_FILE,
      );
      if (userFileList.length !== 0) {
        await Promise.all(
          Array.from({ length: userFileList.length }, (k, v) => {
            const params = new CreateFileShareDto({
              ...userFileList[v],
              type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
              fileUUID: userFileList[v].uuid,
              tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
              userUUID: user.uuid,
            });
            const share = queryRunner.manager.create(
              FileShareTongPlacePermissionProfile,
            );
            Object.entries(params).forEach(([key, value]) => {
              if (value !== null || value !== undefined) {
                if (
                  key.includes('contractor') ||
                  key.includes('partnerCompany')
                )
                  return;
                share[key] = value;
              }
            });
            return queryRunner.manager.save(
              FileShareTongPlacePermissionProfile,
              share,
            );
          }),
        );
      }
      // 기초안전보건교육증 공유
      const basicCertificate = user.profile.fileList.filter(
        (item) =>
          item.type === FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
      );
      if (basicCertificate.length !== 0) {
        await Promise.all(
          Array.from({ length: basicCertificate.length }, (k, v) => {
            const params = new CreateFileShareDto({
              ...basicCertificate[v],
              fileUUID: basicCertificate[v].uuid,
              tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
              userUUID: user.uuid,
            });
            const share = queryRunner.manager.create(
              FileShareTongPlacePermissionProfile,
            );
            Object.entries(params).forEach(([key, value]) => {
              if (value !== null || value !== undefined) {
                if (
                  key.includes('contractor') ||
                  key.includes('partnerCompany')
                )
                  return;
                share[key] = value;
              }
            });
            return queryRunner.manager.save(
              FileShareTongPlacePermissionProfile,
              share,
            );
          }),
        );
      }
      return tongPlacePermissionProfile;
    } else {
      const tongPlacePermissionProfile =
        this.tongPlacePermissionProfilesRepository.create();
      Object.entries(tongPlacePermission).forEach(([key, value]) => {
        if (key === 'role' || key === 'uuid' || key.includes('edAt')) return;
        tongPlacePermissionProfile[key] = value;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (
          key === 'id' ||
          key === 'uuid' ||
          key.includes('edAt') ||
          key === 'fileList'
        )
          return;
        tongPlacePermissionProfile[key] = value;
      });
      if (params.contractorUUID) {
        tongPlacePermissionProfile.contractorUUID = params.contractorUUID;
      }
      if (params.partnerCompanyUUID) {
        tongPlacePermissionProfile.partnerCompanyUUID =
          params.partnerCompanyUUID;
      }
      if (params.jobTitleUUID) {
        tongPlacePermissionProfile.jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
      }
      if (params.teamUUID) {
        tongPlacePermissionProfile.team = await findTeam(
          params.teamUUID,
          this.teamsRepository,
          queryRunner,
        );
      }
      if (params.state) tongPlacePermissionProfile.state = params.state;
      tongPlacePermissionProfile.affiliation = params.affiliation
        ? params.affiliation
        : tongPlace.name;
      tongPlacePermissionProfile.userUUID = params.userUUID;
      tongPlacePermissionProfile.tongPlaceUUID = params.tongPlaceUUID;
      await tongPlacePermissionProfile.save();

      // other file 공유
      const userFileList = user.profile.fileList.filter(
        (item) => item.type === FILE_ENUM.OTHER_FILE,
      );
      if (userFileList.length !== 0) {
        await Promise.all(
          Array.from({ length: userFileList.length }, (k, v) => {
            const params = new CreateFileShareDto({
              ...userFileList[v],
              type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
              fileUUID: userFileList[v].uuid,
              tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
              userUUID: user.uuid,
            });
            const share =
              this.fileShareTongPlacePermissionProfilesRepository.create();
            Object.entries(params).forEach(([key, value]) => {
              if (value !== null || value !== undefined) {
                if (
                  key.includes('contractor') ||
                  key.includes('partnerCompany')
                )
                  return;
                share[key] = value;
              }
            });
            return this.fileShareTongPlacePermissionProfilesRepository.save(
              share,
            );
          }),
        );
      }
      // 기초안전보건교육증 공유
      const basicCertificate = user.profile.fileList.filter(
        (item) =>
          item.type === FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
      );
      if (basicCertificate.length !== 0) {
        await Promise.all(
          Array.from({ length: basicCertificate.length }, (k, v) => {
            const params = new CreateFileShareDto({
              ...basicCertificate[v],
              fileUUID: basicCertificate[v].uuid,
              tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
              userUUID: user.uuid,
            });
            const share =
              this.fileShareTongPlacePermissionProfilesRepository.create();
            Object.entries(params).forEach(([key, value]) => {
              if (value !== null || value !== undefined) {
                if (
                  key.includes('contractor') ||
                  key.includes('partnerCompany')
                )
                  return;
                share[key] = value;
              }
            });
            return this.fileShareTongPlacePermissionProfilesRepository.save(
              share,
            );
          }),
        );
      }
      return tongPlacePermissionProfile;
    }
  }

  async findOneTongPlacePermissionProfile(
    params: FindTongPlacePermissionProfileDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<TongPlacePermissionProfile> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'tongPlacePermissionProfileUUID') {
          where['uuid'] = value;
        } else {
          where[key] = value;
        }
      }
    });
    const findOneOptions: FindOneOptions<TongPlacePermissionProfile> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: TongPlacePermissionProfileWithOutFileRelationSelect,
      where,
      relations: {
        tongPlace: true,
        user: true,
        team: true,
        jobTitle: true,
      },
    };
    return await this.findOne(findOneOptions, queryRunner);
  }

  async findOneTongPlacePermissionProfileWithFiles(
    params: FindTongPlacePermissionProfileDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<TongPlacePermissionProfile> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'tongPlacePermissionProfileUUID') {
          where['uuid'] = value;
        } else {
          where[key] = value;
        }
      }
    });
    const findOneOptions: FindOneOptions<TongPlacePermissionProfile> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: TongPlacePermissionProfileWithAllRelationSelect,
      where,
      relations: {
        tongPlace: true,
        user: true,
        team: true,
        jobTitle: true,
        fileShareTongPlacePermissionProfileList: true,
      },
    };

    return await this.findOne(findOneOptions, queryRunner);
  }

  async findAllUserTongPlacePermissionProfiles(
    params: FindTongPlacePermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlacePermissionProfile[]> {
    const findManyOptions: FindManyOptions<TongPlacePermissionProfile> = {
      where: {
        userUUID: Equal(params.userUUID),
      },
    };
    return await this.find(findManyOptions, queryRunner);
  }
  async findAllUserTongPlacePermissionProfilesWithTongPlace(
    params: FindTongPlacePermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlacePermissionProfile[]> {
    const findManyOptions: FindManyOptions<TongPlacePermissionProfile> = {
      where: {
        userUUID: Equal(params.userUUID),
        state: PERMISSION_STATE.ALLOWED,
      },
      relations: {
        tongPlace: true,
      },
    };
    return await this.find(findManyOptions, queryRunner);
  }

  async upsertTongPlacePermission(
    tongPlacePermissionProfile: TongPlacePermissionProfile,
    tongPlacePermission: TongPlacePermission,
    params: UpsertTongPlacePermissionDto,
    queryRunner?: QueryRunner,
  ) {
    if (tongPlacePermissionProfile) {
      if (params.teamUUID)
        tongPlacePermissionProfile.team = tongPlacePermission.team;
      if (params.jobTitleUUID)
        tongPlacePermissionProfile.jobTitle = tongPlacePermission.jobTitle;
      if (params.phone) {
        tongPlacePermissionProfile.phone = params.phone.phone;
      }
      if (params.state)
        tongPlacePermissionProfile.state = tongPlacePermission.state;
      if (params.userName) tongPlacePermissionProfile.name = params.userName;
      if (params.contractorUUID)
        tongPlacePermissionProfile.contractorUUID = params.contractorUUID;
      if (params.partnerCompanyUUID)
        tongPlacePermissionProfile.partnerCompanyUUID =
          params.partnerCompanyUUID;
      if (queryRunner) {
        await queryRunner.manager.update(
          TongPlacePermissionProfile,
          { uuid: tongPlacePermissionProfile.uuid },
          tongPlacePermissionProfile,
        );
        return tongPlacePermissionProfile;
      }
      await this.tongPlacePermissionProfilesRepository.update(
        { uuid: tongPlacePermissionProfile.uuid },
        tongPlacePermissionProfile,
      );
      return tongPlacePermissionProfile;
    }
    const createTongPlacePermissionProfileDto =
      new CreateTongPlacePermissionProfileDto(params);
    return await this.createTongPlacePermissionProfile(
      createTongPlacePermissionProfileDto,
      queryRunner,
    );
  }

  async updateTongPlacePermissionProfile(
    tongPlacePermissionProfile: TongPlacePermissionProfile,
    params: UpdatePermissionProfileDto,
    contractorUUID?: string,
    partnerCompanyUUID?: string,
    queryRunner?: QueryRunner,
  ) {
    if (tongPlacePermissionProfile) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          if (key === 'phone') {
            tongPlacePermissionProfile['phone'] = value.phone;
            tongPlacePermissionProfile['locale'] = value.locale;
          } else {
            tongPlacePermissionProfile[key] = value;
          }
        }
      });
      if (params.jobTitleUUID) {
        const jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
        tongPlacePermissionProfile.jobTitle = jobTitle;
      }
      if (params.teamUUID) {
        const team = await findTeam(
          params.teamUUID,
          this.teamsRepository,
          queryRunner,
        );
        tongPlacePermissionProfile.team = team;
      }
      if (contractorUUID || contractorUUID === null)
        tongPlacePermissionProfile.contractorUUID = contractorUUID;
      if (partnerCompanyUUID || partnerCompanyUUID === null)
        tongPlacePermissionProfile.partnerCompanyUUID = partnerCompanyUUID;
      if (queryRunner) {
        await queryRunner.manager.update(
          TongPlacePermissionProfile,
          { uuid: tongPlacePermissionProfile.uuid },
          tongPlacePermissionProfile,
        );
        return tongPlacePermissionProfile;
      } else {
        await this.tongPlacePermissionProfilesRepository.update(
          { uuid: tongPlacePermissionProfile.uuid },
          tongPlacePermissionProfile,
        );
        return tongPlacePermissionProfile;
      }
    } else {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place permission profile.`,
      });
    }
  }
  async updateTongPlacePermissionProfileNotThrowError(
    tongPlacePermissionProfile: TongPlacePermissionProfile,
    params: UpdatePermissionProfileDto,
    contractorUUID?: string,
    partnerCompanyUUID?: string,
    queryRunner?: QueryRunner,
  ) {
    if (!tongPlacePermissionProfile) return;

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        if (key.includes('UUID')) return;
        if (key === 'phone') {
          tongPlacePermissionProfile['phone'] = value.phone;
          tongPlacePermissionProfile['locale'] = value.locale;
        } else {
          tongPlacePermissionProfile[key] = value;
        }
      }
    });
    if (params.jobTitleUUID) {
      const jobTitle = await findJobTitle(
        params.jobTitleUUID,
        this.jobTitlesRepository,
        queryRunner,
      );
      tongPlacePermissionProfile.jobTitle = jobTitle;
    }
    if (params.teamUUID) {
      const team = await findTeam(
        params.teamUUID,
        this.teamsRepository,
        queryRunner,
      );
      tongPlacePermissionProfile.team = team;
    }
    if (contractorUUID || contractorUUID === null)
      tongPlacePermissionProfile.contractorUUID = contractorUUID;
    if (partnerCompanyUUID || partnerCompanyUUID === null)
      tongPlacePermissionProfile.partnerCompanyUUID = partnerCompanyUUID;
    if (queryRunner) {
      await queryRunner.manager.update(
        TongPlacePermissionProfile,
        { uuid: tongPlacePermissionProfile.uuid },
        tongPlacePermissionProfile,
      );
      return tongPlacePermissionProfile;
    }
    await this.tongPlacePermissionProfilesRepository.update(
      { uuid: tongPlacePermissionProfile.uuid },
      tongPlacePermissionProfile,
    );
    return tongPlacePermissionProfile;
  }

  async recoverTongPlacePermissionProfile(
    tongPlacePermissionProfile: TongPlacePermissionProfile,
    queryRunner?: QueryRunner,
  ) {
    let recoverTongPlacePermissionProfile: TongPlacePermissionProfile;
    if (queryRunner) {
      recoverTongPlacePermissionProfile = await queryRunner.manager.recover(
        TongPlacePermissionProfile,
        tongPlacePermissionProfile,
      );
    } else {
      recoverTongPlacePermissionProfile =
        await this.tongPlacePermissionProfilesRepository.recover(
          tongPlacePermissionProfile,
        );
    }
    return recoverTongPlacePermissionProfile;
  }

  async findContractorParticipantParticipatedTongPlacePermissionProfiles(
    params: FindContractorUsersParticipatedTongPlacePermission,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<TongPlacePermissionProfile> = {
      select: TongPlacePermissionProfileParticipantsSelect,
      where: {
        userUUID: Equal(params.userUUID),
        contractorUUID: Equal(params.contractorUUID),
        state: PERMISSION_STATE.ALLOWED,
      },
      relations: {
        tongPlace: true,
      },
    };
    const itemCount = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    findManyOptions.skip = GetPageNo(params.page) * itemCount;
    findManyOptions.take = itemCount;
    const [tongPlacePermissionProfiles, totalCount] = await this.findAndCount(
      findManyOptions,
      queryRunner,
    );
    return params.withCount
      ? { tongPlacePermissionProfiles, totalCount }
      : { tongPlacePermissionProfiles };
  }

  async findTongPlacePermissionProfilesWhenNeedRoleCheckFromRoleCheckGuard(
    params: FindTongPlacePermissionProfilesWhenNeedRoleCheckFromRoleCheckGuardDto,
    queryRunner?: QueryRunner,
  ): Promise<TRoleGuardResourceTypeTongPlaceAndResourceKeyContractorCheckDBItem> {
    const tongPlaceFindOneOptions: FindOneOptions<TongPlace> = {
      where: {
        uuid: Equal(params.tongPlaceUUID),
        contractor: In(params.contractorUUIDList),
      },
    };
    const findManyOptions: FindManyOptions<TongPlacePermissionProfile> = {
      select: TongPlacePermissionProfileDefaultSelect,
      where: {
        tongPlaceUUID: Equal(params.tongPlaceUUID),
        userUUID: Equal(params.userUUID),
      },
    };
    const itemCount = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    findManyOptions.skip = GetPageNo(params.page) * itemCount;
    findManyOptions.take = itemCount;
    if (queryRunner) {
      const tongPlace = await queryRunner.manager.findOne(
        TongPlace,
        tongPlaceFindOneOptions,
      );
      if (tongPlace) {
        const [tongPlacePermissionProfiles, totalCount] =
          await queryRunner.manager.findAndCount<TongPlacePermissionProfile>(
            TongPlacePermissionProfile,
            findManyOptions,
          );
        return params.withCount
          ? {
              tongPlacePermissionProfiles,
              totalCount,
              preparedTask: params.preparedTask,
            }
          : { tongPlacePermissionProfiles, preparedTask: params.preparedTask };
      }
      findManyOptions.where['contractorUUID'] = In(params.contractorUUIDList);
      const [tongPlacePermissionProfiles, totalCount] =
        await queryRunner.manager.findAndCount<TongPlacePermissionProfile>(
          TongPlacePermissionProfile,
          findManyOptions,
        );
      return params.withCount
        ? {
            tongPlacePermissionProfiles,
            totalCount,
            preparedTask: params.preparedTask,
          }
        : { tongPlacePermissionProfiles, preparedTask: params.preparedTask };
    } else {
      const tongPlace = await this.tongPlacesRepository.findOne(
        tongPlaceFindOneOptions,
      );
      if (tongPlace) {
        const [tongPlacePermissionProfiles, totalCount] =
          await this.tongPlacePermissionProfilesRepository.findAndCount(
            findManyOptions,
          );
        return params.withCount
          ? {
              tongPlacePermissionProfiles,
              totalCount,
              preparedTask: params.preparedTask,
            }
          : { tongPlacePermissionProfiles, preparedTask: params.preparedTask };
      }
      findManyOptions.where['contractorUUID'] = In(params.contractorUUIDList);
      const [tongPlacePermissionProfiles, totalCount] =
        await this.tongPlacePermissionProfilesRepository.findAndCount(
          findManyOptions,
        );
      return params.withCount
        ? {
            tongPlacePermissionProfiles,
            totalCount,
            preparedTask: params.preparedTask,
          }
        : { tongPlacePermissionProfiles, preparedTask: params.preparedTask };
    }
  }

  async findPartnerCompanyParticipantParticipatedTongPlacePermissionProfiles(
    params: FindPartnerCompanyUsersParticipatedTongPlacePermission,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<TongPlacePermissionProfile> = {
      select: TongPlacePermissionProfileParticipantsSelect,
      where: {
        userUUID: Equal(params.userUUID),
        partnerCompanyUUID: Equal(params.partnerCompanyUUID),
        state: PERMISSION_STATE.ALLOWED,
      },
      relations: {
        tongPlace: true,
      },
    };
    const itemCount = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    findManyOptions.skip = GetPageNo(params.page) * itemCount;
    findManyOptions.take = itemCount;
    const [tongPlacePermissionProfiles, totalCount] = await this.findAndCount(
      findManyOptions,
      queryRunner,
    );
    return params.withCount
      ? { tongPlacePermissionProfiles, totalCount }
      : { tongPlacePermissionProfiles };
  }

  async searchContractorPermissionList(
    params: SearchContractorPermissionListDto,
    queryRunner?: QueryRunner,
  ) {
    const alias = TongPlacePermissionProfile.name;
    const userAlias = User.name;
    const teamAlias = Team.name;
    const jobTitleAlias = JobTitle.name;

    const preparedAddSelectTasks = this.getPreparedAddSelectTasks();
    const itemCount = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    const skip = GetPageNo(params.page) * itemCount;
    const take = itemCount;
    const distinctSelectQuery = this.getDistinctUserSelectQuery(alias);
    const queryBuilder = this.createQueryBuilder(undefined, queryRunner);
    return await this.getTongPlacePermissionProfileFromSearchRawQuery(
      queryBuilder,
      preparedAddSelectTasks,
      distinctSelectQuery,
      alias,
      params,
      skip,
      take,
      userAlias,
      teamAlias,
      jobTitleAlias,
    );
  }

  async searchPartnerCompanyPermissionList(
    params: SearchPartnerCompanyPermissionListDto,
    queryRunner?: QueryRunner,
  ) {
    const alias = TongPlacePermissionProfile.name;
    const userAlias = User.name;
    const teamAlias = Team.name;
    const jobTitleAlias = JobTitle.name;
    const preparedAddSelectTasks = this.getPreparedAddSelectTasks();
    const itemCount = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    const skip = GetPageNo(params.page) * itemCount;
    const take = itemCount;
    const distinctSelectQuery = this.getDistinctUserSelectQuery(alias);
    const queryBuilder = this.createQueryBuilder(undefined, queryRunner);
    return await this.getTongPlacePermissionProfileFromSearchRawQuery(
      queryBuilder,
      preparedAddSelectTasks,
      distinctSelectQuery,
      alias,
      params,
      skip,
      take,
      userAlias,
      teamAlias,
      jobTitleAlias,
    );
  }

  async searchTongPlacePermissionList(
    params: SearchTongPlacePermissionListDto,
    queryRunner?: QueryRunner,
  ) {
    const alias = TongPlacePermissionProfile.name;
    const userAlias = User.name;
    const teamAlias = Team.name;
    const jobTitleAlias = JobTitle.name;
    const preparedAddSelectTasks = this.getPreparedAddSelectTasks();
    const itemCount = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    const skip = GetPageNo(params.page) * itemCount;
    const take = itemCount;
    const distinctSelectQuery = this.getDistinctUserSelectQuery(alias);
    const queryBuilder = this.createQueryBuilder(undefined, queryRunner);
    return await this.getTongPlacePermissionProfileFromSearchRawQuery(
      queryBuilder,
      preparedAddSelectTasks,
      distinctSelectQuery,
      alias,
      params,
      skip,
      take,
      userAlias,
      teamAlias,
      jobTitleAlias,
    );
  }

  async findTongPlacePermissionProfileRelatedContractor(
    params: FindTongPlacePermissionProfilesRelatedContractorDto,
  ) {
    const tongPlaceFindManyOptions: FindManyOptions<TongPlace> = {
      select: {
        uuid: true,
        contractor: true,
      },
      where: {
        contractor: In(params.contractorUUIDList),
      },
    };
    const contractorRelatedTongPlaces = await this.tongPlacesRepository.find(
      tongPlaceFindManyOptions,
    );
    const findManyOptions: FindManyOptions<TongPlacePermissionProfile> = {
      select: TongPlacePermissionProfileCheckPermissionSelect,
      where: {
        tongPlaceUUID: In(
          contractorRelatedTongPlaces.map((tongPlace) => tongPlace.uuid),
        ),
        userUUID: params.userUUID,
      },
    };
    const tongPlacePermissionProfiles =
      await this.tongPlacePermissionProfilesRepository.find(findManyOptions);
    return tongPlacePermissionProfiles;
  }

  async searchTongPlacePermissionProfileWithResourceUUID(
    query: GetTongPlacePermissionProfileQueryDto,
    queryRunner?: QueryRunner,
  ) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder =
      new SearchTongPlacePermissionByKeywordConditionBuilder();
    whereBuilder.setTongPlaceCondition(query.tongPlaceUUID);
    if (query.contractorUUID) {
      whereBuilder.setContractorCondition(query.contractorUUID);
    }
    if (query.partnerCompanyUUID) {
      whereBuilder.setPartnerCompanyCondition(query.partnerCompanyUUID);
    }
    if (query.state) {
      whereBuilder.setPermissionStateCondition(query.state);
    }
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    const where = whereBuilder.build();
    const findManyOption: FindManyOptions<TongPlacePermissionProfile> = {
      select: TongPlacePermissionProfileWithRelationSelect,
      where,
      skip: GetPageNo(query.page) * pageItemCount,
      take: pageItemCount,
      order: {
        name: 'ASC',
      },
      relations: {
        team: true,
        jobTitle: true,
      },
    };

    const [tongPlacePermissionProfile, count] = await this.findAndCount(
      findManyOption,
      queryRunner,
    );
    return { tongPlacePermissionProfile, count };
  }

  async searchWorkerTongPlacePermissionProfile(
    query: GetWorkerTongPlacePermissionProfileQueryDto,
    withDeleted?: boolean,
    select?: FindOptionsSelect<TongPlacePermissionProfile>,
    queryRunner?: QueryRunner,
  ) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder =
      new SearchWorkerTongPlacePermissionByKeywordConditionBuilder();
    whereBuilder.setTongPlaceCondition(query.tongPlaceUUID);
    if (query.contractorUUID) {
      whereBuilder.setContractorCondition(query.contractorUUID);
    }
    if (query.partnerCompanyUUID) {
      whereBuilder.setPartnerCompanyCondition(query.partnerCompanyUUID);
    }
    if (query.jobTitleUUID) {
      whereBuilder.setJobTitleCondition(query.jobTitleUUID);
    }
    if (query.userState) {
      whereBuilder.setUserStateCondition(query.userState);
    }
    if (query.underlyingDiseases) {
      whereBuilder.setUnderlyingDiseasesCondition(query.underlyingDiseases);
    }
    if (query.elderly) {
      whereBuilder.setElderlyCondition(query.elderly);
    }
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    const where = whereBuilder.build();
    const findManyOption: FindManyOptions<TongPlacePermissionProfile> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: select
        ? select
        : TongPlacePermissionProfileWithUserTeamJobTitleSelect,
      where,
      skip: GetPageNo(query.page) * pageItemCount,
      take: pageItemCount,
      order: { name: 'ASC' },
      relations: {
        team: true,
        jobTitle: true,
        user: true,
        fileShareTongPlacePermissionProfileList: true,
      },
    };
    const [tongPlacePermissionProfile, count] = await this.findAndCount(
      findManyOption,
      queryRunner,
    );
    return { tongPlacePermissionProfile, count };
  }

  async findMyTongPlacePermissionProfileWithTongPlaceUUID(
    params: FindMyTongPlacePermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOption: FindOneOptions<TongPlacePermissionProfile> = {
      select: TongPlacePermissionProfileWithRelationSelect,
      where: {
        userUUID: params.myUUID,
        tongPlaceUUID: params.tongPlaceUUID,
      },
      relations: {
        tongPlace: true,
        user: true,
        jobTitle: true,
        team: true,
      },
    };
    return await this.findOne(findOneOption, queryRunner);
  }

  async findTongPlacePermissionProfileWithPermissionProfileUUIDList(
    permissionProfileUUIDList: string[],
    queryRunner?: QueryRunner,
  ) {
    const findManyOption: FindManyOptions<TongPlacePermissionProfile> = {
      select: TongPlacePermissionProfileWithRelationSelect,
      where: {
        uuid: In(permissionProfileUUIDList),
      },
      relations: {
        tongPlace: true,
        user: true,
        jobTitle: true,
        team: true,
      },
    };
    return await this.find(findManyOption, queryRunner);
  }

  async removeTongPlacePermissionByAttendanceInfo(
    tongPlaceAttendanceInfo: TongPlaceAttendanceInfo,
    queryRunner?: QueryRunner,
  ) {
    const findOneOption: FindOneOptions<TongPlacePermissionProfile> = {
      where: {
        tongPlace: Equal(tongPlaceAttendanceInfo.tongPlaceUUID),
        user: Equal(tongPlaceAttendanceInfo.userUUID),
      },
    };

    const permissionProfile = await this.findOne(findOneOption, queryRunner);

    return await this.remove(permissionProfile, queryRunner);
  }

  private async getTongPlacePermissionProfileFromSearchRawQuery(
    queryBuilder: SelectQueryBuilder<TongPlacePermissionProfile>,
    preparedAddSelectTasks: any[],
    distinctSelectQuery: string,
    alias: string,
    params: PageNation,
    skip: number,
    take: number,
    userAlias: string,
    teamAlias: string,
    jobTitleAlias: string,
  ) {
    const selectQueryBuilder = queryBuilder.select(``);
    const resourceFilterWhere = {};
    if (
      !(
        params instanceof SearchContractorPermissionListDto ||
        params instanceof SearchPartnerCompanyPermissionListDto ||
        params instanceof SearchTongPlacePermissionListDto
      )
    )
      throw new BadRequestException({
        message:
          'getTongPlacePermissionProfileFromSearchRawQuery params invalid',
      });
    if (params instanceof SearchContractorPermissionListDto)
      resourceFilterWhere['contractorUUID'] = params.contractorUUID;
    else if (params instanceof SearchPartnerCompanyPermissionListDto)
      resourceFilterWhere['partnerCompanyUUID'] = params.partnerCompanyUUID;
    else resourceFilterWhere['tongPlaceUUID'] = params.tongPlaceUUID;
    addSelectWithPreparedAddSelectTasks<TongPlacePermissionProfile>(
      selectQueryBuilder,
      preparedAddSelectTasks,
    )
      .from((qb) => {
        return qb
          .select(distinctSelectQuery)
          .from(TongPlacePermissionProfile, alias)
          .withDeleted()
          .where(resourceFilterWhere)
          .groupBy(`${alias}.user`);
      }, alias)
      .orWhere([
        { phone: Like(`%${params.keyword}%`) },
        { name: Like(`%${params.keyword}%`) },
        { affiliation: Like(`%${params.keyword}%`) },
      ])
      .withDeleted()
      .offset(skip)
      .limit(take)
      .innerJoin(`${alias}.user`, userAlias)
      .leftJoin(`${alias}.team`, teamAlias)
      .leftJoin(`${alias}.jobTitle`, jobTitleAlias);
    queryBuilder.expressionMap.aliases.splice(0, 1);
    queryBuilder.expressionMap.mainAlias.metadata =
      queryBuilder.connection.getMetadata(TongPlacePermissionProfile);
    if (params.withCount) {
      const [tongPlacePermissionProfiles, totalCount] =
        await queryBuilder.getManyAndCount();
      return { tongPlacePermissionProfiles, totalCount };
    }
    const tongPlacePermissionProfiles = await queryBuilder.getMany();
    return { tongPlacePermissionProfiles };
  }

  /**
   * @TODO MySQL 5.7 이상부터 Aggregation Function 들에 대해서 Non Aggregate 컬럼에 대한 검색이 비활성화됨.
   * 비활성화 option 은 sql_mode=only_full_group_by 이고 프로덕션 DB 에는 기본 설정은 안되어있음.
   * 일단은 이전에 작성하던 대로 작성하되 추후 바뀐 규칙에 맞게 작성해서 혹시나 생길지 모를 프로덕션 버전
   * 호환성 문제 해결해 놓도록 한다.
   * @param alias
   * @private
   */
  private getDistinctUserSelectQuery(alias: string) {
    // return [`DISTINCT ${alias}.user, ${alias}.team, ${alias}.jobTitle`]
    //   .concat(
    //     ...this.tongPlacePermissionProfileSelectKeys.map((key) => {
    //       const defaultKey = `${alias}.${key}`;
    //       // if (key === 'uuid')
    //       //   console.log(
    //       //     `${key === 'uuid' ? 'min(' : ''}${defaultKey}${
    //       //       key === 'uuid' ? `) as ${defaultKey}` : ''
    //       //     }`,
    //       //   );
    //       // return `${key === 'uuid' ? 'min(' : ''}${defaultKey}${
    //       //   key === 'uuid' ? `) as ${key}` : ''
    //       // }`;
    //       return defaultKey;
    //     }),
    //   )
    //   .join(',');
    return [
      ` ${alias}.user, ${alias}.team, ${alias}.jobTitle, ${alias}.tongPlace`,
    ]
      .concat(
        ...this.tongPlacePermissionProfileSelectKeys.map((key) => {
          const defaultKey = `${alias}.${key}`;
          // if (key === 'uuid')
          //   console.log(
          //     `${key === 'uuid' ? 'min(' : ''}${defaultKey}${
          //       key === 'uuid' ? `) as ${defaultKey}` : ''
          //     }`,
          //   );
          // return `${key === 'uuid' ? 'min(' : ''}${defaultKey}${
          //   key === 'uuid' ? `) as ${key}` : ''
          // }`;
          return defaultKey;
        }),
      )
      .join(',');
  }

  private getPreparedAddSelectTasks() {
    return generateAddSelectTasksForTypeORM([
      {
        constructor: TongPlacePermissionProfile,
        selectKeys: this.tongPlacePermissionProfileSelectKeys,
      },
      {
        constructor: User,
        selectKeys: this.userSelectKeys,
      },
      {
        constructor: Team,
        selectKeys: this.teamSelectKeys,
      },
      {
        constructor: JobTitle,
        selectKeys: this.jobTitleSelectKeys,
      },
    ]);
  }
}
