import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CONTRACTORS_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Contractor } from './entities/contractor.entity';
import {
  FindManyOptions,
  FindOptionsSelect,
  In,
  Like,
  QueryRunner,
  Repository,
} from 'typeorm';
import { CreateContractorDto } from './dto/create-contractor.dto';
import { User } from '../users/entities/user.entity';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { FindContractorDto } from './dto/find-contractor.dto';
import {
  ContractorDefaultSelect,
  ContractorSetRequestBusinessRegisterNumberImgSelect,
} from './constants/contractor.default-select';
import { GetContractorQueryDto } from './dto/getContractorByKeywordQuery.dto';
import { ChangeAllowStateBodyDto } from '../tong-places/dto/change-allow-state.dto';
import {
  ModifyLogoImageToContractorParamDto,
  RemoveLogoImageToContractorDto,
  SetRequestBusinessRegisterNumberImageToContractorDto,
  UploadLogoImageToContractorDto,
} from './dto/upload-files-contractor.dto';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { UpdateContractorDto } from './dto/update-contractor.dto';
import {
  ContractorDocument,
  ContractorSchema,
} from './schemas/contractor.schema';
import { ClientSession, Model } from 'mongoose';
import { isNumber } from 'class-validator';
import { findUser } from '../../utils/findRelations/find-user';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { SearchContractorByKeywordConditionBuilder } from './utils/searchContractorByKeywordConditionBuilder';
import { GetPageNo } from '../../utils/PageNationUtils';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import {
  ContractorWithOwnerSelect,
  ContractorWithOwnerWithProfileSelect,
} from './constants/contractor.relation-select';
import { FindTongPlaceOrContractorBackOfficeQueryDto } from '../tong-places/dto/find-tong-place-back-office.dto';
import { ChangeTongPlaceTransactionAllowStateBodyDto } from '../create-tong-places-transaction/dto/update-create-tong-place-transaction.dto';
import { DeepPartial } from 'typeorm/common/DeepPartial';

@Injectable()
export class ContractorsService {
  constructor(
    @Inject(ContractorSchema.getModelInjectName())
    private contractorModel: Model<ContractorDocument>,
    @Inject(CONTRACTORS_REPOSITORY)
    private contractorsRepository: Repository<Contractor>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
  ) {}
  find(
    findManyOptions: FindManyOptions<Contractor>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(Contractor, findManyOptions);
    return this.contractorsRepository.find(findManyOptions);
  }
  findOne(
    findOneOptions: FindOneOptions<Contractor>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(Contractor, findOneOptions);
    return this.contractorsRepository.findOne(findOneOptions);
  }
  save(
    params: DeepPartial<Contractor> | DeepPartial<Contractor>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.save(Contractor, params);
      return queryRunner.manager.save(Contractor, params);
    }
    if (Array.isArray(params)) return this.contractorsRepository.save(params);
    return this.contractorsRepository.save(params);
  }
  async createContractor(
    params: CreateContractorDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ): Promise<Contractor> {
    const owner = await findUser(
      params.ownerUUID,
      this.usersRepository,
      queryRunner,
    );
    if (queryRunner) {
      const contractor = queryRunner.manager.create(Contractor);
      Object.entries(params.body).forEach(([key, value]) => {
        contractor[key] = value;
      });
      contractor.owner = owner;
      try {
        const savedContractor = await queryRunner.manager.save(
          Contractor,
          contractor,
        );
        await this.createContractorInMongo(params, savedContractor, session);
      } catch (e) {
        if (e.code === 'ER_DUP_ENTRY')
          throw new ConflictException({
            message: `${CONFLICT_RESPONSE_MESSAGE} create contractor.`,
          });
        throw e;
      }
      delete contractor.owner;
      return contractor;
    } else {
      const contractor = this.contractorsRepository.create();
      Object.entries(params.body).forEach(([key, value]) => {
        contractor[key] = value;
      });
      contractor.owner = owner;
      try {
        const savedContractor = await contractor.save();
        await this.createContractorInMongo(params, savedContractor, session);
      } catch (e) {
        if (e.code === 'ER_DUP_ENTRY')
          throw new ConflictException({
            message: `${CONFLICT_RESPONSE_MESSAGE} create contractor.`,
          });
        throw e;
      }
      delete contractor.owner;
      return contractor;
    }
  }

  async createContractorInMongo(
    params: CreateContractorDto,
    contractorEntity: Contractor,
    session?: ClientSession,
  ) {
    const contractor = new this.contractorModel();
    try {
      contractor.uuid = contractorEntity.uuid;
      contractor.name = contractorEntity.name;
      if (isNumber(params.body.longitude) && isNumber(params.body.latitude)) {
        contractor.contractorCoordinated = {
          type: 'Point',
          coordinates: [params.body.longitude, params.body.latitude],
        };
      }
      await contractor.save({ session });
    } catch (e) {
      if (e.code === 11000)
        throw new ConflictException({
          message: `${CONFLICT_RESPONSE_MESSAGE} create contractor.`,
        });
      throw e;
    }
    return contractor;
  }

  async findContractor(
    params: FindContractorDto,
    queryRunner?: QueryRunner,
  ): Promise<Contractor> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'contractorUUID') where['uuid'] = value;
      else where[key] = value;
    });
    const findOneOption: FindOneOptions<Contractor> = {
      select: ContractorDefaultSelect,
      where,
    };
    if (queryRunner) {
      const contractor = await queryRunner.manager.findOne<Contractor>(
        Contractor,
        findOneOption,
      );
      if (!contractor) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        });
      }
      return contractor;
    } else {
      const contractor = await this.contractorsRepository.findOne(
        findOneOption,
      );
      if (!contractor) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        });
      }
      return contractor;
    }
  }
  async findContractorWithOwner(
    params: FindContractorDto,
    queryRunner?: QueryRunner,
  ): Promise<Contractor> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'contractorUUID') where['uuid'] = value;
      else where[key] = value;
    });
    const findOneOption: FindOneOptions<Contractor> = {
      select: ContractorWithOwnerSelect,
      where,
      relations: {
        owner: true,
      },
    };
    if (queryRunner) {
      const contractor = await queryRunner.manager.findOne<Contractor>(
        Contractor,
        findOneOption,
      );
      if (!contractor) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        });
      }
      return contractor;
    } else {
      const contractor = await this.contractorsRepository.findOne(
        findOneOption,
      );
      if (!contractor) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        });
      }
      return contractor;
    }
  }
  async findContractorWithOwnerProfile(
    params: FindContractorDto,
    queryRunner?: QueryRunner,
  ): Promise<Contractor> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'contractorUUID') where['uuid'] = value;
      else where[key] = value;
    });
    const findOneOption: FindOneOptions<Contractor> = {
      select: ContractorWithOwnerWithProfileSelect,
      where,
      relations: {
        owner: {
          profile: true,
        },
      },
    };
    if (queryRunner) {
      const contractor = await queryRunner.manager.findOne<Contractor>(
        Contractor,
        findOneOption,
      );
      if (!contractor) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        });
      }
      return contractor;
    } else {
      const contractor = await this.contractorsRepository.findOne(
        findOneOption,
      );
      if (!contractor) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        });
      }
      return contractor;
    }
  }

  async getContractorWithTongPlaceUUID(
    params: FindTongPlaceDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOption: FindOneOptions<Contractor> = {
      select: ContractorDefaultSelect,
      where: {
        tongPlaceList: {
          uuid: In([params.tongPlaceUUID]),
        },
      },
    };
    if (queryRunner) {
      const contractor = await queryRunner.manager.findOne<Contractor>(
        Contractor,
        findOneOption,
      );
      if (!contractor) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        });
      }
      return contractor;
    } else {
      const contractor = await this.contractorsRepository.findOne(
        findOneOption,
      );
      if (!contractor) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        });
      }
      return contractor;
    }
  }

  async changeAllowState(
    params:
      | ChangeAllowStateBodyDto
      | ChangeTongPlaceTransactionAllowStateBodyDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<Contractor> = {
      select: ContractorDefaultSelect,
      where: { uuid: params.contractorUUID },
    };
    const contractor = await this.findOne(findOneOptions, queryRunner);
    if (!contractor) {
      throw new BadRequestException({
        message: `${BadRequestException} Not exist Contractor`,
      });
    }
    contractor.allowState = params.allowState;

    await this.save(contractor, queryRunner);
    return contractor;
    // if (queryRunner) {
    //   const contractor = await queryRunner.manager.findOne(Contractor, {
    //     select: ContractorDefaultSelect,
    //     where: { uuid: params.contractorUUID },
    //   });
    //   if (!contractor) {
    //     throw new BadRequestException({
    //       message: `${BadRequestException} Not exist Contractor`,
    //     });
    //   }
    //   contractor.allowState = params.allowState;
    //   await queryRunner.manager.save(Contractor, contractor);
    //   return contractor;
    // }
    // const contractor = await this.contractorsRepository.findOne({
    //   select: ContractorDefaultSelect,
    //   where: { uuid: params.contractorUUID },
    // });
    // if (!contractor) {
    //   throw new BadRequestException({
    //     message: `${BadRequestException} Not exist Contractor`,
    //   });
    // }
    // contractor.allowState = params.allowState;
    // await contractor.save();
    // return contractor;
  }

  async updateLogoImage(
    params: ModifyLogoImageToContractorParamDto,
    queryRunner?: QueryRunner,
  ): Promise<Contractor> {
    const findOneOptions: FindOneOptions = {
      select: ContractorDefaultSelect,
      where: {
        uuid: params.contractorUUID,
      },
    };
    if (queryRunner) {
      const contractor = await queryRunner.manager.findOne(
        Contractor,
        findOneOptions,
      );
      if (!contractor)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} Not found contractor`,
        });
      if (params instanceof UploadLogoImageToContractorDto) {
        contractor.logoImg = params.logoImg;
      } else if (params instanceof RemoveLogoImageToContractorDto) {
        contractor.logoImg = null;
      } else return contractor;
      await queryRunner.manager.save(Contractor, contractor);
      return contractor;
    }
    const contractor = await this.contractorsRepository.findOne(findOneOptions);
    if (!contractor)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Not found contractor`,
      });
    if (params instanceof UploadLogoImageToContractorDto) {
      contractor.logoImg = params.logoImg;
    } else if (params instanceof RemoveLogoImageToContractorDto) {
      contractor.logoImg = null;
    } else return contractor;
    await this.contractorsRepository.save(contractor);
    return contractor;
  }

  async updateContractor(
    params: UpdateContractorDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ): Promise<Contractor> {
    const findContractorParams = new FindContractorDto();
    findContractorParams.contractorUUID = params.contractorUUID;
    const contractor = await this.findContractor(
      findContractorParams,
      queryRunner,
    );
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key.includes('UUID')) return;
        contractor[key] = value;
      }
    });
    if (queryRunner) {
      const updatedContractor = await queryRunner.manager.save(
        Contractor,
        contractor,
      );
      await this.upsertContractorInMongo(updatedContractor, session);
      return updatedContractor;
    } else {
      const updatedContractor = await this.contractorsRepository.save(
        contractor,
      );
      await this.upsertContractorInMongo(updatedContractor, session);
      return updatedContractor;
    }
  }

  async upsertContractorInMongo(
    contractor: Contractor,
    session?: ClientSession,
  ): Promise<ContractorDocument> {
    const contractorDocument = await this.contractorModel.findOne(
      {
        uuid: contractor.uuid,
      },
      {},
      { session },
    );
    const contractorModelParams = {
      uuid: contractor.uuid,
      name: contractor.name,
    };
    if (isNumber(contractor.longitude) && isNumber(contractor.latitude)) {
      contractorModelParams['contractorCoordinated'] = {
        type: 'Point',
        coordinates: [contractor.longitude, contractor.latitude],
      };
    }
    if (!contractorDocument) {
      const contractorDocument = new this.contractorModel(
        contractorModelParams,
      );
      try {
        await contractorDocument.save({ session });
      } catch (e) {
        if (e.code === 11000)
          throw new ConflictException({
            message: `${CONFLICT_RESPONSE_MESSAGE} create Contractor.`,
          });
        throw e;
      }
      return contractorDocument;
    }
    if (!(isNumber(contractor.longitude) && isNumber(contractor.latitude))) {
      contractorDocument.contractorCoordinated = undefined;
    }
    Object.assign(contractorDocument, contractorModelParams);
    await contractorDocument.save({ session });
    return contractorDocument;
  }

  async findOneContractorInMongo(
    params: FindContractorDto,
    session?: ClientSession,
  ): Promise<ContractorDocument> {
    const contractorDocument = await this.contractorModel.findOne(
      {
        uuid: params.contractorUUID,
      },
      {},
      { session },
    );
    if (!contractorDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found contractor document`,
      });
    return contractorDocument;
  }

  async setRequestBusinessRegisterNumberImg(
    params: SetRequestBusinessRegisterNumberImageToContractorDto,
    queryRunner?: QueryRunner,
  ): Promise<Contractor> {
    const findOneOptions: FindOneOptions = {
      select: ContractorSetRequestBusinessRegisterNumberImgSelect,
      where: {
        uuid: params.contractorUUID,
      },
    };
    if (queryRunner) {
      const contractor = await queryRunner.manager.findOne<Contractor>(
        Contractor,
        findOneOptions,
      );
      if (!contractor)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} Not found contractor`,
        });
      contractor.requestBusinessRegisterNumberImg =
        params.requestBusinessRegisterNumberImg;
      await queryRunner.manager.save(Contractor, contractor);
      return contractor;
    }
    const contractor = await this.contractorsRepository.findOne(findOneOptions);
    if (!contractor)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Not found contractor`,
      });
    contractor.requestBusinessRegisterNumberImg =
      params.requestBusinessRegisterNumberImg;
    await this.contractorsRepository.save(contractor);
    return contractor;
  }

  async getContractor(
    query: GetContractorQueryDto,
    select?: FindOptionsSelect<Contractor>,
  ) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder = new SearchContractorByKeywordConditionBuilder();
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    if (query.allowState) {
      whereBuilder.setAllowState(query.allowState);
    }
    const where = whereBuilder.build();
    const [contractor, count] = await this.contractorsRepository.findAndCount({
      select: select ? select : ContractorDefaultSelect,
      where,
      skip: GetPageNo(query.page) * pageItemCount,
      take: pageItemCount,
    });
    return { contractor, count };
  }

  async findContractorListForBackOfficeAdmin(
    params: FindTongPlaceOrContractorBackOfficeQueryDto,
    queryRunner?: QueryRunner,
  ) {
    const whereConditions = [];
    const take = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    const skip = GetPageNo(params.page) * take;
    if (params.allowState) {
      whereConditions.push([
        {
          name: Like(`%${params.keyword ? params.keyword : ''}%`),
          allowState: params.allowState,
        },
        {
          tel: Like(`%${params.keyword ? params.keyword : ''}%`),
          allowState: params.allowState,
        },
        {
          phone: Like(`%${params.keyword ? params.keyword : ''}%`),
          allowState: params.allowState,
        },
      ]);
    } else {
      whereConditions.push([
        {
          name: Like(`%${params.keyword ? params.keyword : ''}%`),
        },
        {
          tel: Like(`%${params.keyword ? params.keyword : ''}%`),
        },
        {
          phone: Like(`%${params.keyword ? params.keyword : ''}%`),
        },
      ]);
    }
    const findManyOptions: FindManyOptions<Contractor> = {
      select: ContractorWithOwnerWithProfileSelect,
      where: whereConditions,
      skip,
      take,
      relations: {
        owner: {
          profile: true,
        },
      },
      order: { createdAt: 'DESC' },
    };
    if (queryRunner) {
      const [contractorList, totalCount] =
        await queryRunner.manager.findAndCount(Contractor, findManyOptions);
      return { contractorList, totalCount };
    }
    const [contractorList, totalCount] =
      await this.contractorsRepository.findAndCount(findManyOptions);
    return { contractorList, totalCount };
  }
}
