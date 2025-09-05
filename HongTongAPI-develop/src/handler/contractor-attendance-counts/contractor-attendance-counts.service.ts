import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { ContractorAttendanceCount } from './entities/contractor-attendance-count.entity';
import {
  And,
  Equal,
  FindManyOptions,
  FindOneOptions,
  LessThan,
  MoreThanOrEqual,
  QueryRunner,
  Repository,
} from 'typeorm';
import { Contractor } from '../contractors/entities/contractor.entity';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { ContractorAttendanceCountWithPK } from './constants/contractor-attendance-count.default-select';
import { CreateContractorAttendanceCountDto } from '../attendance-counts/dto/create-attendance-counts.dto';
import { FindContractorAttendanceCountDto } from '../attendance-counts/dto/find-attendance-counts.dto';
import { UpdateContractorAttendanceCountDto } from '../attendance-counts/dto/update-attendance-counts.dto';
import { findContractor } from '../../utils/findRelations/find-contractor';
import {
  FindContractorDto,
  FindCountWithContractorDto,
  SetDateRangeWithKeywordDto,
} from '../contractors/dto/find-contractor.dto';
import { GetAttendanceCountsWithRangeDto } from '../attendance-counts/dto/get-attendance-counts-with-date.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { GetPageNo } from '../../utils/PageNationUtils';
import { findTongPlace } from '../../utils/findRelations/find-tong-place';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import * as moment from 'moment-timezone';

@Injectable()
export class ContractorAttendanceCountsService {
  constructor(
    @Inject(CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY)
    private contractorAttendanceCountsRepository: Repository<ContractorAttendanceCount>,
    @Inject(CONTRACTORS_REPOSITORY)
    private contractorsRepository: Repository<Contractor>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
  ) {}

  async createContractorAttendanceCount(
    params: CreateContractorAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendanceCount> {
    const contractor = await findContractor(
      params.contractorUUID,
      this.contractorsRepository,
      queryRunner,
    );
    const tongPlace = await findTongPlace(
      params.tongPlaceUUID,
      this.tongPlacesRepository,
      queryRunner,
    );
    const targetDay = moment
      .tz(params.targetDay, tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const targetDayUTC = moment(params.targetDay).startOf('day').toDate();

    if (queryRunner) {
      const contractorAttendanceCount = queryRunner.manager.create(
        ContractorAttendanceCount,
      );
      contractorAttendanceCount.targetDay = targetDay;
      contractorAttendanceCount.targetDayUTC = targetDayUTC;
      contractorAttendanceCount.contractor = contractor;
      contractorAttendanceCount.tongPlace = tongPlace;
      await queryRunner.manager.save(
        ContractorAttendanceCount,
        contractorAttendanceCount,
      );
      return contractorAttendanceCount;
    } else {
      const contractorAttendanceCount =
        this.contractorAttendanceCountsRepository.create();
      contractorAttendanceCount.targetDay = targetDay;
      contractorAttendanceCount.targetDayUTC = targetDayUTC;
      contractorAttendanceCount.contractor = contractor;
      contractorAttendanceCount.tongPlace = tongPlace;
      await contractorAttendanceCount.save();
      return contractorAttendanceCount;
    }
  }

  async findOneContractorAttendanceCount(
    params: FindContractorAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendanceCount> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (key === 'contractorUUID') {
          where['contractor'] = Equal(value);
        } else if (key === 'tongPlaceUUID') {
          where['tongPlace'] = Equal(value);
        } else {
          where[key] = value;
        }
      }
    });
    let contractorAttendanceCount: ContractorAttendanceCount;
    const findOneOption: FindOneOptions<ContractorAttendanceCount> = {
      select: ContractorAttendanceCountWithPK,
      where,
    };
    if (queryRunner) {
      contractorAttendanceCount =
        await queryRunner.manager.findOne<ContractorAttendanceCount>(
          ContractorAttendanceCount,
          findOneOption,
        );
    } else {
      contractorAttendanceCount =
        await this.contractorAttendanceCountsRepository.findOne(findOneOption);
    }
    return contractorAttendanceCount;
  }

  async updateContractorAttendanceCount(
    params: UpdateContractorAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendanceCount> {
    const findParams = new FindContractorAttendanceCountDto(params);
    const contractorAttendanceCount =
      await this.findOneContractorAttendanceCount(findParams, queryRunner);
    if (!contractorAttendanceCount) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor attendance count.`,
      });
    }

    const updateFields = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && !isNaN(value)) {
        if (key.includes('targetDay') || key.includes('UUID')) return;
        updateFields[key] = contractorAttendanceCount[key] + value;
        contractorAttendanceCount[key] += value;
      }
    });

    if (queryRunner) {
      await queryRunner.manager.update(
        ContractorAttendanceCount,
        {
          targetDay: params.targetDay,
          contractor: contractorAttendanceCount.contractor,
          tongPlace: contractorAttendanceCount.tongPlace,
        },
        updateFields,
      );
      return contractorAttendanceCount;
    } else {
      await this.contractorAttendanceCountsRepository.update(
        {
          targetDay: params.targetDay,
          contractor: contractorAttendanceCount.contractor,
          tongPlace: contractorAttendanceCount.tongPlace,
        },
        updateFields,
      );
      return contractorAttendanceCount;
    }
  }

  /**
   * targetDay, targetDay UTC 조회와 업데이트 로직 분리 위한 코드
   * @param params
   * @param findParams
   * @param queryRunner
   */
  async updateContractorAttendanceCountByFindParams(
    params: UpdateContractorAttendanceCountDto,
    findParams: FindContractorAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendanceCount> {
    const contractorAttendanceCount =
      await this.findOneContractorAttendanceCount(findParams, queryRunner);
    if (!contractorAttendanceCount) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor attendance count.`,
      });
    }

    const updateFields = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && !isNaN(value)) {
        if (key.includes('targetDay') || key.includes('UUID')) return;
        updateFields[key] = contractorAttendanceCount[key] + value;
        contractorAttendanceCount[key] += value;
      }
    });

    if (queryRunner) {
      await queryRunner.manager.update(
        ContractorAttendanceCount,
        {
          targetDay: params.targetDay,
          contractor: Equal(params.contractorUUID),
          tongPlace: Equal(params.tongPlaceUUID),
        },
        updateFields,
      );
      return contractorAttendanceCount;
    } else {
      await this.contractorAttendanceCountsRepository.update(
        {
          targetDay: params.targetDay,
          contractor: Equal(params.contractorUUID),
          tongPlace: Equal(params.tongPlaceUUID),
        },
        updateFields,
      );
      return contractorAttendanceCount;
    }
  }
  async increaseContractorAttendanceCount(
    params: UpdateContractorAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendanceCount> {
    const findParams = new FindContractorAttendanceCountDto(params);
    const contractorAttendanceCount =
      await this.findOneContractorAttendanceCount(findParams, queryRunner);
    if (!contractorAttendanceCount) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor attendance count.`,
      });
    }

    const updateFields = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key.includes('targetDay') || key.includes('UUID')) return;
        if (value !== 0 && !isNaN(value) && value !== undefined)
          updateFields[key] = () => `${key} + 1`;
        contractorAttendanceCount[key] += value;
      }
    });
    if (queryRunner) {
      await queryRunner.manager
        .createQueryBuilder()
        .update(ContractorAttendanceCount)
        .set(updateFields)
        .where(
          'targetDay = :targetDay and tongPlace = :tongPlace and contractor = :contractor',
          {
            targetDay: params.targetDay,
            tongPlace: contractorAttendanceCount.tongPlace,
            contractor: contractorAttendanceCount.contractor,
          },
        )
        .execute();
      return contractorAttendanceCount;
    } else {
      await this.contractorAttendanceCountsRepository
        .createQueryBuilder()
        .update(ContractorAttendanceCount)
        .set(updateFields)
        .where(
          'targetDay = :targetDay and tongPlace = :tongPlace and contractor = :contractor',
          {
            targetDay: params.targetDay,
            tongPlace: contractorAttendanceCount.tongPlace,
            contractor: contractorAttendanceCount.contractor,
          },
        )
        .execute();
      return contractorAttendanceCount;
    }
  }
  async decreaseContractorAttendanceCount(
    params: UpdateContractorAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendanceCount> {
    const findParams = new FindContractorAttendanceCountDto(params);
    const contractorAttendanceCount =
      await this.findOneContractorAttendanceCount(findParams, queryRunner);
    if (!contractorAttendanceCount) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor attendance count.`,
      });
    }

    const updateFields = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key.includes('targetDay') || key.includes('UUID')) return;
        if (value !== 0 && !isNaN(value) && value !== undefined)
          updateFields[key] = () => `${key} - 1`;
        contractorAttendanceCount[key] += value;
      }
    });
    if (queryRunner) {
      await queryRunner.manager
        .createQueryBuilder()
        .update(ContractorAttendanceCount)
        .set(updateFields)
        .where(
          'targetDay = :targetDay and tongPlace = :tongPlace and contractor = :contractor',
          {
            targetDay: params.targetDay,
            tongPlace: contractorAttendanceCount.tongPlace,
            contractor: contractorAttendanceCount.contractor,
          },
        )
        .execute();
      return contractorAttendanceCount;
    } else {
      await this.contractorAttendanceCountsRepository
        .createQueryBuilder()
        .update(ContractorAttendanceCount)
        .set(updateFields)
        .where(
          'targetDay = :targetDay and tongPlace = :tongPlace and contractor = :contractor',
          {
            targetDay: params.targetDay,
            tongPlace: contractorAttendanceCount.tongPlace,
            contractor: contractorAttendanceCount.contractor,
          },
        )
        .execute();
      return contractorAttendanceCount;
    }
  }

  async getContractorAttendanceCountsWithRange(
    params: FindContractorDto,
    tongPlaceParams: FindTongPlaceDto,
    query: GetAttendanceCountsWithRangeDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    contractorAttendanceCount: ContractorAttendanceCount[];
    count: number;
  }> {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const findManyOption: FindManyOptions<ContractorAttendanceCount> = {
      select: ContractorAttendanceCountWithPK,
      where: {
        targetDayUTC: And(
          MoreThanOrEqual(query.startDate),
          LessThan(query.endDate),
        ),
        contractor: params.contractorUUID,
        tongPlace: tongPlaceParams.tongPlaceUUID,
      },
      skip: GetPageNo(query.page) * pageItemCount,
      take: pageItemCount,
      order: { targetDay: 'DESC' },
    };
    if (queryRunner) {
      const [contractorAttendanceCount, count] =
        await queryRunner.manager.findAndCount(
          ContractorAttendanceCount,
          findManyOption,
        );
      return { contractorAttendanceCount, count };
    } else {
      const [contractorAttendanceCount, count] =
        await this.contractorAttendanceCountsRepository.findAndCount(
          findManyOption,
        );
      return { contractorAttendanceCount, count };
    }
  }

  // 2024-12-17 시공사 총 출근자 count 함수(추후 관리자 + 근로자 출근 count 가져오고, 합 비교할 때 사용하면 될 듯?)
  async getOnlyContractorAttendanceCountsWithRange(
    params: FindCountWithContractorDto,
    query: GetAttendanceCountsWithRangeDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    contractorAttendanceCount: ContractorAttendanceCount[];
    count: number;
  }> {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const findManyOption: FindManyOptions<ContractorAttendanceCount> = {
      select: ContractorAttendanceCountWithPK,
      where: {
        targetDay: And(
          MoreThanOrEqual(query.startDate),
          LessThan(query.endDate),
        ),
        contractor: params.contractorUUID,
      },
      skip: GetPageNo(query.page) * pageItemCount,
      take: pageItemCount,
      order: { targetDay: 'DESC' },
    };
    if (queryRunner) {
      const [contractorAttendanceCount, count] =
        await queryRunner.manager.findAndCount(
          ContractorAttendanceCount,
          findManyOption,
        );
      return { contractorAttendanceCount, count };
    } else {
      const [contractorAttendanceCount, count] =
        await this.contractorAttendanceCountsRepository.findAndCount(
          findManyOption,
        );
      return { contractorAttendanceCount, count };
    }
  }

  calculateStartAndEndDate(params: SetDateRangeWithKeywordDto): {
    startDate: Date;
    endDate: Date;
  } {
    const startDate = new Date(params.startDate);
    const range = params.dateRangeKeyword;
    if (isNaN(startDate.getTime())) {
      throw new BadRequestException('Invalid startDate format.');
    }

    // 기준이 될 날짜
    const endDate = new Date(startDate);

    switch (range) {
      case 'daily':
        // daily: 동일 날짜
        endDate.setDate(startDate.getDate() + 1); // 다음 날 자정까지 포함
        break;

      case 'weekly': {
        const dayOfWeek = startDate.getDay(); // 일요일: 0, 월요일: 1, ..., 토요일: 6
        const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
        const monday = new Date(startDate);
        monday.setDate(startDate.getDate() + daysToMonday); // 해당 주의 월요일
        startDate.setTime(monday.getTime()); // startDate를 해당 주 월요일로 변경
        endDate.setDate(startDate.getDate() + 6); // 해당 주 일요일
        break;
      }

      case 'monthly':
        startDate.setDate(1); // 해당 월의 첫째 날
        endDate.setMonth(startDate.getMonth() + 1); // 다음 달
        endDate.setDate(0); // 이번 달의 마지막 날
        break;

      default:
        throw new BadRequestException(
          'Invalid range. Use daily, weekly, or monthly.',
        );
    }
    return { startDate, endDate };
  }
}
