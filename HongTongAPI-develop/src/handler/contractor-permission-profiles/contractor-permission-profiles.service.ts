import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  FILE_SHARE_CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  JOB_TITLES_REPOSITORY,
  TEAMS_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import {
  Equal,
  FindManyOptions,
  FindOneOptions,
  In,
  QueryRunner,
  Repository,
} from 'typeorm';
import { ContractorPermissionProfile } from './entities/contractor-permission-profile.entity';
import { User } from '../users/entities/user.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { CreateContractorPermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import {
  FindContractorPermissionProfileDto,
  FindContractorPermissionProfileForSendEmergencySirenDto,
} from '../permissions/dto/find-permission-profile.dto';
import { UpsertContractorPermissionDto } from '../contractor-permissions/dto/upsert-contractor-permission.dto';
import { ContractorPermissionProfileWithRelationSelect } from './constants/contractor-permission-profile.relation-select';
import { UpdatePermissionProfileDto } from '../permissions/dto/update-permission-profile.dto';
import { findJobTitle } from '../../utils/findRelations/find-job-title';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Team } from '../teams/entities/team.entity';
import { findTeam } from '../../utils/findRelations/find-team';
import { CreateFileShareDto } from '../files/dto/create-file.dto';
import { FileShareContractorPermissionProfile } from '../file-share-contractor-permission-profiles/entities/file-share-contractor-permission-profile.entity';
import { FILE_ENUM } from '../files/enum/file.enum';
import { GetContractorPermissionProfileQueryDto } from '../permissions/dto/getPermissionProfileByKeywordQuery.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { SearchContractorPermissionProfileConditionBuilder } from './utils/searchContractorPermissionProfileConditionBuilder';
import { GetPageNo } from '../../utils/PageNationUtils';
import { FindMyContractorPermissionProfileDto } from '../permissions/dto/find-my-permission.dto';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorPermissionProfileSelectForSendEmergencySiren } from './constants/contractor-permission-profile.default-select';
import { GENDER_ENUM } from '../../settings/QuotaManager';
import { countAgeType } from './types/age-type';
import { DeepPartial } from 'typeorm/common/DeepPartial';
import { criteriaType } from '../../types/type-orm/criteria-type';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';

@Injectable()
export class ContractorPermissionProfilesService {
  constructor(
    @Inject(CONTRACTOR_PERMISSION_PROFILES_REPOSITORY)
    private contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(CONTRACTORS_REPOSITORY)
    private contractorsRepository: Repository<Contractor>,
    @Inject(CONTRACTOR_PERMISSIONS_REPOSITORY)
    private contractorPermissionsRepository: Repository<ContractorPermission>,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
    @Inject(FILE_SHARE_CONTRACTOR_PERMISSION_PROFILES_REPOSITORY)
    private readonly fileShareContractorPermissionProfilesRepository: Repository<FileShareContractorPermissionProfile>,
  ) {}
  create(
    params:
      | DeepPartial<ContractorPermissionProfile>
      | DeepPartial<ContractorPermissionProfile>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.create(ContractorPermissionProfile, params);
      return queryRunner.manager.create(ContractorPermissionProfile, params);
    }
    if (Array.isArray(params)) {
      return this.contractorPermissionProfilesRepository.create(params);
    }
    return this.contractorPermissionProfilesRepository.create(params);
  }
  find(
    findManyOptions: FindManyOptions<ContractorPermissionProfile>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(
        ContractorPermissionProfile,
        findManyOptions,
      );
    return this.contractorPermissionProfilesRepository.find(findManyOptions);
  }
  findOne(
    findOneOptions: FindOneOptions<ContractorPermissionProfile>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(
        ContractorPermissionProfile,
        findOneOptions,
      );
    return this.contractorPermissionProfilesRepository.findOne(findOneOptions);
  }
  findAndCount(
    findManyOptions: FindManyOptions<ContractorPermissionProfile>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        ContractorPermissionProfile,
        findManyOptions,
      );
    return this.contractorPermissionProfilesRepository.findAndCount(
      findManyOptions,
    );
  }
  save(
    params:
      | DeepPartial<ContractorPermissionProfile>
      | DeepPartial<ContractorPermissionProfile>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.save(ContractorPermissionProfile, params);
      return queryRunner.manager.save(ContractorPermissionProfile, params);
    }
    if (Array.isArray(params))
      return this.contractorPermissionProfilesRepository.save(params);
    return this.contractorPermissionProfilesRepository.save(params);
  }
  update(
    criteria: criteriaType,
    partialEntity: QueryDeepPartialEntity<ContractorPermissionProfile>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      return queryRunner.manager.update(
        ContractorPermissionProfile,
        criteria,
        partialEntity,
      );
    }
    return this.contractorPermissionProfilesRepository.update(
      criteria,
      partialEntity,
    );
  }
  softRemove(
    params: ContractorPermissionProfile | ContractorPermissionProfile[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.softRemove(params);
      return queryRunner.manager.softRemove(params);
    }
    if (Array.isArray(params))
      return this.contractorPermissionProfilesRepository.softRemove(params);
    return this.contractorPermissionProfilesRepository.softRemove(params);
  }
  remove(
    params: ContractorPermissionProfile | ContractorPermissionProfile[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.remove(params);
      return queryRunner.manager.remove(params);
    }
    if (Array.isArray(params))
      return this.contractorPermissionProfilesRepository.remove(params);
    return this.contractorPermissionProfilesRepository.remove(params);
  }
  delete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.delete(ContractorPermissionProfile, criteria);
    return this.contractorPermissionProfilesRepository.delete(criteria);
  }
  softDelete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.softDelete(
        ContractorPermissionProfile,
        criteria,
      );
    return this.contractorPermissionProfilesRepository.softDelete(criteria);
  }
  async findUserContractorAndPermission(
    params: CreateContractorPermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    user: User;
    contractor: Contractor;
    contractorPermission: ContractorPermission;
  }> {
    let user: User;
    let contractor: Contractor;
    let contractorPermission: ContractorPermission;
    if (queryRunner) {
      [user, contractor, contractorPermission] = await Promise.all([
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
        queryRunner.manager.findOne<Contractor>(Contractor, {
          where: {
            uuid: params.contractorUUID,
          },
        }),
        queryRunner.manager.findOne<ContractorPermission>(
          ContractorPermission,
          {
            where: {
              user: Equal(params.userUUID),
              contractor: Equal(params.contractorUUID),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          },
        ),
      ]);
    } else {
      [user, contractor, contractorPermission] = await Promise.all([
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
        this.contractorsRepository.findOne({
          where: {
            uuid: params.contractorUUID,
          },
        }),
        this.contractorPermissionsRepository.findOne({
          where: {
            user: Equal(params.userUUID),
            contractor: Equal(params.contractorUUID),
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
    if (!contractor) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
      });
    }
    if (!contractorPermission) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor permission.`,
      });
    }
    return { user, contractor, contractorPermission };
  }

  async createContractorPermissionProfile(
    params: CreateContractorPermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorPermissionProfile> {
    const { user, contractor, contractorPermission } =
      await this.findUserContractorAndPermission(params, queryRunner);
    if (queryRunner) {
      const contractorPermissionProfile = queryRunner.manager.create(
        ContractorPermissionProfile,
      );
      Object.entries(contractorPermission).forEach(([key, value]) => {
        if (key === 'role' || key === 'uuid' || key.includes('edAt')) return;
        contractorPermissionProfile[key] = value;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (
          key === 'id' ||
          key === 'uuid' ||
          key.includes('edAt') ||
          key === 'fileList'
        )
          return;
        contractorPermissionProfile[key] = value;
      });
      if (params.jobTitleUUID) {
        contractorPermissionProfile.jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
      }
      if (params.teamUUID) {
        contractorPermissionProfile.team = await findTeam(
          params.teamUUID,
          this.teamsRepository,
          queryRunner,
        );
      }
      if (params.state) contractorPermissionProfile.state = params.state;
      contractorPermissionProfile.affiliation = params.affiliation
        ? params.affiliation
        : contractor.name;
      contractorPermissionProfile.userUUID = params.userUUID;
      contractorPermissionProfile.contractorUUID = params.contractorUUID;
      await queryRunner.manager.save(
        ContractorPermissionProfile,
        contractorPermissionProfile,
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
              type: FILE_ENUM.CONTRACTOR_OTHER_FILE,
              fileUUID: userFileList[v].uuid,
              contractorPermissionProfileUUID: contractorPermissionProfile.uuid,
              userUUID: user.uuid,
            });
            const share = queryRunner.manager.create(
              FileShareContractorPermissionProfile,
            );
            Object.entries(params).forEach(([key, value]) => {
              if (value !== null || value !== undefined) {
                if (key.includes('tongPlace') || key.includes('partnerCompany'))
                  return;
                share[key] = value;
              }
            });
            return queryRunner.manager.save(
              FileShareContractorPermissionProfile,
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
              contractorPermissionProfileUUID: contractorPermissionProfile.uuid,
              userUUID: user.uuid,
            });
            const share = queryRunner.manager.create(
              FileShareContractorPermissionProfile,
            );
            Object.entries(params).forEach(([key, value]) => {
              if (value !== null || value !== undefined) {
                if (key.includes('tongPlace') || key.includes('partnerCompany'))
                  return;
                share[key] = value;
              }
            });
            return queryRunner.manager.save(
              FileShareContractorPermissionProfile,
              share,
            );
          }),
        );
      }
      return contractorPermissionProfile;
    } else {
      const contractorPermissionProfile =
        this.contractorPermissionProfilesRepository.create();
      Object.entries(contractorPermission).forEach(([key, value]) => {
        if (key === 'role' || key === 'uuid' || key.includes('edAt')) return;
        contractorPermissionProfile[key] = value;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (
          key === 'id' ||
          key === 'uuid' ||
          key.includes('edAt') ||
          key === 'fileList'
        )
          return;
        contractorPermissionProfile[key] = value;
      });
      if (params.jobTitleUUID) {
        contractorPermissionProfile.jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
      }
      if (params.teamUUID) {
        contractorPermissionProfile.team = await findTeam(
          params.teamUUID,
          this.teamsRepository,
          queryRunner,
        );
      }
      if (params.state) contractorPermissionProfile.state = params.state;
      contractorPermissionProfile.affiliation = params.affiliation
        ? params.affiliation
        : contractor.name;
      contractorPermissionProfile.userUUID = params.userUUID;
      contractorPermissionProfile.contractorUUID = params.contractorUUID;
      await contractorPermissionProfile.save();

      // other file 공유
      const userFileList = user.profile.fileList.filter(
        (item) => item.type === FILE_ENUM.OTHER_FILE,
      );
      if (userFileList.length !== 0) {
        await Promise.all(
          Array.from({ length: userFileList.length }, (k, v) => {
            const params = new CreateFileShareDto({
              ...userFileList[v],
              type: FILE_ENUM.CONTRACTOR_OTHER_FILE,
              fileUUID: userFileList[v].uuid,
              contractorPermissionProfileUUID: contractorPermissionProfile.uuid,
              userUUID: user.uuid,
            });
            const share =
              this.fileShareContractorPermissionProfilesRepository.create();
            Object.entries(params).forEach(([key, value]) => {
              if (value !== null || value !== undefined) {
                if (key.includes('tongPlace') || key.includes('partnerCompany'))
                  return;
                share[key] = value;
              }
            });
            return this.fileShareContractorPermissionProfilesRepository.save(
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
              contractorPermissionProfileUUID: contractorPermissionProfile.uuid,
              userUUID: user.uuid,
            });
            const share =
              this.fileShareContractorPermissionProfilesRepository.create();
            Object.entries(params).forEach(([key, value]) => {
              if (value !== null || value !== undefined) {
                if (key.includes('tongPlace') || key.includes('partnerCompany'))
                  return;
                share[key] = value;
              }
            });
            return this.fileShareContractorPermissionProfilesRepository.save(
              share,
            );
          }),
        );
      }
      return contractorPermissionProfile;
    }
  }

  async findOneContractorPermissionProfile(
    params: FindContractorPermissionProfileDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<ContractorPermissionProfile> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        where[key] = value;
      }
    });
    const findOneOptions: FindOneOptions<ContractorPermissionProfile> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: ContractorPermissionProfileWithRelationSelect,
      where,
      relations: {
        contractor: true,
        user: true,
        team: true,
        jobTitle: true,
      },
    };
    if (queryRunner) {
      const contractorPermissionProfile =
        await queryRunner.manager.findOne<ContractorPermissionProfile>(
          ContractorPermissionProfile,
          findOneOptions,
        );
      return contractorPermissionProfile;
    } else {
      const contractorPermissionProfile =
        await this.contractorPermissionProfilesRepository.findOne(
          findOneOptions,
        );
      return contractorPermissionProfile;
    }
  }

  async findAllUserContractorPermissionProfiles(
    params: FindContractorPermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorPermissionProfile[]> {
    const findManyOptions: FindManyOptions<ContractorPermissionProfile> = {
      where: {
        userUUID: Equal(params.userUUID),
      },
    };
    if (queryRunner) {
      const contractorPermissionProfile =
        await queryRunner.manager.find<ContractorPermissionProfile>(
          ContractorPermissionProfile,
          findManyOptions,
        );
      return contractorPermissionProfile;
    } else {
      const contractorPermissionProfile =
        await this.contractorPermissionProfilesRepository.find(findManyOptions);
      return contractorPermissionProfile;
    }
  }

  async upsertContractorPermission(
    contractorPermissionProfile: ContractorPermissionProfile,
    contractorPermission: ContractorPermission, // permission 먼저 업데이트 한 이후에 진행이라 updated된 permission을 받는 것
    params: UpsertContractorPermissionDto,
    queryRunner?: QueryRunner,
  ) {
    if (contractorPermissionProfile) {
      if (params.teamUUID)
        contractorPermissionProfile.team = contractorPermission.team;
      if (params.jobTitleUUID)
        contractorPermissionProfile.jobTitle = contractorPermission.jobTitle;
      if (params.phone) {
        contractorPermissionProfile.phone = params.phone.phone;
      }
      if (params.state)
        contractorPermissionProfile.state = contractorPermission.state;
      if (params.userName) contractorPermissionProfile.name = params.userName;
      if (queryRunner) {
        await queryRunner.manager.update(
          ContractorPermissionProfile,
          { uuid: contractorPermissionProfile.uuid },
          contractorPermissionProfile,
        );
        return contractorPermissionProfile;
      }
      await this.contractorPermissionProfilesRepository.update(
        { uuid: contractorPermissionProfile.uuid },
        contractorPermissionProfile,
      );
      return contractorPermissionProfile;
    }
    return await this.createContractorPermissionProfile(
      params as CreateContractorPermissionProfileDto,
      queryRunner,
    );
  }

  async updateContractorPermissionProfile(
    contractorPermissionProfile: ContractorPermissionProfile,
    params: UpdatePermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    if (contractorPermissionProfile) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          if (key === 'phone') {
            contractorPermissionProfile['phone'] = value.phone;
            contractorPermissionProfile['locale'] = value.locale;
          } else {
            contractorPermissionProfile[key] = value;
          }
        }
      });
      if (params.jobTitleUUID) {
        const jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
        contractorPermissionProfile.jobTitle = jobTitle;
      }
      if (params.teamUUID) {
        const team = await findTeam(
          params.teamUUID,
          this.teamsRepository,
          queryRunner,
        );
        contractorPermissionProfile.team = team;
      }
      if (queryRunner) {
        await queryRunner.manager.update(
          ContractorPermissionProfile,
          { uuid: contractorPermissionProfile.uuid },
          contractorPermissionProfile,
        );
        return contractorPermissionProfile;
      } else {
        await this.contractorPermissionProfilesRepository.update(
          { uuid: contractorPermissionProfile.uuid },
          contractorPermissionProfile,
        );
        return contractorPermissionProfile;
      }
    } else {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor permission profile.`,
      });
    }
  }

  async recoverContractorPermissionProfile(
    contractorPermissionProfile: ContractorPermissionProfile,
    queryRunner?: QueryRunner,
  ) {
    let recoverContractorPermissionProfile: ContractorPermissionProfile;
    if (queryRunner) {
      recoverContractorPermissionProfile = await queryRunner.manager.recover(
        ContractorPermissionProfile,
        contractorPermissionProfile,
      );
    } else {
      recoverContractorPermissionProfile =
        await this.contractorPermissionProfilesRepository.recover(
          contractorPermissionProfile,
        );
    }
    return recoverContractorPermissionProfile;
  }

  async searchContractorPermissionProfile(
    query: GetContractorPermissionProfileQueryDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder =
      new SearchContractorPermissionProfileConditionBuilder();
    whereBuilder.setContractorCondition(query.contractorUUID);
    if (query.state) {
      whereBuilder.setPermissionStateCondition(query.state);
    }
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    const where = whereBuilder.build();
    const findManyOptions: FindManyOptions<ContractorPermissionProfile> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: ContractorPermissionProfileWithRelationSelect,
      where,
      skip: GetPageNo(query.page) * pageItemCount,
      take: pageItemCount,
      order: {
        name: 'ASC',
      },
      relations: {
        contractor: true,
        user: true,
        jobTitle: true,
        team: true,
      },
    };
    if (queryRunner) {
      const [contractorPermissionProfile, count] =
        await queryRunner.manager.findAndCount<ContractorPermissionProfile>(
          ContractorPermissionProfile,
          findManyOptions,
        );
      return { contractorPermissionProfile, count };
    } else {
      const [contractorPermissionProfile, count] =
        await this.contractorPermissionProfilesRepository.findAndCount(
          findManyOptions,
        );
      return { contractorPermissionProfile, count };
    }
  }
  async findMyContractorPermissionProfileWithContractorUUID(
    params: FindMyContractorPermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOption: FindOneOptions<ContractorPermissionProfile> = {
      select: ContractorPermissionProfileWithRelationSelect,
      where: {
        userUUID: params.myUUID,
        contractorUUID: params.contractorUUID,
      },
      relations: {
        contractor: true,
        user: true,
        jobTitle: true,
        team: true,
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.findOne(
        ContractorPermissionProfile,
        findOneOption,
      );
    }
    return await this.contractorPermissionProfilesRepository.findOne(
      findOneOption,
    );
  }

  // 성별 함수
  async findGenderCountWithContractorUUID(
    params: FindMyContractorPermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    manCount: number;
    womanCount: number;
  }> {
    const queryBuilder = queryRunner
      ? queryRunner.manager.createQueryBuilder(
          ContractorPermissionProfile,
          ContractorPermissionProfile.name,
        )
      : this.contractorPermissionProfilesRepository.createQueryBuilder(
          ContractorPermissionProfile.name,
        );

    const results = await queryBuilder
      .select([
        `${ContractorPermissionProfile.name}.gender`,
        `COUNT(*) AS count`,
      ])
      .where(
        `${ContractorPermissionProfile.name}.contractorUUID = :contractorUUID`,
        {
          contractorUUID: params.contractorUUID,
        },
      )
      .groupBy(`${ContractorPermissionProfile.name}.gender`)
      .getRawMany();

    const manCount =
      results.find((result) => result.gender === GENDER_ENUM.MAN)?.count || 0;
    const womanCount =
      results.find((result) => result.gender === GENDER_ENUM.WOMAN)?.count || 0;

    return { manCount: +manCount, womanCount: +womanCount };
  }
  // {
  //   const findManOption: FindManyOptions<ContractorPermissionProfile> = {
  //     where: {
  //       contractorUUID: params.contractorUUID,
  //       gender: GENDER_ENUM.MAN,
  //     },
  //     relations: {
  //       contractor: true,
  //       user: true,
  //       jobTitle: true,
  //       team: true,
  //     },
  //   };
  //   const findWomanOption: FindManyOptions<ContractorPermissionProfile> = {
  //     where: {
  //       contractorUUID: params.contractorUUID,
  //       gender: GENDER_ENUM.WOMAN,
  //     },
  //     relations: {
  //       contractor: true,
  //       user: true,
  //       jobTitle: true,
  //       team: true,
  //     },
  //   };

  //   if (queryRunner) {
  //     const manCount = await queryRunner.manager.count(
  //       ContractorPermissionProfile,
  //       findManOption,
  //     );
  //     const womanCount = await queryRunner.manager.count(
  //       ContractorPermissionProfile,
  //       findWomanOption,
  //     );

  //     return { manCount: manCount, womanCount: womanCount };
  //   }
  //   const manCount = await this.contractorPermissionProfilesRepository.count(
  //     findManOption,
  //   );
  //   const womanCount = await this.contractorPermissionProfilesRepository.count(
  //     findWomanOption,
  //   );
  //   return { manCount: manCount, womanCount: womanCount };
  // }

  //권한프로필에서 나이 연령대별로 리턴하는 함수
  async findAgeCountWithContractorUUID(
    params: FindMyContractorPermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<countAgeType> {
    const findManyOption: FindManyOptions<ContractorPermissionProfile> = {
      where: {
        contractorUUID: params.contractorUUID,
      },
      relations: {
        contractor: true,
        user: true,
        jobTitle: true,
        team: true,
      },
    };

    if (queryRunner) {
      const profileList = await queryRunner.manager.find(
        ContractorPermissionProfile,
        findManyOption,
      );
      const ageGroups: countAgeType = {
        teenager: 0,
        twenties: 0,
        thirties: 0,
        forties: 0,
        fifties: 0,
        overSixties: 0,
      };
      const today = new Date();

      profileList.forEach((profile) => {
        const birthDate = new Date(profile.birthDay);
        const age = today.getFullYear() - birthDate.getFullYear() + 1;

        if (age < 20) ageGroups.teenager++;
        else if (age < 30) ageGroups.twenties++;
        else if (age < 40) ageGroups.thirties++;
        else if (age < 50) ageGroups.forties++;
        else if (age < 60) ageGroups.fifties++;
        else ageGroups.overSixties++;
      });

      return ageGroups;
    }

    const profileList = await this.contractorPermissionProfilesRepository.find(
      findManyOption,
    );

    const ageGroups: countAgeType = {
      teenager: 0,
      twenties: 0,
      thirties: 0,
      forties: 0,
      fifties: 0,
      overSixties: 0,
    };
    const today = new Date();

    profileList.forEach((profile) => {
      const birthDate = new Date(profile.birthDay);
      const age = today.getFullYear() - birthDate.getFullYear() + 1;

      if (age < 20) ageGroups.teenager++;
      else if (age < 30) ageGroups.twenties++;
      else if (age < 40) ageGroups.thirties++;
      else if (age < 50) ageGroups.forties++;
      else if (age < 60) ageGroups.fifties++;
      else ageGroups.overSixties++;
    });

    return ageGroups;
  }

  async findContractorPermissionProfileWithPermissionProfileUUIDList(
    permissionProfileUUIDList: string[],
    queryRunner?: QueryRunner,
  ) {
    if (!permissionProfileUUIDList.length) return [];
    const findManyOption: FindManyOptions<ContractorPermissionProfile> = {
      select: ContractorPermissionProfileWithRelationSelect,
      where: {
        uuid: In(permissionProfileUUIDList),
      },
      relations: {
        contractor: true,
        user: true,
        jobTitle: true,
        team: true,
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.find(
        ContractorPermissionProfile,
        findManyOption,
      );
    }
    return await this.contractorPermissionProfilesRepository.find(
      findManyOption,
    );
  }

  async removeContractorPermissionByAttendanceInfo(
    contractorAttendanceInfo: ContractorAttendanceInfo,
    queryRunner?: QueryRunner,
  ) {
    const findOneOption: FindOneOptions<ContractorPermissionProfile> = {
      where: {
        contractorUUID: Equal(contractorAttendanceInfo.contractorUUID),
        userUUID: Equal(contractorAttendanceInfo.userUUID),
      },
    };
    if (queryRunner) {
      const permissionProfile = await queryRunner.manager.findOne(
        ContractorPermissionProfile,
        findOneOption,
      );
      return await queryRunner.manager.remove(
        ContractorPermissionProfile,
        permissionProfile,
      );
    }
    const permissionProfile =
      await this.contractorPermissionProfilesRepository.findOne(findOneOption);
    return await this.contractorPermissionProfilesRepository.remove(
      permissionProfile,
    );
  }

  async findForSendEmergencySiren(
    params: Array<FindContractorPermissionProfileForSendEmergencySirenDto>,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<ContractorPermissionProfile> = {
      select: ContractorPermissionProfileSelectForSendEmergencySiren,
      where: [...params],
      withDeleted: false,
    };
    if (queryRunner) {
      return await queryRunner.manager.find(
        ContractorPermissionProfile,
        findManyOptions,
      );
    }
    return await this.contractorPermissionProfilesRepository.find(
      findManyOptions,
    );
  }
  async findOneByPermissionProfileUUID(
    uuid: string,
    withDeleted = false,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<ContractorPermissionProfile> = {
      where: {
        uuid,
      },
      withDeleted,
      relations: {
        contractor: true,
        jobTitle: true,
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.findOne(
        ContractorPermissionProfile,
        findOneOptions,
      );
    }
    return await this.contractorPermissionProfilesRepository.findOne(
      findOneOptions,
    );
  }
}
