import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyAttendanceCount } from './entities/partner-company-attendance-count.entity';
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
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { PartnerCompanyAttendanceCountWithPK } from './constants/partner-company-attendance-count.default-select';
import { CreatePartnerCompanyAttendanceCountDto } from '../attendance-counts/dto/create-attendance-counts.dto';
import { FindPartnerCompanyAttendanceCountDto } from '../attendance-counts/dto/find-attendance-counts.dto';
import { UpdatePartnerCompanyAttendanceCountDto } from '../attendance-counts/dto/update-attendance-counts.dto';
import { findPartnerCompany } from '../../utils/findRelations/find-partner-company';
import { FindPartnerCompanyDto } from '../partner-companies/dto/find-partner-company.dto';
import { GetAttendanceCountsWithRangeDto } from '../attendance-counts/dto/get-attendance-counts-with-date.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { GetPageNo } from '../../utils/PageNationUtils';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { findTongPlace } from '../../utils/findRelations/find-tong-place';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import * as moment from 'moment-timezone';

@Injectable()
export class PartnerCompanyAttendanceCountsService {
  constructor(
    @Inject(PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY)
    private partnerCompanyAttendanceCountsRepository: Repository<PartnerCompanyAttendanceCount>,
    @Inject(PARTNER_COMPANIES_REPOSITORY)
    private partnerCompaniesRepository: Repository<PartnerCompany>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
  ) {}

  async createPartnerCompanyAttendanceCount(
    params: CreatePartnerCompanyAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendanceCount> {
    const partnerCompany = await findPartnerCompany(
      params.partnerCompanyUUID,
      this.partnerCompaniesRepository,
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
      const partnerCompanyAttendanceCount = queryRunner.manager.create(
        PartnerCompanyAttendanceCount,
      );
      partnerCompanyAttendanceCount.targetDay = targetDay;
      partnerCompanyAttendanceCount.targetDayUTC = targetDayUTC;
      partnerCompanyAttendanceCount.partnerCompany = partnerCompany;
      partnerCompanyAttendanceCount.tongPlace = tongPlace;
      await queryRunner.manager.save(
        PartnerCompanyAttendanceCount,
        partnerCompanyAttendanceCount,
      );
      return partnerCompanyAttendanceCount;
    } else {
      const partnerCompanyAttendanceCount =
        this.partnerCompanyAttendanceCountsRepository.create();
      partnerCompanyAttendanceCount.targetDay = targetDay;
      partnerCompanyAttendanceCount.targetDayUTC = targetDayUTC;
      partnerCompanyAttendanceCount.partnerCompany = partnerCompany;
      partnerCompanyAttendanceCount.tongPlace = tongPlace;
      await partnerCompanyAttendanceCount.save();
      return partnerCompanyAttendanceCount;
    }
  }

  async findOnePartnerCompanyAttendanceCount(
    params: FindPartnerCompanyAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendanceCount> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (key === 'partnerCompanyUUID') {
          where['partnerCompany'] = Equal(value);
        } else if (key === 'tongPlaceUUID') {
          where['tongPlace'] = Equal(value);
        } else {
          where[key] = value;
        }
      }
    });
    let partnerCompanyAttendanceCount: PartnerCompanyAttendanceCount;
    const findOneOption: FindOneOptions<PartnerCompanyAttendanceCount> = {
      select: PartnerCompanyAttendanceCountWithPK,
      where,
    };
    if (queryRunner) {
      partnerCompanyAttendanceCount =
        await queryRunner.manager.findOne<PartnerCompanyAttendanceCount>(
          PartnerCompanyAttendanceCount,
          findOneOption,
        );
    } else {
      partnerCompanyAttendanceCount =
        await this.partnerCompanyAttendanceCountsRepository.findOne(
          findOneOption,
        );
    }
    return partnerCompanyAttendanceCount;
  }

  async updatePartnerCompanyAttendanceCount(
    params: UpdatePartnerCompanyAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendanceCount> {
    const findParams = new FindPartnerCompanyAttendanceCountDto(params);
    const partnerCompanyAttendanceCount =
      await this.findOnePartnerCompanyAttendanceCount(findParams, queryRunner);
    if (!partnerCompanyAttendanceCount) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company attendance count.`,
      });
    }

    const updateFields = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && !isNaN(value)) {
        if (key.includes('targetDay') || key.includes('UUID')) return;
        updateFields[key] = partnerCompanyAttendanceCount[key] + value;
        partnerCompanyAttendanceCount[key] += value;
      }
    });
    if (queryRunner) {
      await queryRunner.manager.update(
        PartnerCompanyAttendanceCount,
        {
          targetDay: params.targetDay,
          partnerCompany: partnerCompanyAttendanceCount.partnerCompany,
          tongPlace: partnerCompanyAttendanceCount.tongPlace,
        },
        updateFields,
      );
      return partnerCompanyAttendanceCount;
    } else {
      await this.partnerCompanyAttendanceCountsRepository.update(
        {
          targetDay: params.targetDay,
          partnerCompany: partnerCompanyAttendanceCount.partnerCompany,
          tongPlace: partnerCompanyAttendanceCount.tongPlace,
        },
        updateFields,
      );
      return partnerCompanyAttendanceCount;
    }
  }
  /**
   * targetDay, targetDay UTC 조회와 업데이트 로직 분리 위한 코드
   * @param params
   * @param findParams
   * @param queryRunner
   */
  async updatePartnerCompanyAttendanceCountByFindParams(
    params: UpdatePartnerCompanyAttendanceCountDto,
    findParams: FindPartnerCompanyAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendanceCount> {
    const partnerCompanyAttendanceCount =
      await this.findOnePartnerCompanyAttendanceCount(findParams, queryRunner);
    if (!partnerCompanyAttendanceCount) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company attendance count.`,
      });
    }

    const updateFields = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && !isNaN(value)) {
        if (key.includes('targetDay') || key.includes('UUID')) return;
        updateFields[key] = partnerCompanyAttendanceCount[key] + value;
        partnerCompanyAttendanceCount[key] += value;
      }
    });
    if (queryRunner) {
      await queryRunner.manager.update(
        PartnerCompanyAttendanceCount,
        {
          targetDay: params.targetDay,
          partnerCompany: Equal(params.partnerCompanyUUID),
          tongPlace: Equal(params.tongPlaceUUID),
        },
        updateFields,
      );
      return partnerCompanyAttendanceCount;
    } else {
      await this.partnerCompanyAttendanceCountsRepository.update(
        {
          targetDay: params.targetDay,
          partnerCompany: Equal(params.partnerCompanyUUID),
          tongPlace: Equal(params.tongPlaceUUID),
        },
        updateFields,
      );
      return partnerCompanyAttendanceCount;
    }
  }
  async increasePartnerCompanyAttendanceCount(
    params: UpdatePartnerCompanyAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendanceCount> {
    const findParams = new FindPartnerCompanyAttendanceCountDto(params);
    const partnerCompanyAttendanceCount =
      await this.findOnePartnerCompanyAttendanceCount(findParams, queryRunner);
    if (!partnerCompanyAttendanceCount) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company attendance count.`,
      });
    }

    const updateFields = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key.includes('targetDay') || key.includes('UUID')) return;
        if (value !== 0 && !isNaN(value) && value !== undefined)
          updateFields[key] = () => `${key} + 1`;
        partnerCompanyAttendanceCount[key] += value;
      }
    });
    if (queryRunner) {
      await queryRunner.manager
        .createQueryBuilder()
        .update(PartnerCompanyAttendanceCount)
        .set(updateFields)
        .where(
          'targetDay = :targetDay and tongPlace = :tongPlace and partnerCompany = :partnerCompany',
          {
            targetDay: params.targetDay,
            tongPlace: partnerCompanyAttendanceCount.tongPlace,
            partnerCompany: partnerCompanyAttendanceCount.partnerCompany,
          },
        )
        .execute();
      return partnerCompanyAttendanceCount;
    } else {
      await this.partnerCompanyAttendanceCountsRepository
        .createQueryBuilder()
        .update(PartnerCompanyAttendanceCount)
        .set(updateFields)
        .where(
          'targetDay = :targetDay and tongPlace = :tongPlace and partnerCompany = :partnerCompany',
          {
            targetDay: params.targetDay,
            tongPlace: partnerCompanyAttendanceCount.tongPlace,
            partnerCompany: partnerCompanyAttendanceCount.partnerCompany,
          },
        )
        .execute();
      return partnerCompanyAttendanceCount;
    }
  }
  async decreasePartnerCompanyAttendanceCount(
    params: UpdatePartnerCompanyAttendanceCountDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendanceCount> {
    const findParams = new FindPartnerCompanyAttendanceCountDto(params);
    const partnerCompanyAttendanceCount =
      await this.findOnePartnerCompanyAttendanceCount(findParams, queryRunner);
    if (!partnerCompanyAttendanceCount) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company attendance count.`,
      });
    }
    const updateFields = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key.includes('targetDay') || key.includes('UUID')) return;
        if (value !== 0 && !isNaN(value) && value !== undefined)
          updateFields[key] = () => `${key} - 1`;
        partnerCompanyAttendanceCount[key] += value;
      }
    });
    if (queryRunner) {
      await queryRunner.manager
        .createQueryBuilder()
        .update(PartnerCompanyAttendanceCount)
        .set(updateFields)
        .where(
          'targetDay = :targetDay and tongPlace = :tongPlace and partnerCompany = :partnerCompany',
          {
            targetDay: params.targetDay,
            tongPlace: partnerCompanyAttendanceCount.tongPlace,
            partnerCompany: partnerCompanyAttendanceCount.partnerCompany,
          },
        )
        .execute();
      return partnerCompanyAttendanceCount;
    } else {
      await this.partnerCompanyAttendanceCountsRepository
        .createQueryBuilder()
        .update(PartnerCompanyAttendanceCount)
        .set(updateFields)
        .where(
          'targetDay = :targetDay and tongPlace = :tongPlace and partnerCompany = :partnerCompany',
          {
            targetDay: params.targetDay,
            tongPlace: partnerCompanyAttendanceCount.tongPlace,
            partnerCompany: partnerCompanyAttendanceCount.partnerCompany,
          },
        )
        .execute();
      return partnerCompanyAttendanceCount;
    }
  }

  async getPartnerCompanyAttendanceCountsWithRange(
    params: FindPartnerCompanyDto,
    tongPlaceParams: FindTongPlaceDto,
    query: GetAttendanceCountsWithRangeDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    partnerCompanyAttendanceCount: PartnerCompanyAttendanceCount[];
    count: number;
  }> {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const findManyOption: FindManyOptions<PartnerCompanyAttendanceCount> = {
      select: PartnerCompanyAttendanceCountWithPK,
      where: {
        targetDayUTC: And(
          MoreThanOrEqual(query.startDate),
          LessThan(query.endDate),
        ),
        partnerCompany: params.partnerCompanyUUID,
        tongPlace: tongPlaceParams.tongPlaceUUID,
      },
      skip: GetPageNo(query.page) * pageItemCount,
      take: pageItemCount,
      order: { targetDay: 'DESC' },
    };
    if (queryRunner) {
      const [partnerCompanyAttendanceCount, count] =
        await queryRunner.manager.findAndCount(
          PartnerCompanyAttendanceCount,
          findManyOption,
        );
      return { partnerCompanyAttendanceCount, count };
    } else {
      const [partnerCompanyAttendanceCount, count] =
        await this.partnerCompanyAttendanceCountsRepository.findAndCount(
          findManyOption,
        );
      return { partnerCompanyAttendanceCount, count };
    }
  }
}
