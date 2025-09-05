import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  FILE_SHARE_PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Equal, FindManyOptions, In, QueryRunner, Repository } from 'typeorm';
import { PartnerCompanyPermissionProfile } from './entities/partner-company-permission-profile.entity';
import { User } from '../users/entities/user.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { CreatePartnerCompanyPermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import {
  FindPartnerCompanyPermissionProfileDto,
  FindPartnerCompanyPermissionProfileForSendEmergencySirenDto,
} from '../permissions/dto/find-permission-profile.dto';
import { UpsertPartnerCompanyPermissionDto } from '../partner-company-permissions/dto/upsert-partner-company-permission.dto';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { PartnerCompanyPermissionProfileWithRelationSelect } from './constants/partner-company-permission-profile.relation-select';
import { UpdatePermissionProfileDto } from '../permissions/dto/update-permission-profile.dto';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Team } from '../teams/entities/team.entity';
import { findJobTitle } from '../../utils/findRelations/find-job-title';
import { findTeam } from '../../utils/findRelations/find-team';
import { CreateFileShareDto } from '../files/dto/create-file.dto';
import { FILE_ENUM } from '../files/enum/file.enum';
import { FileSharePartnerCompanyPermissionProfile } from '../file-share-partner-company-permission-profiles/entities/file-share-partner-company-permission-profile.entity';
import { GetPartnerCompanyPermissionProfileQueryDto } from '../permissions/dto/getPermissionProfileByKeywordQuery.dto';
import { SearchPartnerCompanyPermissionProfileConditionBuilder } from './utils/searchPartnerCompanyPermissionProfileConditionBuilder';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { GetPageNo } from '../../utils/PageNationUtils';
import { FindMyPartnerCompanyPermissionProfileDto } from '../permissions/dto/find-my-permission.dto';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import {
  PartnerCompanyPermissionProfileDefaultSelect,
  PartnerCompanyPermissionProfileSelectForSendEmergencySiren,
} from './constants/partner-company-permission-profile.default-select';
import { DeepPartial } from 'typeorm/common/DeepPartial';
import { criteriaType } from '../../types/type-orm/criteria-type';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';

@Injectable()
export class PartnerCompanyPermissionProfilesService {
  constructor(
    @Inject(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY)
    private partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(PARTNER_COMPANIES_REPOSITORY)
    private partnerCompaniesRepository: Repository<PartnerCompany>,
    @Inject(PARTNER_COMPANY_PERMISSIONS_REPOSITORY)
    private partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
    @Inject(FILE_SHARE_PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY)
    private readonly fileSharePartnerCompanyPermissionProfilesRepository: Repository<FileSharePartnerCompanyPermissionProfile>,
  ) {}
  create(
    params:
      | DeepPartial<PartnerCompanyPermissionProfile>
      | DeepPartial<PartnerCompanyPermissionProfile>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.create(
          PartnerCompanyPermissionProfile,
          params,
        );
      return queryRunner.manager.create(
        PartnerCompanyPermissionProfile,
        params,
      );
    }
    if (Array.isArray(params)) {
      return this.partnerCompanyPermissionProfilesRepository.create(params);
    }
    return this.partnerCompanyPermissionProfilesRepository.create(params);
  }
  find(
    findManyOptions: FindManyOptions<PartnerCompanyPermissionProfile>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(
        PartnerCompanyPermissionProfile,
        findManyOptions,
      );
    return this.partnerCompanyPermissionProfilesRepository.find(
      findManyOptions,
    );
  }
  findOne(
    findOneOptions: FindOneOptions<PartnerCompanyPermissionProfile>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(
        PartnerCompanyPermissionProfile,
        findOneOptions,
      );
    return this.partnerCompanyPermissionProfilesRepository.findOne(
      findOneOptions,
    );
  }
  findAndCount(
    findManyOptions: FindManyOptions<PartnerCompanyPermissionProfile>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        PartnerCompanyPermissionProfile,
        findManyOptions,
      );
    return this.partnerCompanyPermissionProfilesRepository.findAndCount(
      findManyOptions,
    );
  }
  save(
    params:
      | DeepPartial<PartnerCompanyPermissionProfile>
      | DeepPartial<PartnerCompanyPermissionProfile>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.save(
          PartnerCompanyPermissionProfile,
          params,
        );
      return queryRunner.manager.save(PartnerCompanyPermissionProfile, params);
    }
    if (Array.isArray(params))
      return this.partnerCompanyPermissionProfilesRepository.save(params);
    return this.partnerCompanyPermissionProfilesRepository.save(params);
  }
  update(
    criteria: criteriaType,
    partialEntity: QueryDeepPartialEntity<PartnerCompanyPermissionProfile>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      return queryRunner.manager.update(
        PartnerCompanyPermissionProfile,
        criteria,
        partialEntity,
      );
    }
    return this.partnerCompanyPermissionProfilesRepository.update(
      criteria,
      partialEntity,
    );
  }
  softRemove(
    params: PartnerCompanyPermissionProfile | PartnerCompanyPermissionProfile[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.softRemove(params);
      return queryRunner.manager.softRemove(params);
    }
    if (Array.isArray(params))
      return this.partnerCompanyPermissionProfilesRepository.softRemove(params);
    return this.partnerCompanyPermissionProfilesRepository.softRemove(params);
  }
  remove(
    params: PartnerCompanyPermissionProfile | PartnerCompanyPermissionProfile[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.remove(params);
      return queryRunner.manager.remove(params);
    }
    if (Array.isArray(params))
      return this.partnerCompanyPermissionProfilesRepository.remove(params);
    return this.partnerCompanyPermissionProfilesRepository.remove(params);
  }
  delete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.delete(
        PartnerCompanyPermissionProfile,
        criteria,
      );
    return this.partnerCompanyPermissionProfilesRepository.delete(criteria);
  }
  softDelete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.softDelete(
        PartnerCompanyPermissionProfile,
        criteria,
      );
    return this.partnerCompanyPermissionProfilesRepository.softDelete(criteria);
  }
  async findUserPartnerCompanyAndPermission(
    params: CreatePartnerCompanyPermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    user: User;
    partnerCompany: PartnerCompany;
    partnerCompanyPermission: PartnerCompanyPermission;
  }> {
    let user: User;
    let partnerCompany: PartnerCompany;
    let partnerCompanyPermission: PartnerCompanyPermission;
    if (queryRunner) {
      [user, partnerCompany, partnerCompanyPermission] = await Promise.all([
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
        queryRunner.manager.findOne<PartnerCompany>(PartnerCompany, {
          where: {
            uuid: params.partnerCompanyUUID,
          },
        }),
        queryRunner.manager.findOne<PartnerCompanyPermission>(
          PartnerCompanyPermission,
          {
            where: {
              user: Equal(params.userUUID),
              partnerCompany: Equal(params.partnerCompanyUUID),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          },
        ),
      ]);
    } else {
      [user, partnerCompany, partnerCompanyPermission] = await Promise.all([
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
        this.partnerCompaniesRepository.findOne({
          where: {
            uuid: params.partnerCompanyUUID,
          },
        }),
        this.partnerCompanyPermissionsRepository.findOne({
          where: {
            user: Equal(params.userUUID),
            partnerCompany: Equal(params.partnerCompanyUUID),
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
    if (!partnerCompany) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
      });
    }
    if (!partnerCompanyPermission) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company permission.`,
      });
    }
    return { user, partnerCompany, partnerCompanyPermission };
  }

  async createPartnerCompanyPermissionProfile(
    params: CreatePartnerCompanyPermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyPermissionProfile> {
    const { user, partnerCompany, partnerCompanyPermission } =
      await this.findUserPartnerCompanyAndPermission(params, queryRunner);
    if (queryRunner) {
      const partnerCompanyPermissionProfile = queryRunner.manager.create(
        PartnerCompanyPermissionProfile,
      );
      Object.entries(partnerCompanyPermission).forEach(([key, value]) => {
        if (key === 'role' || key === 'uuid' || key.includes('edAt')) return;
        partnerCompanyPermissionProfile[key] = value;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (
          key === 'id' ||
          key === 'uuid' ||
          key.includes('edAt') ||
          key === 'fileList'
        )
          return;
        partnerCompanyPermissionProfile[key] = value;
      });
      if (params.jobTitleUUID) {
        partnerCompanyPermissionProfile.jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
      }
      if (params.teamUUID) {
        partnerCompanyPermissionProfile.team = await findTeam(
          params.teamUUID,
          this.teamsRepository,
          queryRunner,
        );
      }
      if (params.state) partnerCompanyPermissionProfile.state = params.state;
      partnerCompanyPermissionProfile.affiliation = params.affiliation
        ? params.affiliation
        : partnerCompany.name;
      partnerCompanyPermissionProfile.userUUID = params.userUUID;
      partnerCompanyPermissionProfile.partnerCompanyUUID =
        params.partnerCompanyUUID;
      await queryRunner.manager.save(
        PartnerCompanyPermissionProfile,
        partnerCompanyPermissionProfile,
      );

      // other file 공유
      const userFileList = user.profile.fileList.filter(
        (item) => item.type === FILE_ENUM.OTHER_FILE,
      );
      if (userFileList.length !== 0) {
        await Promise.all(
          Array.from({ length: userFileList.length }, (_k, v) => {
            const params = new CreateFileShareDto({
              ...userFileList[v],
              type: FILE_ENUM.PARTNER_COMPANY_OTHER_FILE,
              fileUUID: userFileList[v].uuid,
              partnerCompanyPermissionProfileUUID:
                partnerCompanyPermissionProfile.uuid,
              userUUID: user.uuid,
            });
            const share = queryRunner.manager.create(
              FileSharePartnerCompanyPermissionProfile,
            );
            Object.entries(params).forEach(([key, value]) => {
              if (value !== null || value !== undefined) {
                if (key.includes('contractor') || key.includes('tongPlace'))
                  return;
                share[key] = value;
              }
            });
            return queryRunner.manager.save(
              FileSharePartnerCompanyPermissionProfile,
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
          Array.from({ length: basicCertificate.length }, (_k, v) => {
            const params = new CreateFileShareDto({
              ...basicCertificate[v],
              fileUUID: basicCertificate[v].uuid,
              partnerCompanyPermissionProfileUUID:
                partnerCompanyPermissionProfile.uuid,
              userUUID: user.uuid,
            });
            const share = queryRunner.manager.create(
              FileSharePartnerCompanyPermissionProfile,
            );
            Object.entries(params).forEach(([key, value]) => {
              if (value !== null || value !== undefined) {
                if (key.includes('contractor') || key.includes('tongPlace'))
                  return;
                share[key] = value;
              }
            });
            return queryRunner.manager.save(
              FileSharePartnerCompanyPermissionProfile,
              share,
            );
          }),
        );
      }
      return partnerCompanyPermissionProfile;
    } else {
      const partnerCompanyPermissionProfile =
        this.partnerCompanyPermissionProfilesRepository.create();
      Object.entries(partnerCompanyPermission).forEach(([key, value]) => {
        if (key === 'role' || key === 'uuid' || key.includes('edAt')) return;
        partnerCompanyPermissionProfile[key] = value;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (
          key === 'id' ||
          key === 'uuid' ||
          key.includes('edAt') ||
          key === 'fileList'
        )
          return;
        partnerCompanyPermissionProfile[key] = value;
      });
      if (params.jobTitleUUID) {
        partnerCompanyPermissionProfile.jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
      }
      if (params.teamUUID) {
        partnerCompanyPermissionProfile.team = await findTeam(
          params.teamUUID,
          this.teamsRepository,
          queryRunner,
        );
      }
      if (params.state) partnerCompanyPermissionProfile.state = params.state;
      partnerCompanyPermissionProfile.affiliation = params.affiliation
        ? params.affiliation
        : partnerCompany.name;
      partnerCompanyPermissionProfile.userUUID = params.userUUID;
      partnerCompanyPermissionProfile.partnerCompanyUUID =
        params.partnerCompanyUUID;
      await partnerCompanyPermissionProfile.save();

      // other file 공유
      const userFileList = user.profile.fileList.filter(
        (item) => item.type === FILE_ENUM.OTHER_FILE,
      );
      if (userFileList.length !== 0) {
        await Promise.all(
          Array.from({ length: userFileList.length }, (_k, v) => {
            const params = new CreateFileShareDto({
              ...userFileList[v],
              type: FILE_ENUM.PARTNER_COMPANY_OTHER_FILE,
              fileUUID: userFileList[v].uuid,
              partnerCompanyPermissionProfileUUID:
                partnerCompanyPermissionProfile.uuid,
              userUUID: user.uuid,
            });
            const share =
              this.fileSharePartnerCompanyPermissionProfilesRepository.create();
            Object.entries(params).forEach(([key, value]) => {
              if (value !== null || value !== undefined) {
                if (key.includes('contractor') || key.includes('tongPlace'))
                  return;
                share[key] = value;
              }
            });
            return this.fileSharePartnerCompanyPermissionProfilesRepository.save(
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
          Array.from({ length: basicCertificate.length }, (_k, v) => {
            const params = new CreateFileShareDto({
              ...basicCertificate[v],
              fileUUID: basicCertificate[v].uuid,
              partnerCompanyPermissionProfileUUID:
                partnerCompanyPermissionProfile.uuid,
              userUUID: user.uuid,
            });
            const share =
              this.fileSharePartnerCompanyPermissionProfilesRepository.create();
            Object.entries(params).forEach(([key, value]) => {
              if (value !== null || value !== undefined) {
                if (key.includes('contractor') || key.includes('tongPlace'))
                  return;
                share[key] = value;
              }
            });
            return this.fileSharePartnerCompanyPermissionProfilesRepository.save(
              share,
            );
          }),
        );
      }
      return partnerCompanyPermissionProfile;
    }
  }

  async findOnePartnerCompanyPermissionProfile(
    params: FindPartnerCompanyPermissionProfileDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyPermissionProfile> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        where[key] = value;
      }
    });
    const findOneOptions: FindOneOptions<PartnerCompanyPermissionProfile> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: PartnerCompanyPermissionProfileWithRelationSelect,
      where,
      relations: {
        partnerCompany: true,
        user: true,
        team: true,
        jobTitle: true,
      },
    };
    if (queryRunner) {
      const partnerCompanyPermissionProfile =
        await queryRunner.manager.findOne<PartnerCompanyPermissionProfile>(
          PartnerCompanyPermissionProfile,
          findOneOptions,
        );
      return partnerCompanyPermissionProfile;
    } else {
      const partnerCompanyPermissionProfile =
        await this.partnerCompanyPermissionProfilesRepository.findOne(
          findOneOptions,
        );
      return partnerCompanyPermissionProfile;
    }
  }

  async findAllUserPartnerCompanyPermissionProfiles(
    params: FindPartnerCompanyPermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyPermissionProfile[]> {
    const findManyOptions: FindManyOptions<PartnerCompanyPermissionProfile> = {
      where: {
        userUUID: Equal(params.userUUID),
      },
    };
    if (queryRunner) {
      const partnerCompanyPermissionProfile =
        await queryRunner.manager.find<PartnerCompanyPermissionProfile>(
          PartnerCompanyPermissionProfile,
          findManyOptions,
        );
      return partnerCompanyPermissionProfile;
    } else {
      const partnerCompanyPermissionProfile =
        await this.partnerCompanyPermissionProfilesRepository.find(
          findManyOptions,
        );
      return partnerCompanyPermissionProfile;
    }
  }

  async upsertPartnerCompanyPermission(
    partnerCompanyPermissionProfile: PartnerCompanyPermissionProfile,
    partnerCompanyPermission: PartnerCompanyPermission, // permission 먼저 업데이트 한 이후에 진행이라 updated 된 permission 을 받는 것
    params: UpsertPartnerCompanyPermissionDto,
    queryRunner?: QueryRunner,
  ) {
    if (partnerCompanyPermissionProfile) {
      if (params.teamUUID)
        partnerCompanyPermissionProfile.team = partnerCompanyPermission.team;
      if (params.jobTitleUUID)
        partnerCompanyPermissionProfile.jobTitle =
          partnerCompanyPermission.jobTitle;
      if (params.phone) {
        partnerCompanyPermissionProfile.phone = params.phone.phone;
      }
      if (params.state)
        partnerCompanyPermissionProfile.state = partnerCompanyPermission.state;
      if (params.userName)
        partnerCompanyPermissionProfile.name = params.userName;
      if (queryRunner) {
        await queryRunner.manager.update(
          PartnerCompanyPermissionProfile,
          { uuid: partnerCompanyPermissionProfile.uuid },
          partnerCompanyPermissionProfile,
        );
        return partnerCompanyPermissionProfile;
      }
      await this.partnerCompanyPermissionProfilesRepository.update(
        { uuid: partnerCompanyPermissionProfile.uuid },
        partnerCompanyPermissionProfile,
      );
      return partnerCompanyPermissionProfile;
    }
    return await this.createPartnerCompanyPermissionProfile(
      params as CreatePartnerCompanyPermissionProfileDto,
      queryRunner,
    );
  }

  async updatePartnerCompanyPermissionProfile(
    partnerCompanyPermissionProfile: PartnerCompanyPermissionProfile,
    params: UpdatePermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    if (partnerCompanyPermissionProfile) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          if (key === 'phone') {
            partnerCompanyPermissionProfile['phone'] = value.phone;
            partnerCompanyPermissionProfile['locale'] = value.locale;
          } else {
            partnerCompanyPermissionProfile[key] = value;
          }
        }
      });
      if (params.jobTitleUUID) {
        const jobTitle = await findJobTitle(
          params.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        );
        partnerCompanyPermissionProfile.jobTitle = jobTitle;
      }
      if (params.teamUUID) {
        const team = await findTeam(
          params.teamUUID,
          this.teamsRepository,
          queryRunner,
        );
        partnerCompanyPermissionProfile.team = team;
      }
      if (queryRunner) {
        await queryRunner.manager.update(
          PartnerCompanyPermissionProfile,
          { uuid: partnerCompanyPermissionProfile.uuid },
          partnerCompanyPermissionProfile,
        );
        return partnerCompanyPermissionProfile;
      } else {
        await this.partnerCompanyPermissionProfilesRepository.update(
          { uuid: partnerCompanyPermissionProfile.uuid },
          partnerCompanyPermissionProfile,
        );
        return partnerCompanyPermissionProfile;
      }
    } else {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company permission profile.`,
      });
    }
  }

  async recoverPartnerCompanyPermissionProfile(
    partnerCompanyPermissionProfile: PartnerCompanyPermissionProfile,
    queryRunner?: QueryRunner,
  ) {
    let recoverPartnerCompanyPermissionProfile: PartnerCompanyPermissionProfile;
    if (queryRunner) {
      recoverPartnerCompanyPermissionProfile =
        await queryRunner.manager.recover(
          PartnerCompanyPermissionProfile,
          partnerCompanyPermissionProfile,
        );
    } else {
      recoverPartnerCompanyPermissionProfile =
        await this.partnerCompanyPermissionProfilesRepository.recover(
          partnerCompanyPermissionProfile,
        );
    }
    return recoverPartnerCompanyPermissionProfile;
  }

  async searchPartnerCompanyPermissionProfile(
    query: GetPartnerCompanyPermissionProfileQueryDto,
    queryRunner?: QueryRunner,
  ) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder =
      new SearchPartnerCompanyPermissionProfileConditionBuilder();
    whereBuilder.setPartnerCompanyCondition(query.partnerCompanyUUID);
    if (query.state) {
      whereBuilder.setPermissionStateCondition(query.state);
    }
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    const where = whereBuilder.build();
    const findManyOptions: FindManyOptions<PartnerCompanyPermissionProfile> = {
      select: PartnerCompanyPermissionProfileWithRelationSelect,
      where,
      skip: GetPageNo(query.page) * pageItemCount,
      take: pageItemCount,
      order: {
        name: 'ASC',
      },
      relations: {
        partnerCompany: true,
        user: true,
        jobTitle: true,
        team: true,
      },
    };
    if (queryRunner) {
      const [partnerCompanyPermissionProfile, count] =
        await queryRunner.manager.findAndCount<PartnerCompanyPermissionProfile>(
          PartnerCompanyPermissionProfile,
          findManyOptions,
        );
      return { partnerCompanyPermissionProfile, count };
    } else {
      const [partnerCompanyPermissionProfile, count] =
        await this.partnerCompanyPermissionProfilesRepository.findAndCount(
          findManyOptions,
        );
      return { partnerCompanyPermissionProfile, count };
    }
  }

  async findMyPartnerCompanyPermissionProfileWithPartnerCompanyUUID(
    params: FindMyPartnerCompanyPermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOption: FindOneOptions<PartnerCompanyPermissionProfile> = {
      select: PartnerCompanyPermissionProfileWithRelationSelect,
      where: {
        userUUID: params.myUUID,
        partnerCompanyUUID: params.partnerCompanyUUID,
      },
      relations: {
        partnerCompany: true,
        user: true,
        jobTitle: true,
        team: true,
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.findOne(
        PartnerCompanyPermissionProfile,
        findOneOption,
      );
    }
    return await this.partnerCompanyPermissionProfilesRepository.findOne(
      findOneOption,
    );
  }

  async findPartnerCompanyPermissionProfileWithPermissionProfileUUIDList(
    permissionProfileUUIDList: string[],
    queryRunner?: QueryRunner,
  ) {
    if (!permissionProfileUUIDList.length) return [];
    const findOption: FindManyOptions<PartnerCompanyPermissionProfile> = {
      select: PartnerCompanyPermissionProfileWithRelationSelect,
      where: {
        uuid: In(permissionProfileUUIDList),
      },
      relations: {
        partnerCompany: true,
        user: true,
        jobTitle: true,
        team: true,
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.find(
        PartnerCompanyPermissionProfile,
        findOption,
      );
    }
    return await this.partnerCompanyPermissionProfilesRepository.find(
      findOption,
    );
  }

  async removePartnerCompanyPermissionByAttendanceInfo(
    partnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo,
    queryRunner: QueryRunner,
  ) {
    const findOneOption: FindOneOptions<PartnerCompanyPermissionProfile> = {
      select: PartnerCompanyPermissionProfileDefaultSelect,
      where: {
        partnerCompanyUUID: Equal(
          partnerCompanyAttendanceInfo.partnerCompanyUUID,
        ),
        userUUID: Equal(partnerCompanyAttendanceInfo.userUUID),
      },
    };
    if (queryRunner) {
      const permissionProfile = await queryRunner.manager.findOne(
        PartnerCompanyPermissionProfile,
        findOneOption,
      );
      if (!permissionProfile) return permissionProfile;
      return await queryRunner.manager.remove(
        PartnerCompanyPermissionProfile,
        permissionProfile,
      );
    }
    const permissionProfile =
      await this.partnerCompanyPermissionProfilesRepository.findOne(
        findOneOption,
      );
    if (!permissionProfile) return permissionProfile;
    return await this.partnerCompanyPermissionProfilesRepository.remove(
      permissionProfile,
    );
  }

  async findForSendEmergencySiren(
    params: FindPartnerCompanyPermissionProfileForSendEmergencySirenDto[],
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<PartnerCompanyPermissionProfile> = {
      select: PartnerCompanyPermissionProfileSelectForSendEmergencySiren,
      where: [...params],
      withDeleted: false,
    };
    if (queryRunner) {
      return await queryRunner.manager.find(
        PartnerCompanyPermissionProfile,
        findManyOptions,
      );
    }
    return await this.partnerCompanyPermissionProfilesRepository.find(
      findManyOptions,
    );
  }
  async findOneByPermissionProfileUUID(
    uuid: string,
    withDeleted = false,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<PartnerCompanyPermissionProfile> = {
      where: {
        uuid,
      },
      withDeleted,
      relations: {
        partnerCompany: true,
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.findOne(
        PartnerCompanyPermissionProfile,
        findOneOptions,
      );
    }
    return await this.partnerCompanyPermissionProfilesRepository.findOne(
      findOneOptions,
    );
  }
}
