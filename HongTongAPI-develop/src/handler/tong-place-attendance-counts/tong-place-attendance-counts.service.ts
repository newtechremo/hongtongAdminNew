import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlaceAttendanceCount } from './entities/tong-place-attendance-count.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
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
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { CreateTongPlaceAttendanceCountDto } from '../attendance-counts/dto/create-attendance-counts.dto';
import { FindTongPlaceAttendanceCountDto } from '../attendance-counts/dto/find-attendance-counts.dto';
import { TongPlaceAttendanceCountWithPK } from './constants/tong-place-attendance-count.default-select';
import { UpdateTongPlaceAttendanceCountDto } from '../attendance-counts/dto/update-attendance-counts.dto';
import {
  FindTongPlaceDto,
  getSumofTongPlaceAttendanceDto,
} from '../tong-places/dto/find-tong-place.dto';
import { GetAttendanceCountsWithRangeDto } from '../attendance-counts/dto/get-attendance-counts-with-date.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { GetPageNo } from '../../utils/PageNationUtils';
import { findTongPlace } from '../../utils/findRelations/find-tong-place';
import * as moment from 'moment-timezone';
import { DeepPartial } from 'typeorm/common/DeepPartial';

@Injectable()
export class TongPlaceAttendanceCountsService {
  constructor(
    @Inject(TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY)
    private tongPlaceAttendanceCountsRepository: Repository<TongPlaceAttendanceCount>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
  ) {}
  create(
    tongPlaceAttendanceCountEntityLike:
      | DeepPartial<TongPlaceAttendanceCount>
      | DeepPartial<TongPlaceAttendanceCount>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(tongPlaceAttendanceCountEntityLike))
        return queryRunner.manager.create(
          TongPlaceAttendanceCount,
          tongPlaceAttendanceCountEntityLike,
        );
      return queryRunner.manager.create(
        TongPlaceAttendanceCount,
        tongPlaceAttendanceCountEntityLike,
      );
    }
    if (Array.isArray(tongPlaceAttendanceCountEntityLike)) {
      return this.tongPlaceAttendanceCountsRepository.create(
        tongPlaceAttendanceCountEntityLike,
      );
    }
    return this.tongPlaceAttendanceCountsRepository.create(
      tongPlaceAttendanceCountEntityLike,
    );
  }
  createQueryBuilder(alias?: string, queryRunner?: QueryRunner) {
    if (queryRunner)
      return this.tongPlaceAttendanceCountsRepository.createQueryBuilder(
        alias,
        queryRunner,
      );
    return this.tongPlaceAttendanceCountsRepository.createQueryBuilder(alias);
  }
  async save(
    tongPlaceAttendanceCountEntityLike:
      | TongPlaceAttendanceCount
      | TongPlaceAttendanceCount[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(tongPlaceAttendanceCountEntityLike)) {
        return queryRunner.manager.save(
          TongPlaceAttendanceCount,
          tongPlaceAttendanceCountEntityLike,
        );
      }
      return queryRunner.manager.save(
        TongPlaceAttendanceCount,
        tongPlaceAttendanceCountEntityLike,
      );
    }

    if (Array.isArray(tongPlaceAttendanceCountEntityLike)) {
      return this.tongPlaceAttendanceCountsRepository.save(
        tongPlaceAttendanceCountEntityLike,
      );
    }
    return this.tongPlaceAttendanceCountsRepository.save(
      tongPlaceAttendanceCountEntityLike,
    );
  }
  async find(
    findManyOptions: FindManyOptions<TongPlaceAttendanceCount>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(
        TongPlaceAttendanceCount,
        findManyOptions,
      );
    return this.tongPlaceAttendanceCountsRepository.find(findManyOptions);
  }
  async findAndCount(
    findManyOptions: FindManyOptions<TongPlaceAttendanceCount>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        TongPlaceAttendanceCount,
        findManyOptions,
      );
    return this.tongPlaceAttendanceCountsRepository.findAndCount(
      findManyOptions,
    );
  }
  async findOne(
    findOneOptions: FindOneOptions<TongPlaceAttendanceCount>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(
        TongPlaceAttendanceCount,
        findOneOptions,
      );
    return this.tongPlaceAttendanceCountsRepository.findOne(findOneOptions);
  }
  async remove(
    tongPlaceAttendanceCount: TongPlaceAttendanceCount,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.remove(
        TongPlaceAttendanceCount,
        tongPlaceAttendanceCount,
      );
    return this.tongPlaceAttendanceCountsRepository.remove(
      tongPlaceAttendanceCount,
    );
  }
  async createTongPlaceAttendanceCount(
    params: CreateTongPlaceAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendanceCount> {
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

    const tongPlaceAttendanceCount = this.create(
      {},
      queryRunner,
    ) as TongPlaceAttendanceCount;
    tongPlaceAttendanceCount.targetDay = targetDay;
    tongPlaceAttendanceCount.targetDayUTC = targetDayUTC;
    tongPlaceAttendanceCount.tongPlace = tongPlace;
    await this.save(tongPlaceAttendanceCount, queryRunner);
    return tongPlaceAttendanceCount;
  }

  async findOneTongPlaceAttendanceCount(
    params: FindTongPlaceAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendanceCount> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (key === 'tongPlaceUUID') {
          where['tongPlace'] = Equal(value);
        } else {
          where[key] = value;
        }
      }
    });
    const findOneOption: FindOneOptions<TongPlaceAttendanceCount> = {
      select: TongPlaceAttendanceCountWithPK,
      where,
    };

    const tongPlaceAttendanceCount = await this.findOne(
      findOneOption,
      queryRunner,
    );
    return tongPlaceAttendanceCount;
  }

  async updateTongPlaceAttendanceCount(
    params: UpdateTongPlaceAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendanceCount> {
    const findParams = new FindTongPlaceAttendanceCountDto(params);
    const tongPlaceAttendanceCount = await this.findOneTongPlaceAttendanceCount(
      findParams,
      queryRunner,
    );
    if (!tongPlaceAttendanceCount) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place attendance count.`,
      });
    }
    const updateFields = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && !isNaN(value)) {
        if (key.includes('targetDay') || key.includes('UUID')) return;
        updateFields[key] = tongPlaceAttendanceCount[key] + value;
        tongPlaceAttendanceCount[key] += value;
      }
    });
    if (queryRunner) {
      await queryRunner.manager.update(
        TongPlaceAttendanceCount,
        {
          targetDay: params.targetDay,
          tongPlace: tongPlaceAttendanceCount.tongPlace,
        },
        updateFields,
      );
      return tongPlaceAttendanceCount;
    } else {
      await this.tongPlaceAttendanceCountsRepository.update(
        {
          targetDay: params.targetDay,
          tongPlace: tongPlaceAttendanceCount.tongPlace,
        },
        updateFields,
      );
      return tongPlaceAttendanceCount;
    }
  }
  /**
   * targetDay, targetDay UTC 조회와 업데이트 로직 분리 위한 코드
   * @param params
   * @param findParams
   * @param queryRunner
   */
  async updateTongPlaceAttendanceCountByFindParams(
    params: UpdateTongPlaceAttendanceCountDto,
    findParams: FindTongPlaceAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendanceCount> {
    const tongPlaceAttendanceCount = await this.findOneTongPlaceAttendanceCount(
      findParams,
      queryRunner,
    );
    if (!tongPlaceAttendanceCount) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place attendance count.`,
      });
    }
    const updateFields = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && !isNaN(value)) {
        if (key.includes('targetDay') || key.includes('UUID')) return;
        updateFields[key] = tongPlaceAttendanceCount[key] + value;
        tongPlaceAttendanceCount[key] += value;
      }
    });
    if (queryRunner) {
      await queryRunner.manager.update(
        TongPlaceAttendanceCount,
        {
          targetDay: params.targetDay,
          tongPlace: tongPlaceAttendanceCount.tongPlace,
        },
        updateFields,
      );
      return tongPlaceAttendanceCount;
    } else {
      await this.tongPlaceAttendanceCountsRepository.update(
        {
          targetDay: params.targetDay,
          tongPlace: tongPlaceAttendanceCount.tongPlace,
        },
        updateFields,
      );
      return tongPlaceAttendanceCount;
    }
  }
  async increaseTongPlaceAttendanceCount(
    params: UpdateTongPlaceAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendanceCount> {
    const findParams = new FindTongPlaceAttendanceCountDto(params);
    const tongPlaceAttendanceCount = await this.findOneTongPlaceAttendanceCount(
      findParams,
      queryRunner,
    );
    if (!tongPlaceAttendanceCount) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place attendance count.`,
      });
    }
    const updateFields = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key.includes('targetDay') || key.includes('UUID')) return;
        if (value !== 0 && !isNaN(value) && value !== undefined)
          updateFields[key] = () => `${key} + 1`;
        tongPlaceAttendanceCount[key] += value;
      }
    });
    await this.createQueryBuilder(undefined, queryRunner)
      .update(TongPlaceAttendanceCount)
      .set(updateFields)
      .where('targetDay = :targetDay and tongPlace = :tongPlace', {
        targetDay: params.targetDay,
        tongPlace: tongPlaceAttendanceCount.tongPlace,
      })
      .execute();
    return tongPlaceAttendanceCount;
  }
  async decreaseTongPlaceAttendanceCount(
    params: UpdateTongPlaceAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendanceCount> {
    const findParams = new FindTongPlaceAttendanceCountDto(params);
    const tongPlaceAttendanceCount = await this.findOneTongPlaceAttendanceCount(
      findParams,
      queryRunner,
    );
    if (!tongPlaceAttendanceCount) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place attendance count.`,
      });
    }
    const updateFields = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key.includes('targetDay') || key.includes('UUID')) return;
        if (value !== 0 && !isNaN(value) && value !== undefined)
          updateFields[key] = () => `${key} - 1`;
        tongPlaceAttendanceCount[key] += value;
      }
    });
    await this.createQueryBuilder(undefined, queryRunner)
      .update(TongPlaceAttendanceCount)
      .set(updateFields)
      .where('targetDay = :targetDay and tongPlace = :tongPlace', {
        targetDay: params.targetDay,
        tongPlace: tongPlaceAttendanceCount.tongPlace,
      })
      .execute();
    return tongPlaceAttendanceCount;
  }

  async getTongPlaceAttendanceCountsWithRange(
    params: FindTongPlaceDto,
    query: GetAttendanceCountsWithRangeDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    tongPlaceAttendanceCount: TongPlaceAttendanceCount[];
    count: number;
  }> {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const findManyOption: FindManyOptions<TongPlaceAttendanceCount> = {
      select: TongPlaceAttendanceCountWithPK,
      where: {
        targetDayUTC: And(
          MoreThanOrEqual(query.startDate),
          LessThan(query.endDate),
        ),
        tongPlace: params.tongPlaceUUID,
      },
      skip: GetPageNo(query.page) * pageItemCount,
      take: pageItemCount,
      order: { targetDay: 'DESC' },
    };

    const [tongPlaceAttendanceCount, count] = await this.findAndCount(
      findManyOption,
      queryRunner,
    );
    return { tongPlaceAttendanceCount, count };
  }

  //현장 출근자 수 찾기
  async getSumofTongPlaceAttendanceCount(
    params: getSumofTongPlaceAttendanceDto,
    startDate: Date,
    endDate: Date,
    queryRunner?: QueryRunner,
  ): Promise<{
    totalSum: number;
    firstAttendance: number;
    leaveWorkRate: number;
  }> {
    const queryBuilder = this.createQueryBuilder(
      'tong_place_attendance_count',
      queryRunner,
    );

    const result = await queryBuilder
      .select([
        'SUM(tong_place_attendance_count.counting) AS totalSum',
        'SUM(tong_place_attendance_count.firstAttendanceAdministratorCounting + tong_place_attendance_count.firstAttendanceCommonMemberCounting) AS firstAttendance',
        'SUM(tong_place_attendance_count.leaveWorkCounting) AS leaveWorkSum',
      ])
      .where('tong_place_attendance_count.tongPlaceUUID = :tongPlaceUUID', {
        tongPlaceUUID: params.tongPlaceUUID,
      })
      .andWhere(
        'tong_place_attendance_count.targetDay BETWEEN :startDate AND :endDate',
        {
          startDate: startDate,
          endDate: endDate,
        },
      )
      .getRawOne();

    const leaveWorkRate =
      (Number(result.leaveWorkSum) / Number(result.totalSum)) * 100;
    return {
      totalSum: Number(result.totalSum) || 0,
      firstAttendance: Number(result.firstAttendance) || 0,
      leaveWorkRate: isNaN(leaveWorkRate) ? null : leaveWorkRate,
    };
  }
}
