import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { REFERRAL_CODES_REGISTER_CONTRACTOR_REPOSITORY } from '../../constants/ProvideConstants';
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
import { ReferralCodeRegisterContractor } from './entities/referral-code-register-contractor.entity';
import { RegisterReferralCodeToContractorDto } from './dto/register-code.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ReferralCodeEntity } from './entities/referral-code.entity';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { ReferralCodeRegisterContractorDefaultSelect } from './constants/referral-code.default-select';

@Injectable()
export class ReferralCodesRegisterContractorService {
  constructor(
    @Inject(REFERRAL_CODES_REGISTER_CONTRACTOR_REPOSITORY)
    private referralCodeRegisterContractorRepository: Repository<ReferralCodeRegisterContractor>,
    private readonly logger: RemoLogger,
  ) {}
  create(
    params:
      | DeepPartial<ReferralCodeRegisterContractor>
      | DeepPartial<ReferralCodeRegisterContractor>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.create(
          ReferralCodeRegisterContractor,
          params,
        );
      return queryRunner.manager.create(ReferralCodeRegisterContractor, params);
    }
    if (Array.isArray(params)) {
      return this.referralCodeRegisterContractorRepository.create(params);
    }
    return this.referralCodeRegisterContractorRepository.create(params);
  }
  find(
    findManyOptions: FindManyOptions<ReferralCodeRegisterContractor>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(
        ReferralCodeRegisterContractor,
        findManyOptions,
      );
    return this.referralCodeRegisterContractorRepository.find(findManyOptions);
  }
  findOne(
    findOneOptions: FindOneOptions<ReferralCodeRegisterContractor>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(
        ReferralCodeRegisterContractor,
        findOneOptions,
      );
    return this.referralCodeRegisterContractorRepository.findOne(
      findOneOptions,
    );
  }
  findAndCount(
    findManyOptions: FindManyOptions<ReferralCodeRegisterContractor>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        ReferralCodeRegisterContractor,
        findManyOptions,
      );
    return this.referralCodeRegisterContractorRepository.findAndCount(
      findManyOptions,
    );
  }
  count(
    findManyOptions: FindManyOptions<ReferralCodeRegisterContractor>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.count(
        ReferralCodeRegisterContractor,
        findManyOptions,
      );
    return this.referralCodeRegisterContractorRepository.count(findManyOptions);
  }
  save(
    params:
      | DeepPartial<ReferralCodeRegisterContractor>
      | DeepPartial<ReferralCodeRegisterContractor>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.save(ReferralCodeRegisterContractor, params);
      return queryRunner.manager.save(ReferralCodeRegisterContractor, params);
    }
    if (Array.isArray(params))
      return this.referralCodeRegisterContractorRepository.save(params);
    return this.referralCodeRegisterContractorRepository.save(params);
  }
  update(
    criteria: criteriaType,
    partialEntity: QueryDeepPartialEntity<ReferralCodeRegisterContractor>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      return queryRunner.manager.update(
        ReferralCodeRegisterContractor,
        criteria,
        partialEntity,
      );
    }
    return this.referralCodeRegisterContractorRepository.update(
      criteria,
      partialEntity,
    );
  }
  softRemove(
    params: ReferralCodeRegisterContractor | ReferralCodeRegisterContractor[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.softRemove(params);
      return queryRunner.manager.softRemove(params);
    }
    if (Array.isArray(params))
      return this.referralCodeRegisterContractorRepository.softRemove(params);
    return this.referralCodeRegisterContractorRepository.softRemove(params);
  }
  remove(
    params: ReferralCodeRegisterContractor | ReferralCodeRegisterContractor[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.remove(params);
      return queryRunner.manager.remove(params);
    }
    if (Array.isArray(params))
      return this.referralCodeRegisterContractorRepository.remove(params);
    return this.referralCodeRegisterContractorRepository.remove(params);
  }
  delete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.delete(
        ReferralCodeRegisterContractor,
        criteria,
      );
    return this.referralCodeRegisterContractorRepository.delete(criteria);
  }
  softDelete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.softDelete(
        ReferralCodeRegisterContractor,
        criteria,
      );
    return this.referralCodeRegisterContractorRepository.softDelete(criteria);
  }
  async registerCode(
    params: RegisterReferralCodeToContractorDto,
    isNeedValidationParams: boolean,
    queryRunner?: QueryRunner,
  ) {
    const {
      referralCodeUUID,
      contractorUUID,
      contractorService,
      referralCodesService,
    } = params;
    if (isNeedValidationParams) {
      const contractorFindOneOptions: FindOneOptions<Contractor> = {
        where: {
          uuid: Equal(contractorUUID),
        },
      };
      const referralCodeFindOneOptions: FindOneOptions<ReferralCodeEntity> = {
        where: {
          uuid: Equal(referralCodeUUID),
        },
      };
      const [contractor, referralCode] = await Promise.all([
        contractorService.findOne(contractorFindOneOptions, queryRunner),
        referralCodesService.findOne(referralCodeFindOneOptions, queryRunner),
      ]);
      if (!contractor)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found contractor`,
        });
      if (!referralCode)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found referralCode`,
        });
    }
    const referralCodeRegisterContractor = this.create(
      { referralCodeUUID, contractorUUID },
      queryRunner,
    ) as ReferralCodeRegisterContractor;
    await this.save(referralCodeRegisterContractor, queryRunner);
    return referralCodeRegisterContractor;
  }
  getRegisteredReferralCodeByOrganizationUUID(
    contractorUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<ReferralCodeRegisterContractor> = {
      select: ReferralCodeRegisterContractorDefaultSelect,
      where: {
        contractorUUID: Equal(contractorUUID),
      },
    };
    return this.findOne(findOneOptions, queryRunner);
  }

  countByReferralCodeUUID(referralCodeUUID: string, queryRunner?: QueryRunner) {
    const findManyOptions: FindManyOptions<ReferralCodeRegisterContractor> = {
      where: {
        referralCodeUUID: Equal(referralCodeUUID),
      },
    };
    return this.count(findManyOptions, queryRunner);
  }
}
