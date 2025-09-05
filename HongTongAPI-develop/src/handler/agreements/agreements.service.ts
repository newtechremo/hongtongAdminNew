import { Inject, Injectable } from '@nestjs/common';
import {
  AGREEMENTS_REPOSITORY,
  AGREEMENTS_TEMPLATE_KR,
} from '../../constants/ProvideConstants';
import {
  Equal,
  FindManyOptions,
  FindOneOptions,
  In,
  QueryRunner,
  Repository,
} from 'typeorm';
import { Agreement } from './entities/agreement.entity';
import ValidatorJS from 'validator';
import { CreateAgreementDto } from './dto/create-agreement.dto';
import { AgreementTemplateKRProviderType } from './agreement-template.provider';
import { FindAgreementDto } from './dto/find-agreement.dto';
import { AgreementDefaultSelect } from './constants/agreement.default-select';
import { DeepPartial } from 'typeorm/common/DeepPartial';
import { criteriaType } from '../../types/type-orm/criteria-type';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { instanceToPlain } from 'class-transformer';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { FILE_ENUM } from '../files/enum/file.enum';

@Injectable()
export class AgreementsService {
  constructor(
    @Inject(AGREEMENTS_REPOSITORY)
    private readonly agreementsRepository: Repository<Agreement>,
    @Inject(AGREEMENTS_TEMPLATE_KR)
    private readonly agreementTemplateKR: AgreementTemplateKRProviderType,
  ) {}
  create(
    params: DeepPartial<Agreement> | DeepPartial<Agreement>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.create(Agreement, params);
      return queryRunner.manager.create(Agreement, params);
    }
    if (Array.isArray(params)) {
      return this.agreementsRepository.create(params);
    }
    return this.agreementsRepository.create(params);
  }
  save(
    params: DeepPartial<Agreement> | DeepPartial<Agreement>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.save(Agreement, params);
      return queryRunner.manager.save(Agreement, params);
    }
    if (Array.isArray(params)) return this.agreementsRepository.save(params);
    return this.agreementsRepository.save(params);
  }
  findOne(
    findOneOptions: FindOneOptions<Agreement>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(Agreement, findOneOptions);
    return this.agreementsRepository.findOne(findOneOptions);
  }
  find(findManyOptions: FindManyOptions<Agreement>, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.find(Agreement, findManyOptions);
    return this.agreementsRepository.find(findManyOptions);
  }
  findAndCount(
    findManyOptions: FindManyOptions<Agreement>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(Agreement, findManyOptions);
    return this.agreementsRepository.findAndCount(findManyOptions);
  }
  update(
    criteria: criteriaType,
    partialEntity: QueryDeepPartialEntity<Agreement>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      return queryRunner.manager.update(Agreement, criteria, partialEntity);
    }
    return this.agreementsRepository.update(criteria, partialEntity);
  }
  softRemove(params: Agreement | Agreement[], queryRunner?: QueryRunner) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.softRemove(params);
      return queryRunner.manager.softRemove(params);
    }
    if (Array.isArray(params))
      return this.agreementsRepository.softRemove(params);
    return this.agreementsRepository.softRemove(params);
  }
  remove(params: Agreement | Agreement[], queryRunner?: QueryRunner) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.remove(params);
      return queryRunner.manager.remove(params);
    }
    if (Array.isArray(params)) return this.agreementsRepository.remove(params);
    return this.agreementsRepository.remove(params);
  }
  delete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner) return queryRunner.manager.delete(Agreement, criteria);
    return this.agreementsRepository.delete(criteria);
  }
  softDelete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner) return queryRunner.manager.softDelete(Agreement, criteria);
    return this.agreementsRepository.softDelete(criteria);
  }
  async getAgreementForm(locale?: ValidatorJS.MobilePhoneLocale) {
    if (locale === 'ko-KR') {
      return this.agreementTemplateKR;
    } else {
      return this.agreementTemplateKR;
    }
  }

  async createAgreement(params: CreateAgreementDto, queryRunner?: QueryRunner) {
    const copiedPlainParams = instanceToPlain(params);
    const agreement = this.create(copiedPlainParams, queryRunner) as Agreement;
    await this.save(agreement, queryRunner);
    return agreement;
  }

  async findOneAgreement(params: FindAgreementDto, queryRunner?: QueryRunner) {
    const findOneOption: FindOneOptions<Agreement> = {
      select: AgreementDefaultSelect,
      where: {},
    };
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        findOneOption.where[key] = Equal(value);
      }
    });
    const agreement = await this.findOne(findOneOption, queryRunner);
    return agreement;
  }

  async findAgreementsByPermissionProfileUUID(
    resourcePermissionProfileUUID: string,
    resource: ATTENDANCE_COMPANY_TYPE,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<Agreement> = {
      select: AgreementDefaultSelect,
      where: {
        resourcePermissionProfileUUID: Equal(resourcePermissionProfileUUID),
        resource: Equal(resource),
        type: In([
          FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION,
          FILE_ENUM.TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION,
          FILE_ENUM.SAFETY_MANAGEMENT_PLEDGE,
          FILE_ENUM.HEALTH_QUESTIONNAIRE,
        ]),
      },
    };
    const agreements = await this.find(findManyOptions, queryRunner);
    return agreements;
  }
}
