import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  CONTRACTORS_REPOSITORY,
  CREATE_TONG_PLACES_TRANSACTION_REPOSITORY,
  DATA_SOURCE,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import {
  DataSource,
  FindManyOptions,
  FindOneOptions,
  QueryRunner,
  Repository,
} from 'typeorm';
import { User } from '../users/entities/user.entity';
import { CreateTongPlacesTransactionEntity } from './entities/create-tong-places-transaction.entity';
import { RemoLogger } from '../../logger/RemoLogger';
import { CreateTongPlacesTransactionDefaultSelect } from './constants/create-tong-places-transaction.default-select';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { CreateCreateTongPlaceTransactionDto } from './dto/create-create-tong-place-transaction.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import { findContractor } from '../../utils/findRelations/find-contractor';
import { findUser } from '../../utils/findRelations/find-user';
import { SearchCreateTongPlaceTransactionQueryDto } from './dto/search-create-tong-place-transaction.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { SearchCreateTongPlacesTransactionByKeywordConditionBuilder } from './utils/searchCreateTongPlacesTransactionBykeywordConditionBuilder';
import { GetPageNo } from '../../utils/PageNationUtils';
import { FindCreateTongPlaceTransactionDto } from './dto/find-create-tong-place-transaction.dto';
import { UpdateCreateTongPlaceTransactionDto } from './dto/update-create-tong-place-transaction.dto';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { CreateTongPlaceBodyDto } from '../tong-places/dto/create-tong-place.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';

@Injectable()
export class CreateTongPlacesTransactionService {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    @Inject(CREATE_TONG_PLACES_TRANSACTION_REPOSITORY)
    private createTongPlacesTransactionEntityRepository: Repository<CreateTongPlacesTransactionEntity>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(CONTRACTORS_REPOSITORY)
    private contractorsRepository: Repository<Contractor>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
    private readonly logger: RemoLogger,
  ) {}

  async createTongPlaceTransaction(
    params: CreateCreateTongPlaceTransactionDto,
    queryRunner?: QueryRunner,
  ): Promise<CreateTongPlacesTransactionEntity> {
    const contractor = await findContractor(
      params.contractorUUID,
      this.contractorsRepository,
      queryRunner,
    );
    const requester = await findUser(
      params.requesterUUID,
      this.usersRepository,
      queryRunner,
    );
    params.createParams = instanceToPlain(params.createParams);
    if (queryRunner) {
      const createTongPlaceTransaction = queryRunner.manager.create(
        CreateTongPlacesTransactionEntity,
      );
      createTongPlaceTransaction.createParams = params.createParams;
      createTongPlaceTransaction.contractorUUID = params.contractorUUID;
      createTongPlaceTransaction.requesterUUID = params.requesterUUID;
      createTongPlaceTransaction.contractor = contractor;
      createTongPlaceTransaction.requester = requester;
      await queryRunner.manager.save(
        CreateTongPlacesTransactionEntity,
        createTongPlaceTransaction,
      );
      delete createTongPlaceTransaction.contractor;
      delete createTongPlaceTransaction.requester;
      return createTongPlaceTransaction;
    } else {
      const createTongPlaceTransaction =
        this.createTongPlacesTransactionEntityRepository.create();
      createTongPlaceTransaction.createParams = params.createParams;
      createTongPlaceTransaction.contractorUUID = params.contractorUUID;
      createTongPlaceTransaction.requesterUUID = params.requesterUUID;
      createTongPlaceTransaction.contractor = contractor;
      createTongPlaceTransaction.requester = requester;
      await this.createTongPlacesTransactionEntityRepository.save(
        createTongPlaceTransaction,
      );
      delete createTongPlaceTransaction.contractor;
      delete createTongPlaceTransaction.requester;
      return createTongPlaceTransaction;
    }
  }

  async findOneCreateTongPlaceTransaction(
    params: FindCreateTongPlaceTransactionDto,
    queryRunner?: QueryRunner,
  ): Promise<CreateTongPlacesTransactionEntity> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'tongPlaceTransactionUUID') where['uuid'] = value;
        else where[key] = value;
      }
    });
    const findOneOption: FindOneOptions<CreateTongPlacesTransactionEntity> = {
      select: CreateTongPlacesTransactionDefaultSelect,
      where,
    };
    if (queryRunner) {
      const createTongPlaceTransaction =
        await queryRunner.manager.findOne<CreateTongPlacesTransactionEntity>(
          CreateTongPlacesTransactionEntity,
          findOneOption,
        );
      return createTongPlaceTransaction;
    } else {
      const createTongPlaceTransaction =
        await this.createTongPlacesTransactionEntityRepository.findOne(
          findOneOption,
        );
      return createTongPlaceTransaction;
    }
  }

  async findCreateTongPlaceTransaction(
    params: FindCreateTongPlaceTransactionDto,
    queryRunner?: QueryRunner,
  ): Promise<CreateTongPlacesTransactionEntity[]> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'tongPlaceTransactionUUID') where['uuid'] = value;
        else where[key] = value;
      }
    });
    const findManyOption: FindManyOptions<CreateTongPlacesTransactionEntity> = {
      select: CreateTongPlacesTransactionDefaultSelect,
      where,
    };
    if (queryRunner) {
      const createTongPlaceTransaction =
        await queryRunner.manager.find<CreateTongPlacesTransactionEntity>(
          CreateTongPlacesTransactionEntity,
          findManyOption,
        );
      return createTongPlaceTransaction;
    } else {
      const createTongPlaceTransaction =
        await this.createTongPlacesTransactionEntityRepository.find(
          findManyOption,
        );
      return createTongPlaceTransaction;
    }
  }

  async updateCreateTongPlaceTransaction(
    createTongPlaceTransaction: CreateTongPlacesTransactionEntity,
    params: UpdateCreateTongPlaceTransactionDto,
    queryRunner?: QueryRunner,
  ): Promise<CreateTongPlacesTransactionEntity> {
    if (!createTongPlaceTransaction) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} create tong place transaction.`,
      });
    }
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key.includes('UUID')) return;
        createTongPlaceTransaction[key] = value;
      }
    });
    if (params.reviewerUUID) {
      const reviewer = await findUser(
        params.reviewerUUID,
        this.usersRepository,
        queryRunner,
      );
      createTongPlaceTransaction.reviewerUUID = params.reviewerUUID;
      createTongPlaceTransaction.reviewer = reviewer;
    }
    if (queryRunner) {
      const updatedCreateTongPlaceTransaction =
        await queryRunner.manager.update(
          CreateTongPlacesTransactionEntity,
          { uuid: createTongPlaceTransaction.uuid },
          createTongPlaceTransaction,
        );
      delete createTongPlaceTransaction.reviewer;
      return createTongPlaceTransaction;
    } else {
      const updatedCreateTongPlaceTransaction =
        await this.createTongPlacesTransactionEntityRepository.update(
          { uuid: createTongPlaceTransaction.uuid },
          createTongPlaceTransaction,
        );
      delete createTongPlaceTransaction.reviewer;
      return createTongPlaceTransaction;
    }
  }

  async updateCreateTongPlaceTransactionImg(
    createTongPlaceTransaction: CreateTongPlacesTransactionEntity,
    placeImg?: string,
    businessRegisterNumberImg?: string,
    queryRunner?: QueryRunner,
  ): Promise<CreateTongPlacesTransactionEntity> {
    if (!createTongPlaceTransaction) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} create tong place transaction.`,
      });
    }
    const createParams = plainToInstance(
      CreateTongPlaceBodyDto,
      createTongPlaceTransaction.createParams,
    );
    createParams.placeImg = placeImg;
    createParams.businessRegisterNumberImg = businessRegisterNumberImg;
    const updateCreateParams = instanceToPlain(createParams) as any;
    createTongPlaceTransaction.createParams = updateCreateParams;
    if (queryRunner) {
      const updatedCreateTongPlaceTransaction =
        await queryRunner.manager.update(
          CreateTongPlacesTransactionEntity,
          { uuid: createTongPlaceTransaction.uuid },
          createTongPlaceTransaction,
        );
      return createTongPlaceTransaction;
    } else {
      const updatedCreateTongPlaceTransaction =
        await this.createTongPlacesTransactionEntityRepository.update(
          { uuid: createTongPlaceTransaction.uuid },
          createTongPlaceTransaction,
        );
      return createTongPlaceTransaction;
    }
  }

  async searchCreateTongPlaceTransactions(
    query: SearchCreateTongPlaceTransactionQueryDto,
    queryRunner?: QueryRunner,
  ) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder =
      new SearchCreateTongPlacesTransactionByKeywordConditionBuilder();
    whereBuilder.setTest();
    if (query.contractorUUID) {
      whereBuilder.setContractorFilterCondition(query.contractorUUID);
    }
    if (query.state) {
      whereBuilder.setStateFilterCondition(query.state);
    }

    // if (query.keyword) {
    //   whereBuilder.setKeywordFilterCondition(query.keyword);
    // }
    const where = whereBuilder.build();
    const findManyOptions: FindManyOptions<CreateTongPlacesTransactionEntity> =
      {
        select: CreateTongPlacesTransactionDefaultSelect,
        where,
        skip: GetPageNo(query.page) * pageItemCount,
        take: pageItemCount,
        order: { updatedAt: 'DESC', allowStateSorting: 'ASC' },
        withDeleted: false,
      };
    if (queryRunner) {
      const [createTongPlaceTransactions, count] =
        await queryRunner.manager.findAndCount(
          CreateTongPlacesTransactionEntity,
          findManyOptions,
        );
      return {
        createTongPlaceTransactions,
        count,
      };
    }
    const [createTongPlaceTransactions, count] =
      await this.createTongPlacesTransactionEntityRepository.findAndCount(
        findManyOptions,
      );
    return {
      createTongPlaceTransactions,
      count,
    };
  }
}
