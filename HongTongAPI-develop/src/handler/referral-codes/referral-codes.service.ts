import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { REFERRAL_CODES_REPOSITORY } from '../../constants/ProvideConstants';
import {
  Equal,
  FindManyOptions,
  FindOneOptions,
  FindOptionsWhere,
  In,
  LessThanOrEqual,
  Like,
  MoreThan,
  QueryRunner,
  Repository,
} from 'typeorm';
import { ReferralCodeEntity } from './entities/referral-code.entity';
import { RemoLogger } from '../../logger/RemoLogger';
import { DeepPartial } from 'typeorm/common/DeepPartial';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { instanceToPlain } from 'class-transformer';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { IssueCodeDto } from './dto/issue-code.dto';
import {
  REFERRAL_CODE_EXPIRED_OFFSET_ENUM,
  ReferralCodeExpiredOffsetEnumType,
} from './enum/referral-code-expired';
import * as moment from 'moment-timezone';
import {
  ReferralCodeDefaultSelect,
  ReferralCodeExpiredSelect,
} from './constants/referral-code.default-select';
import { MYSQL_DUPLICATED_ERROR_NO } from '../../constants/MySQLErrorConstants';
import {
  GetCodeListDto,
  GetCodeListFromSalesManagerDto,
} from './dto/get-code.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { GetPageNo } from '../../utils/PageNationUtils';
import { FORBIDDEN_MESSAGE } from '@nestjs/core/guards';
import { criteriaType } from '../../types/type-orm/criteria-type';
import {
  ReferralCodeAllRelationSelect,
  ReferralCodeRegisterContractorRelationSelect,
  ReferralCodeRegisterTongPlaceRelationSelect,
} from './constants/referral-code.relation-select';
import { UpdateReferralCodeDto } from './dto/update-code.dto';
import { ReferralCodeRegisterTongPlace } from './entities/referral-code-register-tong-place.entity';
import { ReferralCodeRegisterContractor } from './entities/referral-code-register-contractor.entity';
import {
  RegisterReferralCodeToContractorDto,
  RegisterReferralCodeToContractorInReferralCodesServiceDto,
  RegisterReferralCodeToTongPlaceDto,
  RegisterReferralCodeToTongPlaceInReferralCodesServiceDto,
} from './dto/register-code.dto';
import { ReferralCodesRegisterContractorService } from './referral-codes-register-contractor.service';
import { ReferralCodesRegisterTongPlaceService } from './referral-codes-register-tong-place.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { DiscardCodeDto } from './dto/discard-code.dto';
import { RemoveCodeDto } from './dto/remove-code.dto';

@Injectable()
export class ReferralCodesService {
  constructor(
    @Inject(REFERRAL_CODES_REPOSITORY)
    private referralCodeEntityRepository: Repository<ReferralCodeEntity>,
    private readonly logger: RemoLogger,
  ) {}
  create(
    params: DeepPartial<ReferralCodeEntity> | DeepPartial<ReferralCodeEntity>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.create(ReferralCodeEntity, params);
      return queryRunner.manager.create(ReferralCodeEntity, params);
    }
    if (Array.isArray(params)) {
      return this.referralCodeEntityRepository.create(params);
    }
    return this.referralCodeEntityRepository.create(params);
  }
  find(
    findManyOptions: FindManyOptions<ReferralCodeEntity>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(ReferralCodeEntity, findManyOptions);
    return this.referralCodeEntityRepository.find(findManyOptions);
  }
  findOne(
    findOneOptions: FindOneOptions<ReferralCodeEntity>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(ReferralCodeEntity, findOneOptions);
    return this.referralCodeEntityRepository.findOne(findOneOptions);
  }
  findAndCount(
    findManyOptions: FindManyOptions<ReferralCodeEntity>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        ReferralCodeEntity,
        findManyOptions,
      );
    return this.referralCodeEntityRepository.findAndCount(findManyOptions);
  }
  save(
    params: DeepPartial<ReferralCodeEntity> | DeepPartial<ReferralCodeEntity>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.save(ReferralCodeEntity, params);
      return queryRunner.manager.save(ReferralCodeEntity, params);
    }
    if (Array.isArray(params))
      return this.referralCodeEntityRepository.save(params);
    return this.referralCodeEntityRepository.save(params);
  }
  update(
    criteria: criteriaType,
    partialEntity: QueryDeepPartialEntity<ReferralCodeEntity>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      return queryRunner.manager.update(
        ReferralCodeEntity,
        criteria,
        partialEntity,
      );
    }
    return this.referralCodeEntityRepository.update(criteria, partialEntity);
  }
  softRemove(
    params: ReferralCodeEntity | ReferralCodeEntity[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.softRemove(params);
      return queryRunner.manager.softRemove(params);
    }
    if (Array.isArray(params))
      return this.referralCodeEntityRepository.softRemove(params);
    return this.referralCodeEntityRepository.softRemove(params);
  }
  remove(
    params: ReferralCodeEntity | ReferralCodeEntity[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.remove(params);
      return queryRunner.manager.remove(params);
    }
    if (Array.isArray(params))
      return this.referralCodeEntityRepository.remove(params);
    return this.referralCodeEntityRepository.remove(params);
  }
  delete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.delete(ReferralCodeEntity, criteria);
    return this.referralCodeEntityRepository.delete(criteria);
  }
  softDelete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.softDelete(ReferralCodeEntity, criteria);
    return this.referralCodeEntityRepository.softDelete(criteria);
  }
  async issueCode(params: IssueCodeDto, queryRunner?: QueryRunner) {
    const copiedPlainParams = instanceToPlain(params);
    copiedPlainParams.code = this.normalizeCode(copiedPlainParams.code);
    const isUniqueCode = await this.isUniqueCode(copiedPlainParams.code);
    if (!isUniqueCode)
      throw new ConflictException({
        message: `${CONFLICT_RESPONSE_MESSAGE} is already use code`,
      });
    const referralCodeEntity = this.create(copiedPlainParams, queryRunner);
    try {
      await this.save(referralCodeEntity, queryRunner);
    } catch (e) {
      if (e.errno === MYSQL_DUPLICATED_ERROR_NO)
        throw new ConflictException({
          message: `${CONFLICT_RESPONSE_MESSAGE} is already use code`,
        });
      throw e;
    }
    return referralCodeEntity as ReferralCodeEntity;
  }
  async isUniqueCode(code: string, queryRunner?: QueryRunner) {
    const findOneOptions: FindOneOptions<ReferralCodeEntity> = {
      where: {
        code: Equal(this.normalizeCode(code)),
      },
      withDeleted: true,
    };
    const existReferralCodeEntity = await this.findOne(
      findOneOptions,
      queryRunner,
    );
    return !existReferralCodeEntity;
  }
  async isExpiredCode(code: string, queryRunner?: QueryRunner) {
    const findOneOptions: FindOneOptions<ReferralCodeEntity> = {
      select: ReferralCodeExpiredSelect,
      where: {
        code: Equal(this.normalizeCode(code)),
      },
      withDeleted: true,
    };
    const existReferralCodeEntity = await this.findOne(
      findOneOptions,
      queryRunner,
    );
    if (!existReferralCodeEntity) return true;
    const now = new Date();
    return now.valueOf() > existReferralCodeEntity.expiredAt.valueOf();
  }
  async updateCode(
    srcReferralCode: ReferralCodeEntity,
    params: UpdateReferralCodeDto,
    queryRunner?: QueryRunner,
  ) {
    const { code, expiredParams, isDiscarded } = params;

    if (
      !code &&
      !expiredParams &&
      (isDiscarded === undefined || isDiscarded === null)
    )
      return srcReferralCode;
    if (code) {
      const isUniqueCode = await this.isUniqueCode(code, queryRunner);
      if (!isUniqueCode)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} already using code: ${code}`,
        });
      srcReferralCode.code = this.normalizeCode(code);
    }
    if (expiredParams) {
      srcReferralCode.expiredAt = this.generateExpiredAt(
        expiredParams.expiredValue,
        expiredParams.offset,
      );
    }
    if (isDiscarded !== undefined && isDiscarded !== null)
      srcReferralCode.isDiscarded = isDiscarded;
    await this.save(srcReferralCode, queryRunner);
    return srcReferralCode;
  }
  async updateSalesManagerCodeBySalesManager(
    params: UpdateReferralCodeDto,
    myUserUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const { referralCodeUUID } = params;
    const findSrcReferralCode: FindOneOptions<ReferralCodeEntity> = {
      where: {
        uuid: Equal(referralCodeUUID),
        ownerUUID: Equal(myUserUUID),
      },
    };
    const srcReferralCode = await this.findOne(
      findSrcReferralCode,
      queryRunner,
    );
    if (!srcReferralCode)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found srcReferralCode.`,
      });
    return await this.updateCode(srcReferralCode, params, queryRunner);
  }
  async updateSalesManagerCodeByAdmin(
    params: UpdateReferralCodeDto,
    queryRunner?: QueryRunner,
  ) {
    const { referralCodeUUID } = params;
    const findSrcReferralCode: FindOneOptions<ReferralCodeEntity> = {
      where: {
        uuid: Equal(referralCodeUUID),
      },
    };
    const srcReferralCode = await this.findOne(
      findSrcReferralCode,
      queryRunner,
    );
    if (!srcReferralCode)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found srcReferralCode.`,
      });
    return await this.updateCode(srcReferralCode, params, queryRunner);
  }
  async discardSalesManagerCodeByAdmin(
    params: DiscardCodeDto,
    queryRunner?: QueryRunner,
  ) {
    const { referralCodeUUID } = params;
    const findSrcReferralCode: FindOneOptions<ReferralCodeEntity> = {
      where: {
        uuid: Equal(referralCodeUUID),
      },
    };
    const referralCode = await this.findOne(findSrcReferralCode, queryRunner);
    if (!referralCode)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found srcReferralCode.`,
      });
    if (referralCode.isDiscarded) return referralCode;
    return await this.updateCode(
      referralCode,
      new UpdateReferralCodeDto({
        referralCodeUUID: referralCode.uuid,
        isDiscarded: true,
      }),
      queryRunner,
    );
  }
  async activateSalesManagerCodeByAdmin(
    params: DiscardCodeDto,
    queryRunner?: QueryRunner,
  ) {
    const { referralCodeUUID } = params;
    const findSrcReferralCode: FindOneOptions<ReferralCodeEntity> = {
      where: {
        uuid: Equal(referralCodeUUID),
      },
    };
    const referralCode = await this.findOne(findSrcReferralCode, queryRunner);
    if (!referralCode)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found srcReferralCode.`,
      });
    return await this.updateCode(
      referralCode,
      new UpdateReferralCodeDto({
        referralCodeUUID: referralCode.uuid,
        isDiscarded: false,
      }),
      queryRunner,
    );
  }
  generateExpiredAt(
    expiredValue: number,
    offset: ReferralCodeExpiredOffsetEnumType,
  ) {
    switch (offset) {
      case 'week':
        return moment.tz(new Date(), 'utc').add(expiredValue, offset).toDate();
      case 'month':
        return moment.tz(new Date(), 'utc').add(expiredValue, offset).toDate();
      case 'year':
        return moment.tz(new Date(), 'utc').add(expiredValue, offset).toDate();
      case 'day':
        return moment.tz(new Date(), 'utc').add(expiredValue, offset).toDate();
      default:
        return moment
          .tz(new Date(), 'utc')
          .add(expiredValue, REFERRAL_CODE_EXPIRED_OFFSET_ENUM.day)
          .toDate();
    }
  }

  async findAllCodes(
    getCodeListDto: GetCodeListDto,
    queryRunner?: QueryRunner,
  ) {
    const { count, page, isSuperAdmin, isUse, keyword } = getCodeListDto;
    if (!isSuperAdmin)
      throw new ForbiddenException({
        message: `${FORBIDDEN_MESSAGE} access not permitted`,
      });
    const pageItemCount = count ? count : DEFAULT_PAGE_ITEM_COUNT;
    const useCondition = this.generateUseCondition(isUse);
    const findManyOptions: FindManyOptions<ReferralCodeEntity> = {
      select: ReferralCodeAllRelationSelect,
      where: keyword
        ? Object.assign(useCondition, { code: Like(`%${keyword}%`) })
        : useCondition,
      skip: GetPageNo(page) * pageItemCount,
      take: pageItemCount,
      relations: {
        issuer: true,
        owner: true,
        registerTongPlaceList: true,
        registerContractorList: true,
      },
      order: {
        createdAt: 'desc',
      },
    };
    const [referralCodeList, totalCount] = await this.findAndCount(
      findManyOptions,
      queryRunner,
    );
    return { referralCodeList, totalCount };
  }
  async findCodesByOwnerUUID(
    getCodeListDto: GetCodeListFromSalesManagerDto,
    ownerUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const {
      count,
      page,
      isUse,
      keyword,
      category,
      referralCodesRegisterContractorService,
      referralCodesRegisterTongPlaceService,
    } = getCodeListDto;
    const pageItemCount = count ? count : DEFAULT_PAGE_ITEM_COUNT;
    const useCondition = this.generateUseCondition(isUse);
    const findOneCodeOptions: FindOneOptions<ReferralCodeEntity> = {
      select: ReferralCodeAllRelationSelect,
      where: keyword
        ? Object.assign(useCondition, {
            ownerUUID: Equal(ownerUUID),
            code: Like(`%${keyword}%`),
          })
        : Object.assign(useCondition, {
            ownerUUID: Equal(ownerUUID),
          }),
      relations: {
        issuer: true,
        owner: true,
      },
      order: {
        createdAt: 'desc',
      },
    };
    const referralCodeEntity = await this.findOne(
      findOneCodeOptions,
      queryRunner,
    );
    if (!referralCodeEntity) return { referralCodeList: [], totalCount: 0 };
    if (category === 'TongPlace' || !category) {
      const findManyRegisterOptions: FindManyOptions<ReferralCodeRegisterTongPlace> =
        {
          select: ReferralCodeRegisterTongPlaceRelationSelect,
          where: {
            referralCodeUUID: referralCodeEntity.uuid,
          },
          skip: GetPageNo(page) * pageItemCount,
          take: pageItemCount,
          relations: {
            referralCode: true,
            tongPlace: {
              owner: true,
            },
          },
        };
      const [referralCodeList, totalCount] =
        await referralCodesRegisterTongPlaceService.findAndCount(
          findManyRegisterOptions,
          queryRunner,
        );
      return { referralCodeList, totalCount };
    }
    const findManyRegisterOptions: FindManyOptions<ReferralCodeRegisterContractor> =
      {
        select: ReferralCodeRegisterContractorRelationSelect,
        where: {
          referralCodeUUID: referralCodeEntity.uuid,
        },
        skip: GetPageNo(page) * pageItemCount,
        take: pageItemCount,
        relations: {
          referralCode: true,
          contractor: {
            owner: true,
          },
        },
      };
    const [referralCodeList, totalCount] =
      await referralCodesRegisterContractorService.findAndCount(
        findManyRegisterOptions,
        queryRunner,
      );
    return { referralCodeList, totalCount };
  }

  findCodeByCodeValue(codeValue: string, queryRunner?: QueryRunner) {
    const code = this.normalizeCode(codeValue);
    const findOneOptions: FindOneOptions<ReferralCodeEntity> = {
      select: ReferralCodeDefaultSelect,
      where: {
        code: Equal(code),
      },
    };
    return this.findOne(findOneOptions, queryRunner);
  }
  findUsableCodeByCodeValue(codeValue: string, queryRunner?: QueryRunner) {
    const code = this.normalizeCode(codeValue);
    const findOneOptions: FindOneOptions<ReferralCodeEntity> = {
      select: ReferralCodeDefaultSelect,
      where: {
        code: Equal(code),
        isDiscarded: Equal(false),
        expiredAt: MoreThan(new Date()),
      },
    };
    return this.findOne(findOneOptions, queryRunner);
  }
  findUsableCodeByCodeUUID(codeUUID: string, queryRunner?: QueryRunner) {
    const findOneOptions: FindOneOptions<ReferralCodeEntity> = {
      select: ReferralCodeDefaultSelect,
      where: {
        uuid: codeUUID,
        isDiscarded: Equal(false),
        expiredAt: MoreThan(new Date()),
      },
    };
    return this.findOne(findOneOptions, queryRunner);
  }
  async registerReferralCodeToAllOrganizations(
    contractorParams: RegisterReferralCodeToContractorInReferralCodesServiceDto,
    tongPlaceParams: RegisterReferralCodeToTongPlaceInReferralCodesServiceDto,
    isNeedValidationParams: boolean,
    queryRunner?: QueryRunner,
  ) {
    const {
      contractorUUID,
      contractorService,
      referralCodesRegisterContractorService,
    } = contractorParams;
    const {
      tongPlaceUUID,
      tongPlaceService,
      referralCodesRegisterTongPlaceService,
    } = tongPlaceParams;
    return await Promise.all([
      this.update(
        { uuid: contractorParams.referralCodeUUID },
        { isRegister: true },
        queryRunner,
      ),
      referralCodesRegisterContractorService.registerCode(
        new RegisterReferralCodeToContractorDto({
          contractorService,
          contractorUUID,
          referralCodeUUID: contractorParams.referralCodeUUID,
          referralCodesService: this,
        }),
        isNeedValidationParams,
        queryRunner,
      ),
      referralCodesRegisterTongPlaceService.registerCode(
        new RegisterReferralCodeToTongPlaceDto({
          tongPlaceService,
          tongPlaceUUID,
          referralCodeUUID: tongPlaceParams.referralCodeUUID,
          referralCodesService: this,
        }),
        isNeedValidationParams,
        queryRunner,
      ),
    ]);
  }
  async checkAndRegisterReferralCodeToTongPlaceByContractorUUID(
    contractorUUID: string,
    tongPlaceUUID: string,
    referralCodesRegisterContractorService: ReferralCodesRegisterContractorService,
    referralCodesRegisterTongPlaceService: ReferralCodesRegisterTongPlaceService,
    tongPlaceService: TongPlacesService,
    queryRunner?: QueryRunner,
  ) {
    const referralCodeRegisterContractor =
      await referralCodesRegisterContractorService.getRegisteredReferralCodeByOrganizationUUID(
        contractorUUID,
        queryRunner,
      );
    if (!referralCodeRegisterContractor) return null;
    return await referralCodesRegisterTongPlaceService.registerCode(
      new RegisterReferralCodeToTongPlaceDto({
        referralCodeUUID: referralCodeRegisterContractor.referralCodeUUID,
        referralCodesService: this,
        tongPlaceService,
        tongPlaceUUID,
      }),
      false,
      queryRunner,
    );
  }

  async findCodesByOwnerUUIDList(
    ownerUUIDList: Array<string>,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<ReferralCodeEntity> = {
      select: ReferralCodeDefaultSelect,
      where: {
        ownerUUID: In(ownerUUIDList),
      },
      order: {
        createdAt: 'desc',
      },
    };
    return await this.find(findManyOptions, queryRunner);
  }

  async removeSalesManagerCodeByAdmin(
    paramsDto: RemoveCodeDto,
    queryRunner?: QueryRunner,
  ) {
    const criteria: FindOptionsWhere<ReferralCodeEntity> = {
      uuid: Equal(paramsDto.referralCodeUUID),
    };
    const { affected } = await this.delete(criteria, queryRunner);
    return affected === 1;
  }

  async findOneByOwnerUUID(ownerUUID: string, queryRunner?: QueryRunner) {
    const findOneOptions: FindOneOptions<ReferralCodeEntity> = {
      select: ReferralCodeDefaultSelect,
      where: {
        ownerUUID: Equal(ownerUUID),
      },
    };
    return this.findOne(findOneOptions, queryRunner);
  }

  async getRegisterCodeCountByReferralCodeUUID(
    referralCodeUUID: string,
    referralCodesRegisterContractorService: ReferralCodesRegisterContractorService,
    referralCodesRegisterTongPlaceService: ReferralCodesRegisterTongPlaceService,
    queryRunner?: QueryRunner,
  ) {
    const [registerContractorTotalCount, registerTongPlaceTotalCount] =
      await Promise.all([
        referralCodesRegisterContractorService.countByReferralCodeUUID(
          referralCodeUUID,
          queryRunner,
        ),
        referralCodesRegisterTongPlaceService.countByReferralCodeUUID(
          referralCodeUUID,
          queryRunner,
        ),
      ]);
    return [registerContractorTotalCount, registerTongPlaceTotalCount];
  }

  private generateUseCondition(
    isUse: boolean | undefined | null,
  ):
    | FindOptionsWhere<ReferralCodeEntity>
    | FindOptionsWhere<ReferralCodeEntity>[] {
    if (isUse === undefined || isUse === null) return {};
    return isUse
      ? {
          isRegister: Equal(true),
          createdAt: LessThanOrEqual(new Date()),
        }
      : {
          isRegister: Equal(false),
          createdAt: LessThanOrEqual(new Date()),
        };
  }

  private normalizeCode(code: string) {
    return code.toString().normalize('NFC');
  }
}
