import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { REFERRAL_CODES_REGISTER_TONG_PLACE_REPOSITORY } from '../../constants/ProvideConstants';
import {
  Equal,
  FindManyOptions,
  FindOneOptions,
  QueryRunner,
  Repository,
} from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { DeepPartial } from 'typeorm/common/DeepPartial';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { criteriaType } from '../../types/type-orm/criteria-type';
import { ReferralCodeRegisterTongPlace } from './entities/referral-code-register-tong-place.entity';
import { RegisterReferralCodeToTongPlaceDto } from './dto/register-code.dto';
import { ReferralCodeEntity } from './entities/referral-code.entity';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { ReferralCodeRegisterTongPlaceDefaultSelect } from './constants/referral-code.default-select';

@Injectable()
export class ReferralCodesRegisterTongPlaceService {
  constructor(
    @Inject(REFERRAL_CODES_REGISTER_TONG_PLACE_REPOSITORY)
    private referralCodeRegisterTongPlaceRepository: Repository<ReferralCodeRegisterTongPlace>,
    private readonly logger: RemoLogger,
  ) {}
  create(
    params:
      | DeepPartial<ReferralCodeRegisterTongPlace>
      | DeepPartial<ReferralCodeRegisterTongPlace>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.create(
          ReferralCodeRegisterTongPlace,
          params,
        );
      return queryRunner.manager.create(ReferralCodeRegisterTongPlace, params);
    }
    if (Array.isArray(params)) {
      return this.referralCodeRegisterTongPlaceRepository.create(params);
    }
    return this.referralCodeRegisterTongPlaceRepository.create(params);
  }
  find(
    findManyOptions: FindManyOptions<ReferralCodeRegisterTongPlace>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(
        ReferralCodeRegisterTongPlace,
        findManyOptions,
      );
    return this.referralCodeRegisterTongPlaceRepository.find(findManyOptions);
  }
  findOne(
    findOneOptions: FindOneOptions<ReferralCodeRegisterTongPlace>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(
        ReferralCodeRegisterTongPlace,
        findOneOptions,
      );
    return this.referralCodeRegisterTongPlaceRepository.findOne(findOneOptions);
  }
  findAndCount(
    findManyOptions: FindManyOptions<ReferralCodeRegisterTongPlace>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        ReferralCodeRegisterTongPlace,
        findManyOptions,
      );
    return this.referralCodeRegisterTongPlaceRepository.findAndCount(
      findManyOptions,
    );
  }
  count(
    findManyOptions: FindManyOptions<ReferralCodeRegisterTongPlace>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.count(
        ReferralCodeRegisterTongPlace,
        findManyOptions,
      );
    return this.referralCodeRegisterTongPlaceRepository.count(findManyOptions);
  }
  save(
    params:
      | DeepPartial<ReferralCodeRegisterTongPlace>
      | DeepPartial<ReferralCodeRegisterTongPlace>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.save(ReferralCodeRegisterTongPlace, params);
      return queryRunner.manager.save(ReferralCodeRegisterTongPlace, params);
    }
    if (Array.isArray(params))
      return this.referralCodeRegisterTongPlaceRepository.save(params);
    return this.referralCodeRegisterTongPlaceRepository.save(params);
  }
  update(
    criteria: criteriaType,
    partialEntity: QueryDeepPartialEntity<ReferralCodeRegisterTongPlace>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      return queryRunner.manager.update(
        ReferralCodeRegisterTongPlace,
        criteria,
        partialEntity,
      );
    }
    return this.referralCodeRegisterTongPlaceRepository.update(
      criteria,
      partialEntity,
    );
  }
  softRemove(
    params: ReferralCodeRegisterTongPlace | ReferralCodeRegisterTongPlace[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.softRemove(params);
      return queryRunner.manager.softRemove(params);
    }
    if (Array.isArray(params))
      return this.referralCodeRegisterTongPlaceRepository.softRemove(params);
    return this.referralCodeRegisterTongPlaceRepository.softRemove(params);
  }
  remove(
    params: ReferralCodeRegisterTongPlace | ReferralCodeRegisterTongPlace[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.remove(params);
      return queryRunner.manager.remove(params);
    }
    if (Array.isArray(params))
      return this.referralCodeRegisterTongPlaceRepository.remove(params);
    return this.referralCodeRegisterTongPlaceRepository.remove(params);
  }
  delete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.delete(
        ReferralCodeRegisterTongPlace,
        criteria,
      );
    return this.referralCodeRegisterTongPlaceRepository.delete(criteria);
  }
  softDelete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.softDelete(
        ReferralCodeRegisterTongPlace,
        criteria,
      );
    return this.referralCodeRegisterTongPlaceRepository.softDelete(criteria);
  }
  async registerCode(
    params: RegisterReferralCodeToTongPlaceDto,
    isNeedValidationParams: boolean,
    queryRunner?: QueryRunner,
  ) {
    const {
      referralCodeUUID,
      tongPlaceUUID,
      tongPlaceService,
      referralCodesService,
    } = params;
    if (isNeedValidationParams) {
      const tongPlaceFindOneOptions: FindOneOptions<TongPlace> = {
        where: {
          uuid: Equal(tongPlaceUUID),
        },
      };
      const referralCodeFindOneOptions: FindOneOptions<ReferralCodeEntity> = {
        where: {
          uuid: Equal(referralCodeUUID),
        },
      };
      const [tongPlace, referralCode] = await Promise.all([
        tongPlaceService.findOne(tongPlaceFindOneOptions, queryRunner),
        referralCodesService.findOne(referralCodeFindOneOptions, queryRunner),
      ]);
      if (!tongPlace)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found tongPlace`,
        });
      if (!referralCode)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found referralCode`,
        });
    }
    const referralCodeRegisterTongPlace = this.create(
      { referralCodeUUID, tongPlaceUUID },
      queryRunner,
    ) as ReferralCodeRegisterTongPlace;
    await this.save(referralCodeRegisterTongPlace, queryRunner);
    return referralCodeRegisterTongPlace;
  }
  getRegisteredReferralCodeByOrganizationUUID(
    tongPlaceUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<ReferralCodeRegisterTongPlace> = {
      select: ReferralCodeRegisterTongPlaceDefaultSelect,
      where: {
        tongPlaceUUID: Equal(tongPlaceUUID),
      },
    };
    return this.findOne(findOneOptions, queryRunner);
  }

  countByReferralCodeUUID(referralCodeUUID: string, queryRunner?: QueryRunner) {
    const findManyOptions: FindManyOptions<ReferralCodeRegisterTongPlace> = {
      where: {
        referralCodeUUID: Equal(referralCodeUUID),
      },
    };
    return this.count(findManyOptions, queryRunner);
  }
}
