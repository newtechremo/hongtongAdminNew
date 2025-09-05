import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CONTRACTORS_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Equal, QueryRunner, Repository } from 'typeorm';
import { PartnerCompany } from './entities/partner-company.entity';
import { FindPartnerCompanyDto } from './dto/find-partner-company.dto';
import { PartnerCompanyDefaultSelect } from './constants/partner-company.default-select';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { CreatePartnerCompanyDto } from './dto/create-partner-company.dto';
import { User } from '../users/entities/user.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { removePrefix } from '../../utils/removePrefix';
import { GetPartnerCompanyQueryDto } from './dto/getPartnerCompanyByKeywordQuery.dto';
import { SearchPartnerCompanyByKeywordConditionBuilder } from './utils/searchPartnerCompanyByKeywordConditionBuilder';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { GetPageNo } from '../../utils/PageNationUtils';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import {
  PartnerCompanyWithContractorSelect,
  PartnerCompanyWithTeamListSelect,
} from './constants/partner-company.relation-select';
import {
  UpdatePartnerCompanyDto,
  UpdatePartnerCompanyNameDto,
} from './dto/update-partner-company.dto';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from './schemas/partner-company.schema';
import { ClientSession, Model } from 'mongoose';
import { isNumber } from 'class-validator';
import { findUser } from '../../utils/findRelations/find-user';
import { findContractor } from '../../utils/findRelations/find-contractor';

@Injectable()
export class PartnerCompaniesService {
  constructor(
    @Inject(PartnerCompanySchema.getModelInjectName())
    private readonly partnerCompanyModel: Model<PartnerCompanyDocument>,
    @Inject(PARTNER_COMPANIES_REPOSITORY)
    private partnerCompaniesRepository: Repository<PartnerCompany>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(CONTRACTORS_REPOSITORY)
    private contractorsRepository: Repository<Contractor>,
  ) {}

  async createPartnerCompany(
    params: CreatePartnerCompanyDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ): Promise<PartnerCompany> {
    const owner = await findUser(
      params.ownerUUID,
      this.usersRepository,
      queryRunner,
    );
    let contractor: Contractor;
    if (params.body.contractorUUID) {
      contractor = await findContractor(
        params.body.contractorUUID,
        this.contractorsRepository,
        queryRunner,
      );
    }
    if (queryRunner) {
      const partnerCompany = queryRunner.manager.create(PartnerCompany);
      Object.entries(params.body).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        partnerCompany[key] = value;
      });
      partnerCompany.owner = owner;
      if (params.body.contractorUUID)
        partnerCompany.contractor = Promise.resolve(contractor);
      try {
        const savedPartnerCompany = await queryRunner.manager.save(
          PartnerCompany,
          partnerCompany,
        );
        await this.createPartnerCompanyInMongo(
          params,
          savedPartnerCompany,
          session,
        );
      } catch (e) {
        if (e.code === 'ER_DUP_ENTRY')
          throw new ConflictException({
            message: `${CONFLICT_RESPONSE_MESSAGE} create partner company.`,
          });
        throw e;
      }
      delete partnerCompany.owner;
      const result = (await removePrefix(partnerCompany)) as PartnerCompany;
      return result;
    } else {
      const partnerCompany = this.partnerCompaniesRepository.create();
      Object.entries(params.body).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        partnerCompany[key] = value;
      });
      partnerCompany.owner = owner;
      if (params.body.contractorUUID)
        partnerCompany.contractor = Promise.resolve(contractor);
      try {
        const savedPartnerCompany = await partnerCompany.save();
        await this.createPartnerCompanyInMongo(
          params,
          savedPartnerCompany,
          session,
        );
      } catch (e) {
        if (e.code === 'ER_DUP_ENTRY')
          throw new ConflictException({
            message: `${CONFLICT_RESPONSE_MESSAGE} create partner company.`,
          });
        throw e;
      }
      delete partnerCompany.owner;
      const result = (await removePrefix(partnerCompany)) as PartnerCompany;
      return result;
    }
  }

  async createPartnerCompanyInMongo(
    params: CreatePartnerCompanyDto,
    partnerCompanyEntity: PartnerCompany,
    session?: ClientSession,
  ) {
    const partnerCompany = new this.partnerCompanyModel();
    try {
      partnerCompany.uuid = partnerCompanyEntity.uuid;
      partnerCompany.name = partnerCompanyEntity.name;
      if (isNumber(params.body.longitude) && isNumber(params.body.latitude)) {
        partnerCompany.partnerCompanyCoordinated = {
          type: 'Point',
          coordinates: [params.body.longitude, params.body.latitude],
        };
      }
      await partnerCompany.save({ session });
    } catch (e) {
      if (e.code === 11000)
        throw new ConflictException({
          message: `${CONFLICT_RESPONSE_MESSAGE} create PartnerCompany.`,
        });
      throw e;
    }
    return partnerCompany;
  }

  async findPartnerCompany(
    params: FindPartnerCompanyDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompany> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'partnerCompanyUUID') where['uuid'] = value;
      else where[key] = value;
    });
    const findOneOption: FindOneOptions<PartnerCompany> = {
      select: PartnerCompanyDefaultSelect,
      where,
    };
    if (queryRunner) {
      const partnerCompany = await queryRunner.manager.findOne<PartnerCompany>(
        PartnerCompany,
        findOneOption,
      );
      if (!partnerCompany) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
        });
      }
      return partnerCompany;
    } else {
      const partnerCompany = await this.partnerCompaniesRepository.findOne(
        findOneOption,
      );
      if (!partnerCompany) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
        });
      }
      return partnerCompany;
    }
  }

  async findPartnerCompanyRelationContractor(
    partnerCompanyUUID: string,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompany> {
    const findOneOptions: FindOneOptions<PartnerCompany> = {
      select: PartnerCompanyWithContractorSelect,
      where: {
        uuid: Equal(partnerCompanyUUID),
      },
      relations: {
        contractor: true,
      },
    };
    if (queryRunner) {
      const partnerCompany = await queryRunner.manager.findOne<PartnerCompany>(
        PartnerCompany,
        findOneOptions,
      );
      if (!partnerCompany) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
        });
      }
      return partnerCompany;
    } else {
      const partnerCompany = await this.partnerCompaniesRepository.findOne(
        findOneOptions,
      );
      if (!partnerCompany) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
        });
      }
      return partnerCompany;
    }
  }

  async getPartnerCompanyWithTongPlaceUUIDWithContractorUUID(
    query: GetPartnerCompanyQueryDto,
  ) {
    if (!query.tongPlaceUUID && !query.contractorUUID)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid Query Parameter. Query Parameter must be have one of [contractorUUID, tongPlaceUUID]`,
      });
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder = new SearchPartnerCompanyByKeywordConditionBuilder();
    if (query.tongPlaceUUID) {
      whereBuilder.setTongPlaceCondition(query.tongPlaceUUID);
      if (query.keyword) {
        whereBuilder.setKeywordFilterCondition(query.keyword);
      }
    } else {
      whereBuilder.setContractorCondition(query.contractorUUID);
      if (query.keyword) {
        whereBuilder.setKeywordFilterCondition(query.keyword);
      }
    }
    const where = whereBuilder.build();
    const [partnerCompany, count] =
      await this.partnerCompaniesRepository.findAndCount({
        select: PartnerCompanyWithTeamListSelect,
        where,
        skip: GetPageNo(query.page) * pageItemCount,
        take: pageItemCount,
        relations: {
          partnerCompanyTeamList: {
            team: true,
          },
        },
        loadEagerRelations: true,
        order: {
          name: 'ASC',
        },
      });
    return {
      partnerCompany,
      count,
    };
  }

  async softRemovePartnerCompany(params: any, queryRunner?: QueryRunner) {
    const partnerCompany = await this.findPartnerCompany(
      {
        partnerCompanyUUID: params.partnerCompanyUUID,
      },
      queryRunner,
    );
    if (queryRunner) {
      const softRemovedPartnerCompany = await queryRunner.manager.softRemove(
        PartnerCompany,
        partnerCompany,
      );
      return { softRemovedPartnerCompany };
    }
    const softRemovedPartnerCompany =
      await this.partnerCompaniesRepository.softRemove(partnerCompany);
    return { softRemovedPartnerCompany };
  }

  async updatePartnerCompanyName(
    params: UpdatePartnerCompanyNameDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const partnerCompany = await this.findPartnerCompany(
      {
        partnerCompanyUUID: params.partnerCompanyUUID,
      },
      queryRunner,
    );
    partnerCompany.name = params.body.name;
    if (queryRunner) {
      const modifiedPartnerCompany = await queryRunner.manager.save(
        PartnerCompany,
        partnerCompany,
      );
      await this.upsertPartnerCompanyInMongo(modifiedPartnerCompany, session);
      return { partnerCompany: modifiedPartnerCompany };
    }
    const modifiedPartnerCompany = await this.partnerCompaniesRepository.save(
      partnerCompany,
    );
    await this.upsertPartnerCompanyInMongo(modifiedPartnerCompany, session);
    return { partnerCompany: modifiedPartnerCompany };
  }

  async updatePartnerCompany(
    params: UpdatePartnerCompanyDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ): Promise<PartnerCompany> {
    const findPartnerCompanyParams = new FindPartnerCompanyDto();
    findPartnerCompanyParams.partnerCompanyUUID = params.partnerCompanyUUID;
    const partnerCompany = await this.findPartnerCompany(
      findPartnerCompanyParams,
      queryRunner,
    );
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key.includes('UUID')) return;
        partnerCompany[key] = value;
      }
    });
    if (queryRunner) {
      const updatedPartnerCompany = await queryRunner.manager.save(
        PartnerCompany,
        partnerCompany,
      );
      await this.upsertPartnerCompanyInMongo(updatedPartnerCompany, session);
      return updatedPartnerCompany;
    } else {
      const updatedPartnerCompany = await this.partnerCompaniesRepository.save(
        partnerCompany,
      );
      await this.upsertPartnerCompanyInMongo(updatedPartnerCompany, session);
      return updatedPartnerCompany;
    }
  }

  async upsertPartnerCompanyInMongo(
    partnerCompany: PartnerCompany,
    session?: ClientSession,
  ): Promise<PartnerCompanyDocument> {
    const partnerCompanyDocument = await this.partnerCompanyModel.findOne(
      {
        uuid: partnerCompany.uuid,
      },
      {},
      { session },
    );
    const partnerCompanyModelParams = {
      uuid: partnerCompany.uuid,
      name: partnerCompany.name,
    };
    if (
      isNumber(partnerCompany.longitude) &&
      isNumber(partnerCompany.latitude)
    ) {
      partnerCompanyModelParams['partnerCompanyCoordinated'] = {
        type: 'Point',
        coordinates: [partnerCompany.longitude, partnerCompany.latitude],
      };
    }
    if (!partnerCompanyDocument) {
      const partnerCompanyDocument = new this.partnerCompanyModel(
        partnerCompanyModelParams,
      );
      try {
        await partnerCompanyDocument.save({ session });
      } catch (e) {
        if (e.code === 11000)
          throw new ConflictException({
            message: `${CONFLICT_RESPONSE_MESSAGE} create Contractor.`,
          });
        throw e;
      }
      return partnerCompanyDocument;
    }
    if (
      !(isNumber(partnerCompany.longitude) && isNumber(partnerCompany.latitude))
    ) {
      partnerCompanyDocument.partnerCompanyCoordinated = undefined;
    }
    Object.assign(partnerCompanyDocument, partnerCompanyModelParams);
    await partnerCompanyDocument.save({ session });
    return partnerCompanyDocument;
  }

  async findOnePartnerCompanyInMongo(
    params: FindPartnerCompanyDto,
    session?: ClientSession,
  ) {
    const partnerCompanyDocument = await this.partnerCompanyModel
      .findOne({ uuid: params.partnerCompanyUUID }, {}, { session })
      .exec();
    if (!partnerCompanyDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Not found partnerCompany document`,
      });
    return partnerCompanyDocument;
  }
}
