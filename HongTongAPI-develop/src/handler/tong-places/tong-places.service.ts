import {
  SearchTongPlaceByKeywordConditionBuilder,
  SearchTongPlaceOrderBuilder,
} from './utils/searchTongPlaceBykeywordConditionBuilder';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CREATE_TONG_PLACES_TRANSACTION_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import {
  Equal,
  FindManyOptions,
  FindOptionsRelations,
  FindOptionsWhere,
  IsNull,
  LessThanOrEqual,
  Like,
  MoreThanOrEqual,
  Not,
  QueryRunner,
  Repository,
} from 'typeorm';
import { User } from '../users/entities/user.entity';
import { TongPlace } from './entities/tong-place.entity';
import { CreateTongPlaceDto } from './dto/create-tong-place.dto';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { GetTongPlaceQueryDto } from './dto/getTongPlaceByKeywordQuery.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { TongPlaceDefaultSelect } from './constants/tong-place.default-select';
import { GetPageNo } from '../../utils/PageNationUtils';
import { FindTongPlaceDto } from './dto/find-tong-place.dto';
import { AddContractorToTongPlaceDto } from './dto/add-contractor-to-tong-place.dto';
import {
  TongPlaceForAttendanceCalibrationDefaultSelect,
  TongPlaceWithContractorAndOwnersSelect,
  TongPlaceWithContractorSelect,
  TongPlaceWithOwnerAndProfileSelect,
  TongPlaceWithOwnerSelect,
  TongPlaceWithPaymentsSelect,
} from './constants/tong-place.relation-select';
import { TongPlaceStateEnum } from './enum/tong-place-state.enum';
import { isAfterOrEqual, isBeforeOrEqual } from '../../utils/DateUtil';
import { ModifyTongPlaceDto } from './dto/modify-tong-place.dto';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { instanceToPlain } from 'class-transformer';
import { ChangeAllowStateBodyDto } from './dto/change-allow-state.dto';
import { ContractorDefaultSelect } from '../contractors/constants/contractor.default-select';
import { HIDDEN_STATE, PERMISSION_STATE } from '../../settings/QuotaManager';
import { UpdateTongPlaceDto } from './dto/update-tong-place.dto';
import { TongPlaceDocument, TongPlaceSchema } from './schemas/tongPlace.schema';
import { ClientSession, Model } from 'mongoose';
import { isDateString, isNumber } from 'class-validator';
import { findUser } from '../../utils/findRelations/find-user';
import { PartnerCompanyJoinToTongPlaceDefaultSelect } from '../partner-company-join-to-tong-place/constants/partner-company-join-to-tong-place.default-select';
import { FindTongPlaceOrContractorBackOfficeQueryDto } from './dto/find-tong-place-back-office.dto';
import { parseISO } from 'date-fns';
import { CreateTongPlacesTransactionEntity } from '../create-tong-places-transaction/entities/create-tong-places-transaction.entity';
import { findCreateTongPlaceTransaction } from '../../utils/findRelations/find-create-tong-place-transaction';
import { FindCountWithContractorDto } from '../contractors/dto/find-contractor.dto';
import { DeepPartial } from 'typeorm/common/DeepPartial';
import { ChangeOperationStateByAdminDto } from './dto/change-operation-state-by-admin.dto';

@Injectable()
export class TongPlacesService {
  constructor(
    @Inject(TongPlaceSchema.getModelInjectName())
    private tongPlacesModel: Model<TongPlaceDocument>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
    @Inject(CREATE_TONG_PLACES_TRANSACTION_REPOSITORY)
    private createTongPlaceTransactionsRepository: Repository<CreateTongPlacesTransactionEntity>,
  ) {}
  create(
    params: DeepPartial<TongPlace> | DeepPartial<TongPlace>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.create(TongPlace, params);
      return queryRunner.manager.create(TongPlace, params);
    }
    if (Array.isArray(params)) {
      return this.tongPlacesRepository.create(params);
    }
    return this.tongPlacesRepository.create(params);
  }
  save(
    params: DeepPartial<TongPlace> | DeepPartial<TongPlace>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.save(TongPlace, params);
      return queryRunner.manager.save(TongPlace, params);
    }
    if (Array.isArray(params)) return this.tongPlacesRepository.save(params);
    return this.tongPlacesRepository.save(params);
  }
  findOne(
    findOneOptions: FindOneOptions<TongPlace>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(TongPlace, findOneOptions);
    return this.tongPlacesRepository.findOne(findOneOptions);
  }
  find(findManyOptions: FindManyOptions<TongPlace>, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.find(TongPlace, findManyOptions);
    return this.tongPlacesRepository.find(findManyOptions);
  }
  findAndCount(
    findManyOptions: FindManyOptions<TongPlace>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(TongPlace, findManyOptions);
    return this.tongPlacesRepository.findAndCount(findManyOptions);
  }
  async addContractorToTongPlace(
    params: AddContractorToTongPlaceDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlace> {
    const tongPlace = params.tongPlace;
    const contractor = params.contractor;

    tongPlace.contractor = Promise.resolve(contractor);
    await this.save(tongPlace, queryRunner);
    return tongPlace;
  }

  async createTongPlace(
    params: CreateTongPlaceDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ): Promise<TongPlace> {
    const copiedPlainParams = instanceToPlain(params);
    const owner = await findUser(
      copiedPlainParams.ownerUUID,
      this.usersRepository,
      queryRunner,
    );
    const tongPlace = this.create({}, queryRunner) as TongPlace;
    Object.entries(copiedPlainParams.body).forEach(([key, value]) => {
      if (key.includes('contractor') && key.includes('Number')) return;
      tongPlace[key] = value;
    });
    tongPlace.owner = owner;
    await this.save(tongPlace, queryRunner);
    await this.createTongPlaceInMongo(tongPlace, session);
    delete tongPlace.owner;
    return tongPlace;
  }

  async createTongPlaceInMongo(
    tongPlace: TongPlace,
    session?: ClientSession,
  ): Promise<TongPlaceDocument> {
    const tongPlaceDocument = new this.tongPlacesModel();
    tongPlaceDocument.uuid = tongPlace.uuid;
    tongPlaceDocument.name = tongPlace.name;
    if (isNumber(tongPlace.longitude) && isNumber(tongPlace.latitude)) {
      tongPlaceDocument.tongPlaceCoordinated = {
        type: 'Point',
        coordinates: [tongPlace.longitude, tongPlace.latitude],
      };
    }
    try {
      await tongPlaceDocument.save({ session });
    } catch (e) {
      if (e.code === 11000)
        throw new ConflictException({
          message: `${CONFLICT_RESPONSE_MESSAGE} create TongPlace.`,
        });
      throw e;
    }
    return tongPlaceDocument;
  }

  async upsertTongPlaceInMongo(
    tongPlace: TongPlace,
    session?: ClientSession,
  ): Promise<TongPlaceDocument> {
    const tongPlaceDocument = await this.tongPlacesModel.findOne(
      {
        uuid: tongPlace.uuid,
      },
      {},
      { session },
    );
    const tongPlaceModelParams = {
      uuid: tongPlace.uuid,
      name: tongPlace.name,
    };
    if (isNumber(tongPlace.longitude) && isNumber(tongPlace.latitude)) {
      tongPlaceModelParams['tongPlaceCoordinated'] = {
        type: 'Point',
        coordinates: [tongPlace.longitude, tongPlace.latitude],
      };
    }
    if (!tongPlaceDocument) {
      const tongPlaceDocument = new this.tongPlacesModel(tongPlaceModelParams);
      try {
        await tongPlaceDocument.save({ session });
      } catch (e) {
        if (e.code === 11000)
          throw new ConflictException({
            message: `${CONFLICT_RESPONSE_MESSAGE} create TongPlace.`,
          });
        throw e;
      }
      return tongPlaceDocument;
    }
    if (!(isNumber(tongPlace.longitude) && isNumber(tongPlace.latitude))) {
      tongPlaceDocument.tongPlaceCoordinated = undefined;
    }
    Object.assign(tongPlaceDocument, tongPlaceModelParams);
    await tongPlaceDocument.save({ session });
    return tongPlaceDocument;
  }

  async searchTongPlaceWithContractor(query: GetTongPlaceQueryDto) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder = new SearchTongPlaceByKeywordConditionBuilder();
    if (query.allowState) {
      whereBuilder.setAllowStateFilterCondition(query.allowState);
    }
    if (query.state) {
      whereBuilder.setStateFilterCondition(query.state);
    }
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }

    const where = whereBuilder.build();
    const [tongPlaceWithContractor, count] =
      await this.tongPlacesRepository.findAndCount({
        select: TongPlaceWithContractorSelect,
        where,
        skip: GetPageNo(query.page) * pageItemCount,
        take: pageItemCount,
        order: {
          name: 'ASC',
        },
        relations: {
          contractor: true,
        },
      });
    const result = await Promise.all(
      tongPlaceWithContractor.map(async (item) => {
        const tongPlace = instanceToPlain(item, { excludePrefixes: ['__'] });
        const contractor = await item.contractor;
        return { tongPlace, contractor };
      }),
    );
    return { tongPlace: result, count };
  }

  async searchTongPlaceWithOwner(
    query: GetTongPlaceQueryDto,
    contractorUUID?: string,
    partnerCompanyUUID?: string,
    queryRunner?: QueryRunner,
  ) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder = new SearchTongPlaceByKeywordConditionBuilder();
    if (query.allowState) {
      whereBuilder.setAllowStateFilterCondition(query.allowState);
    }
    if (query.state) {
      whereBuilder.setStateFilterCondition(query.state);
    }
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    if (contractorUUID) {
      whereBuilder.setContractorFilterCondition(contractorUUID);
    }
    if (partnerCompanyUUID) {
      whereBuilder.setPartnerCompanyFilterCondition(partnerCompanyUUID);
    }

    const where = whereBuilder.build();
    const sortBuilder = new SearchTongPlaceOrderBuilder();
    const order = sortBuilder.build(query.sortingKey, query.sortDirection);
    const [tongPlace, count] = await this.findAndCount(
      {
        select: {
          ...TongPlaceWithOwnerSelect,
          contractor: ContractorDefaultSelect,
          partnerCompanyJoinToTongPlaceList:
            PartnerCompanyJoinToTongPlaceDefaultSelect,
        },
        where,
        skip: GetPageNo(query.page) * pageItemCount,
        take: pageItemCount,
        order,
        relations: {
          owner: true,
          contractor: true,
          partnerCompanyJoinToTongPlaceList: true,
        },
      },
      queryRunner,
    );
    return { tongPlace, count };
  }

  async findTongPlace(
    params: FindTongPlaceDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlace> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'tongPlaceUUID') where['uuid'] = value;
      else where[key] = value;
    });
    const tongPlace = await this.findOne(
      {
        select: TongPlaceDefaultSelect,
        where,
      },
      queryRunner,
    );
    if (!tongPlace) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
      });
    }
    return tongPlace;
  }

  async findOneTongPlaceByTongPlaceUUID(
    tongPlaceUUID: string,
    relations: FindOptionsRelations<TongPlace>,
    queryRunner?: QueryRunner,
  ): Promise<TongPlace> {
    const findOneOptions: FindOneOptions<TongPlace> = {
      select: TongPlaceDefaultSelect,
      where: {
        uuid: tongPlaceUUID,
      },
      relations,
    };
    const tongPlace = await this.findOne(findOneOptions, queryRunner);
    if (!tongPlace) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
      });
    }
    return tongPlace;
  }

  async findOneTongPlaceWithContractor(
    params: FindTongPlaceDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlace> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'tongPlaceUUID') {
        where['uuid'] = value;
      } else {
        where[key] = value;
      }
    });
    const findOneOptions: FindOneOptions<TongPlace> = {
      select: TongPlaceWithContractorSelect,
      where,
      relations: {
        contractor: true,
      },
    };
    const tongPlace = await this.findOne(findOneOptions, queryRunner);
    if (!tongPlace) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
      });
    }
    return tongPlace;
  }

  async findOneTongPlaceWithPayments(
    params: FindTongPlaceDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlace> {
    const findOneOptions: FindOneOptions<TongPlace> = {
      select: TongPlaceWithPaymentsSelect,
      where: {
        uuid: params.tongPlaceUUID,
      },
      relations: {
        payments: true,
      },
    };
    const tongPlace = await this.findOne(findOneOptions, queryRunner);
    if (!tongPlace) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
      });
    }
    return tongPlace;
  }

  /**
   * 현장조회 API 들에 추가적인 로직으로 들어가는
   * 현장 상태 변경 함수.
   *
   * 현장 상태가 중지거나 완료이면 변경 안됨.
   * @param tongPlace
   * @param queryRunner
   */
  async updateTongPlaceStateFromFindAPI(
    tongPlace: TongPlace,
    queryRunner?: QueryRunner,
  ) {
    if (!tongPlace)
      throw new BadRequestException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
      });
    if (
      tongPlace.state === TongPlaceStateEnum.STOPPED ||
      tongPlace.state === TongPlaceStateEnum.COMPLETED
    ) {
      return tongPlace;
    }
    const currentDate = parseISO(new Date().toISOString());
    this.setStateWithDate(tongPlace, currentDate);
    await this.save(tongPlace, queryRunner);
    return tongPlace;
  }

  async updateTongPlace(
    params: UpdateTongPlaceDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ): Promise<TongPlace> {
    const findTongPlaceParams = new FindTongPlaceDto();
    findTongPlaceParams.tongPlaceUUID = params.tongPlaceUUID;
    const tongPlace = await this.findTongPlace(
      findTongPlaceParams,
      queryRunner,
    );
    Object.entries(params).forEach(([key, value]) => {
      if (key.includes('UUID')) return;
      tongPlace[key] = value;
    });
    if (params.createTongPlaceTransactionUUID) {
      const createTongPlaceTransaction = await findCreateTongPlaceTransaction(
        params.createTongPlaceTransactionUUID,
        this.createTongPlaceTransactionsRepository,
        queryRunner,
      );
      tongPlace.createTongPlaceTransaction = createTongPlaceTransaction;
    }
    const updatedTongPlace = (await this.save(
      tongPlace,
      queryRunner,
    )) as TongPlace;
    await this.upsertTongPlaceInMongo(updatedTongPlace, session);
    return updatedTongPlace;
  }

  setStateWithDate(tongPlace: TongPlace, currentDate: Date) {
    const constructionStartDate = isDateString(tongPlace.constructionStartDate)
      ? parseISO(tongPlace.constructionStartDate as unknown as string)
      : tongPlace.constructionStartDate;
    const constructionEndDate = isDateString(tongPlace.constructionEndDate)
      ? parseISO(tongPlace.constructionEndDate as unknown as string)
      : tongPlace.constructionEndDate;
    if (constructionStartDate && constructionEndDate) {
      /**
       * 공사 시작일,종료일 세팅 된 경우.
       */
      return this.setStateWhenStartDateBetweenEndDate(tongPlace, currentDate);
    } else if (constructionStartDate) {
      /**
       * 공사 시작일만 세팅 된 경우.
       */
      return this.setStateWhenStartDateAfterOrEqual(tongPlace, currentDate);
    } else if (constructionEndDate) {
      /**
       * 공사 종료일만 세팅 된 경우.
       */
      return this.setStateWhenEndDateBeforeOrEqual(tongPlace, currentDate);
    } else {
      /**
       * 공사 시작일, 종료일 아무것도 세팅 안된 경우.
       */
      return tongPlace;
    }
  }

  setStateWhenStartDateBetweenEndDate(tongPlace: TongPlace, currentDate: Date) {
    const constructionStartDate = isDateString(tongPlace.constructionStartDate)
      ? parseISO(tongPlace.constructionStartDate as unknown as string)
      : tongPlace.constructionStartDate;
    const constructionEndDate = isDateString(tongPlace.constructionEndDate)
      ? parseISO(tongPlace.constructionEndDate as unknown as string)
      : tongPlace.constructionEndDate;
    if (
      isAfterOrEqual(currentDate, constructionStartDate) &&
      isBeforeOrEqual(currentDate, constructionEndDate)
    ) {
      tongPlace.state = TongPlaceStateEnum.IN_OPERATION;
      return tongPlace;
    } else if (isBeforeOrEqual(currentDate, constructionEndDate)) {
      if (isBeforeOrEqual(currentDate, constructionStartDate)) {
        return this.setStateWhenStartDateAfterOrEqual(tongPlace, currentDate);
      }
      return this.setStateWhenEndDateBeforeOrEqual(tongPlace, currentDate);
    } else if (isAfterOrEqual(currentDate, constructionStartDate)) {
      if (isAfterOrEqual(currentDate, constructionEndDate)) {
        return this.setStateWhenEndDateBeforeOrEqual(tongPlace, currentDate);
      }
      return this.setStateWhenStartDateAfterOrEqual(tongPlace, currentDate);
    }
    return tongPlace;
  }

  setStateWhenEndDateBeforeOrEqual(tongPlace: TongPlace, currentDate: Date) {
    const constructionEndDate = isDateString(tongPlace.constructionEndDate)
      ? parseISO(tongPlace.constructionEndDate as unknown as string)
      : tongPlace.constructionEndDate;
    if (isBeforeOrEqual(currentDate, constructionEndDate)) {
      tongPlace.state = TongPlaceStateEnum.IN_OPERATION;
      return tongPlace;
    }
    tongPlace.state = TongPlaceStateEnum.COMPLETED;
    return tongPlace;
  }

  setStateWhenStartDateAfterOrEqual(tongPlace: TongPlace, currentDate: Date) {
    const constructionStartDate = isDateString(tongPlace.constructionStartDate)
      ? parseISO(tongPlace.constructionStartDate as unknown as string)
      : tongPlace.constructionStartDate;
    if (isAfterOrEqual(currentDate, constructionStartDate)) {
      tongPlace.state = TongPlaceStateEnum.IN_OPERATION;
      return tongPlace;
    }
    tongPlace.state = TongPlaceStateEnum.NOT_STARTED;
    return tongPlace;
  }

  async modifyDefaultTongPlaceInformation(
    params: ModifyTongPlaceDto,
    queryRunner?: QueryRunner,
  ) {
    const stop = params.body.stop;
    delete params.body.deleteImage;
    delete params.body.stop;
    Object.entries(params.body).forEach(([key, value]) => {
      params.tongPlace[key] = value;
    });
    if (stop) params.tongPlace.state = TongPlaceStateEnum.STOPPED;
    return (await this.save(params.tongPlace, queryRunner)) as TongPlace;
  }

  async changeAllowState(
    params: ChangeAllowStateBodyDto,
    queryRunner?: QueryRunner,
  ) {
    const findTongPlaceParams = new FindTongPlaceDto();
    findTongPlaceParams.tongPlaceUUID = params.tongPlaceUUID;
    const findOneOptions: FindOneOptions<TongPlace> = {
      select: TongPlaceDefaultSelect,
      where: {
        uuid: Equal(params.tongPlaceUUID),
      },
    };
    const tongPlace = await this.findOne(findOneOptions, queryRunner);
    tongPlace.allowState = params.allowState;
    if (params.allowState === PERMISSION_STATE.REQUESTED) {
      tongPlace.allowStateSorting = 0;
    } else if (params.allowState === PERMISSION_STATE.ALLOWED) {
      tongPlace.allowStateSorting = 1;
    } else if (params.allowState === PERMISSION_STATE.DISALLOWED) {
      tongPlace.allowStateSorting = 2;
    }
    await this.save(tongPlace, queryRunner);
    return tongPlace;
  }
  async changeOperationStateAndConstructionDurationByAdmin(
    tongPlaceUUID: string,
    params: ChangeOperationStateByAdminDto,
    queryRunner?: QueryRunner,
  ) {
    const tongPlace = await this.findOneTongPlaceByTongPlaceUUID(
      tongPlaceUUID,
      {},
      queryRunner,
    );
    if (
      tongPlace.constructionStartDate.valueOf() >=
      params.constructionEndDate.valueOf()
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid constructionEndDate`,
      });
    tongPlace.constructionEndDate = params.constructionEndDate;
    const currentDate = parseISO(new Date().toISOString());
    this.setStateWithDate(tongPlace, currentDate);
    await this.save(tongPlace, queryRunner);
    return tongPlace;
  }

  async findOneTongPlaceInMongo(
    params: FindTongPlaceDto,
    session?: ClientSession,
  ): Promise<TongPlaceDocument> {
    const tongPlaceDocument = await this.tongPlacesModel.findOne(
      { uuid: params.tongPlaceUUID },
      {},
      { session },
    );
    if (!tongPlaceDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Not found tongPlace document`,
      });
    return tongPlaceDocument;
  }

  async findTongPlaceListForBackOfficeAdmin(
    params: FindTongPlaceOrContractorBackOfficeQueryDto,
    queryRunner?: QueryRunner,
  ) {
    const whereConditions =
      this.buildFindTongPlaceListForBackOfficeAdminWhereConditions(params);
    const take = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    const skip = GetPageNo(params.page) * take;
    const { withDeleted } = this.generateFindTongPlaceHiddenStateConditions(
      params.hiddenState,
    );
    const findManyOptions: FindManyOptions<TongPlace> = {
      select: TongPlaceWithOwnerAndProfileSelect,
      where: whereConditions,
      skip,
      take,
      relations: {
        owner: {
          profile: true,
        },
      },
      order: { createdAt: 'DESC' },
      withDeleted,
    };
    const [tongPlaceList, totalCount] = await this.findAndCount(
      findManyOptions,
      queryRunner,
    );
    return { tongPlaceList, totalCount };
  }

  async findExistInOperationAllTongPlaces(
    queryRunner?: QueryRunner,
  ): Promise<TongPlace[]> {
    const findManyOptions: FindManyOptions<TongPlace> = {
      select: TongPlaceForAttendanceCalibrationDefaultSelect,
      where: {
        uuid: Not(IsNull()),
        state: TongPlaceStateEnum.IN_OPERATION,
        allowState: PERMISSION_STATE.ALLOWED,
      },
      relations: {
        contractor: true,
      },
      withDeleted: false,
    };
    return await this.find(findManyOptions, queryRunner);
  }

  // 시공사 uuid로 현장 찾는 함수 - 특정 기간 내 추가
  async searchTongPlaceByContractorUUID(
    contractorparam: FindCountWithContractorDto,
    startDate: Date,
    endDate: Date,
    queryRunner?: QueryRunner,
  ): Promise<[TongPlace[], number]> {
    const findManyOptions: FindManyOptions<TongPlace> = {
      select: TongPlaceWithContractorSelect,
      where: {
        contractor: {
          uuid: contractorparam.contractorUUID,
        },
        constructionStartDate: LessThanOrEqual(endDate),
        constructionEndDate: MoreThanOrEqual(startDate),
      },
      order: {
        name: 'ASC',
      },
      relations: {
        contractor: true,
      },
      withDeleted: false,
    };
    if (queryRunner) {
      const [tongPlaces, count] =
        await queryRunner.manager.findAndCount<TongPlace>(
          TongPlace,
          findManyOptions,
        );
      return [tongPlaces, count];
    }
    const [tongPlaces, count] = await this.tongPlacesRepository.findAndCount(
      findManyOptions,
    );
    return [tongPlaces, count];
  }

  async getTongPlaceWithContractorAndOwnersByUUID(
    params: FindTongPlaceDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<TongPlace> = {
      select: TongPlaceWithContractorAndOwnersSelect,
      where: {
        uuid: Equal(params.tongPlaceUUID),
      },
      order: {
        name: 'ASC',
      },
      relations: {
        contractor: {
          owner: {
            profile: true,
          },
        },
        owner: {
          profile: true,
        },
      },
      withDeleted: false,
    };
    const tongPlace = await this.findOne(findOneOptions, queryRunner);
    return tongPlace;
  }

  private buildFindTongPlaceListForBackOfficeAdminWhereConditions(
    params: FindTongPlaceOrContractorBackOfficeQueryDto,
  ): FindOptionsWhere<TongPlace> | FindOptionsWhere<TongPlace>[] {
    const emptyString = '';
    const keyword = params.keyword ? `%${params.keyword}%` : `%${emptyString}%`;
    const allowStateCondition = params.allowState
      ? { allowState: Equal(params.allowState) }
      : {};
    const hiddenStateConditions =
      this.generateFindTongPlaceHiddenStateConditions(params.hiddenState);
    return [
      {
        name: Like(keyword),
        ...allowStateCondition,
        ...hiddenStateConditions.where,
      },
      {
        tongPlaceNumber: Like(keyword),
        ...allowStateCondition,
        ...hiddenStateConditions.where,
      },
    ];
  }

  private generateFindTongPlaceHiddenStateConditions(
    hiddenState?: HIDDEN_STATE,
  ) {
    switch (hiddenState) {
      case HIDDEN_STATE.HIDDEN:
        return { where: { deletedAt: Not(IsNull()) }, withDeleted: true };
      case HIDDEN_STATE.VISIBLE:
        return { where: { deletedAt: IsNull() }, withDeleted: false };
      case HIDDEN_STATE.ALL:
        return { where: {}, withDeleted: true };
      default:
        return { where: {}, withDeleted: true };
    }
  }
}
