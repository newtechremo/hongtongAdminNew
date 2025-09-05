import { Inject, Injectable } from '@nestjs/common';
import {
  FindManyOptions,
  FindOneOptions,
  QueryRunner,
  Repository,
} from 'typeorm';
import { TongPlaceApproveEntity } from './entities/tong-place-approve.entity';
import { TONG_PLACE_APPROVE_REPOSITORY } from '../../constants/ProvideConstants';
import { DeepPartial } from 'typeorm/common/DeepPartial';
import { criteriaType } from '../../types/type-orm/criteria-type';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { ApproveDto } from './dto/approveDto';
import { instanceToPlain } from 'class-transformer';
import { MYSQLErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FindLatestSignStateListWithTongPlaceUUIDListResultItemType } from './constants/tong-place-approve-type';

@Injectable()
export class TongPlaceApproveService {
  constructor(
    @Inject(TONG_PLACE_APPROVE_REPOSITORY)
    private readonly tongPlaceAssignEntityRepository: Repository<TongPlaceApproveEntity>,
  ) {}
  createQueryBuilder(alias?: string, queryRunner?: QueryRunner) {
    if (queryRunner)
      return this.tongPlaceAssignEntityRepository.createQueryBuilder(
        alias,
        queryRunner,
      );
    return this.tongPlaceAssignEntityRepository.createQueryBuilder(alias);
  }
  create(
    params:
      | DeepPartial<TongPlaceApproveEntity>
      | DeepPartial<TongPlaceApproveEntity>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.create(TongPlaceApproveEntity, params);
      return queryRunner.manager.create(TongPlaceApproveEntity, params);
    }
    if (Array.isArray(params)) {
      return this.tongPlaceAssignEntityRepository.create(params);
    }
    return this.tongPlaceAssignEntityRepository.create(params);
  }
  find(
    findManyOptions: FindManyOptions<TongPlaceApproveEntity>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(TongPlaceApproveEntity, findManyOptions);
    return this.tongPlaceAssignEntityRepository.find(findManyOptions);
  }
  findOne(
    findOneOptions: FindOneOptions<TongPlaceApproveEntity>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(
        TongPlaceApproveEntity,
        findOneOptions,
      );
    return this.tongPlaceAssignEntityRepository.findOne(findOneOptions);
  }
  findAndCount(
    findManyOptions: FindManyOptions<TongPlaceApproveEntity>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        TongPlaceApproveEntity,
        findManyOptions,
      );
    return this.tongPlaceAssignEntityRepository.findAndCount(findManyOptions);
  }
  save(
    params:
      | DeepPartial<TongPlaceApproveEntity>
      | DeepPartial<TongPlaceApproveEntity>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.save(TongPlaceApproveEntity, params);
      return queryRunner.manager.save(TongPlaceApproveEntity, params);
    }
    if (Array.isArray(params))
      return this.tongPlaceAssignEntityRepository.save(params);
    return this.tongPlaceAssignEntityRepository.save(params);
  }
  update(
    criteria: criteriaType,
    partialEntity: QueryDeepPartialEntity<TongPlaceApproveEntity>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      return queryRunner.manager.update(
        TongPlaceApproveEntity,
        criteria,
        partialEntity,
      );
    }
    return this.tongPlaceAssignEntityRepository.update(criteria, partialEntity);
  }
  softRemove(
    params: TongPlaceApproveEntity | TongPlaceApproveEntity[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.softRemove(params);
      return queryRunner.manager.softRemove(params);
    }
    if (Array.isArray(params))
      return this.tongPlaceAssignEntityRepository.softRemove(params);
    return this.tongPlaceAssignEntityRepository.softRemove(params);
  }
  remove(
    params: TongPlaceApproveEntity | TongPlaceApproveEntity[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.remove(params);
      return queryRunner.manager.remove(params);
    }
    if (Array.isArray(params))
      return this.tongPlaceAssignEntityRepository.remove(params);
    return this.tongPlaceAssignEntityRepository.remove(params);
  }
  delete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.delete(TongPlaceApproveEntity, criteria);
    return this.tongPlaceAssignEntityRepository.delete(criteria);
  }
  softDelete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.softDelete(TongPlaceApproveEntity, criteria);
    return this.tongPlaceAssignEntityRepository.softDelete(criteria);
  }

  async sign(params: ApproveDto, queryRunner?: QueryRunner) {
    const copiedPlainParams = instanceToPlain(params);
    const assign = this.create(
      copiedPlainParams,
      queryRunner,
    ) as TongPlaceApproveEntity;
    try {
      await this.save(assign, queryRunner);
    } catch (e) {
      MYSQLErrorHandler(e);
    }
    return assign;
  }

  async findLatestSignStateListWithTongPlaceUUIDListByAdmin(
    tongPlaceUUIDList: string[],
    queryRunner?: QueryRunner,
  ) {
    const resultMap = new Map<
      string,
      FindLatestSignStateListWithTongPlaceUUIDListResultItemType
    >();
    if (!tongPlaceUUIDList.length) return resultMap;
    const alias = TongPlaceApproveEntity.name;
    const mainQueryAlias = 'tpa';
    const groupByQueryAlias = 'innerTpa';
    const subResultAlias = 'sub';
    const queryBuilder = this.createQueryBuilder(alias, queryRunner);
    const groupByQueryBuilder = this.createQueryBuilder(
      groupByQueryAlias,
      queryRunner,
    );
    groupByQueryBuilder
      .select(`MAX(${groupByQueryAlias}.id)`, 'maxId')
      .addSelect(`${groupByQueryAlias}.tongPlaceUUID`, 'tongPlaceUUID')
      .where(`${groupByQueryAlias}.tongPlaceUUID IN (:...tongPlaceUUIDList)`, {
        tongPlaceUUIDList,
      })
      .groupBy(`${groupByQueryAlias}.tongPlaceUUID`);
    const tongPlaceApproveDataList = await queryBuilder
      .select([
        `${mainQueryAlias}.id AS id`,
        `${mainQueryAlias}.tongPlaceUUID AS tongPlaceUUID`,
        `${mainQueryAlias}.signerUUID AS signerUUID`,
        `${mainQueryAlias}.isApproved AS isApproved`,
        `${mainQueryAlias}.memo AS memo`,
        `${mainQueryAlias}.createdAt AS createdAt`,
        `${mainQueryAlias}.updatedAt AS updatedAt`,
      ])
      .from(TongPlaceApproveEntity, mainQueryAlias)
      .innerJoin(
        '(' + groupByQueryBuilder.getQuery() + ')',
        subResultAlias,
        `${mainQueryAlias}.id = ${subResultAlias}.maxId`,
      )
      .setParameters(groupByQueryBuilder.getParameters())
      .getRawMany<FindLatestSignStateListWithTongPlaceUUIDListResultItemType>();
    tongPlaceApproveDataList.forEach((tongPlaceApproveData) => {
      resultMap.set(tongPlaceApproveData.tongPlaceUUID, tongPlaceApproveData);
    });
    return resultMap;
  }
}
