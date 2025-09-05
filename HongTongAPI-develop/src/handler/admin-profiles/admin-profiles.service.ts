import { Inject, Injectable } from '@nestjs/common';
import { ADMIN_PROFILES_REPOSITORY } from '../../constants/ProvideConstants';
import {
  Equal,
  FindManyOptions,
  FindOneOptions,
  Like,
  QueryRunner,
  Repository,
} from 'typeorm';
import { AdminProfileEntity } from './entities/admin-profile.entity';
import { DeepPartial } from 'typeorm/common/DeepPartial';
import { criteriaType } from '../../types/type-orm/criteria-type';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { instanceToPlain } from 'class-transformer';
import { CreateAdminProfileDto } from './dto/create-admin-profile.dto';
import { UpdateAdminProfileDto } from './dto/update-admin-profile.dto';
import { SearchUserListByKeyWordDto } from '../users/dto/find-user.dto';
import { GetPageNo } from '../../utils/PageNationUtils';
import { AdminProfileWithUserSelect } from './constants/admin-profile.relation-select';

@Injectable()
export class AdminProfilesService {
  constructor(
    @Inject(ADMIN_PROFILES_REPOSITORY)
    private adminProfileEntityRepository: Repository<AdminProfileEntity>,
  ) {}

  find(
    findManyOptions: FindManyOptions<AdminProfileEntity>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(AdminProfileEntity, findManyOptions);
    return this.adminProfileEntityRepository.find(findManyOptions);
  }
  findOne(
    findOneOptions: FindOneOptions<AdminProfileEntity>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(AdminProfileEntity, findOneOptions);
    return this.adminProfileEntityRepository.findOne(findOneOptions);
  }
  findAndCount(
    findManyOptions: FindManyOptions<AdminProfileEntity>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        AdminProfileEntity,
        findManyOptions,
      );
    return this.adminProfileEntityRepository.findAndCount(findManyOptions);
  }
  create(
    params: DeepPartial<AdminProfileEntity> | DeepPartial<AdminProfileEntity>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.create(AdminProfileEntity, params);
      return queryRunner.manager.create(AdminProfileEntity, params);
    }
    if (Array.isArray(params)) {
      return this.adminProfileEntityRepository.create(params);
    }
    return this.adminProfileEntityRepository.create(params);
  }
  save(
    params: DeepPartial<AdminProfileEntity> | DeepPartial<AdminProfileEntity>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.save(AdminProfileEntity, params);
      return queryRunner.manager.save(AdminProfileEntity, params);
    }
    if (Array.isArray(params))
      return this.adminProfileEntityRepository.save(params);
    return this.adminProfileEntityRepository.save(params);
  }
  update(
    criteria: criteriaType,
    partialEntity: QueryDeepPartialEntity<AdminProfileEntity>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      return queryRunner.manager.update(
        AdminProfileEntity,
        criteria,
        partialEntity,
      );
    }
    return this.adminProfileEntityRepository.update(criteria, partialEntity);
  }
  softRemove(
    params: AdminProfileEntity | AdminProfileEntity[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.softRemove(params);
      return queryRunner.manager.softRemove(params);
    }
    if (Array.isArray(params))
      return this.adminProfileEntityRepository.softRemove(params);
    return this.adminProfileEntityRepository.softRemove(params);
  }
  remove(
    params: AdminProfileEntity | AdminProfileEntity[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.remove(params);
      return queryRunner.manager.remove(params);
    }
    if (Array.isArray(params))
      return this.adminProfileEntityRepository.remove(params);
    return this.adminProfileEntityRepository.remove(params);
  }

  delete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.delete(AdminProfileEntity, criteria);
    return this.adminProfileEntityRepository.delete(criteria);
  }
  softDelete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.softDelete(AdminProfileEntity, criteria);
    return this.adminProfileEntityRepository.softDelete(criteria);
  }
  async createAdminProfile(
    params: CreateAdminProfileDto,
    queryRunner?: QueryRunner,
  ) {
    const plainParams = instanceToPlain(params);
    const adminProfile = this.create(
      plainParams,
      queryRunner,
    ) as AdminProfileEntity;
    await this.save(adminProfile, queryRunner);
    return adminProfile;
  }
  async updateAdminProfile(
    params: UpdateAdminProfileDto,
    isSalesManger: boolean,
    queryRunner?: QueryRunner,
  ) {
    const plainParams = instanceToPlain(params);
    const criteria = {
      userUUID: Equal(plainParams.userUUID),
      isSalesManger,
    };
    delete plainParams.userUUID;
    const { affected } = await this.update(criteria, plainParams, queryRunner);
    if (!affected) return null;
    const updatedProfile = await this.findOne(
      {
        select: AdminProfileWithUserSelect,
        where: criteria,
        relations: {
          owner: true,
        },
      },
      queryRunner,
    );
    return updatedProfile;
  }

  async searchUsersFromBackOffice(
    params: SearchUserListByKeyWordDto,
    queryRunner?: QueryRunner,
  ) {
    const plainParams = instanceToPlain(params);
    const take = plainParams.count ? plainParams.count : 10;
    const skip = GetPageNo(plainParams.page) * take;
    const findManyOptions: FindManyOptions<AdminProfileEntity> = {
      select: AdminProfileWithUserSelect,
      where: [
        {
          phone: Like(`%${plainParams.keyword ? plainParams.keyword : ''}%`),
          isSalesManger: true,
        },
        {
          name: Like(`%${plainParams.keyword ? plainParams.keyword : ''}%`),
          isSalesManger: true,
        },
      ],
      skip,
      take,
      relations: {
        owner: true,
      },
      order: {
        createdAt: 'DESC',
      },
    };
    const [userProfiles, totalCount] = await this.findAndCount(
      findManyOptions,
      queryRunner,
    );
    return { userProfiles, totalCount };
  }
  async findOneSalesManagerProfileByUUID(
    uuid: string,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<AdminProfileEntity> = {
      select: AdminProfileWithUserSelect,
      where: {
        userUUID: Equal(uuid),
        isSalesManger: true,
      },
      relations: {
        owner: true,
      },
    };
    const userProfile = await this.findOne(findOneOptions, queryRunner);
    return { userProfile };
  }
  async findOneSalesManagerByEmail(email: string, queryRunner?: QueryRunner) {
    const findOneOptions: FindOneOptions<AdminProfileEntity> = {
      select: AdminProfileWithUserSelect,
      where: {
        email: Equal(email),
        isSalesManger: true,
      },
      relations: {
        owner: true,
      },
    };
    const userProfile = await this.findOne(findOneOptions, queryRunner);
    return { userProfile };
  }
}
