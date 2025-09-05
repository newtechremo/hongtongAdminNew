import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateTongPlaceJobTitleDto } from './dto/create-tong-place-job-title.dto';
import {
  JOB_TITLES_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlaceJobTitle } from './entities/tong-place-job-title.entity';
import {
  FindManyOptions,
  FindOneOptions,
  QueryRunner,
  Repository,
} from 'typeorm';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { FindTongPlaceJobTitleDto } from './dto/find-tong-place-job-title.dto';
import { GetTongPlaceJobTitleQueryDto } from './dto/getTongPlaceJobTitleByKeywordQuery.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { SearchTongPlaceJobTitleByKeywordConditionBuilder } from './utils/searchTongPlaceJobTitleByKeywordConditionBuilder';
import { TongPlaceJobTitleWithJobTitleSelect } from './constants/tong-place-job-title.relation-select';
import { GetPageNo } from '../../utils/PageNationUtils';
import { JobTitleDefaultSelect } from '../job-titles/constants/job-title.default-select';
import { TongPlaceDefaultSelect } from '../tong-places/constants/tong-place.default-select';

@Injectable()
export class TongPlaceJobTitlesService {
  constructor(
    @Inject(TONG_PLACE_JOB_TITLES_REPOSITORY)
    private tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
  ) {}
  find(
    findManyOptions: FindManyOptions<TongPlaceJobTitle>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(TongPlaceJobTitle, findManyOptions);
    return this.tongPlaceJobTitlesRepository.find(findManyOptions);
  }
  findAndCount(
    findManyOptions: FindManyOptions<TongPlaceJobTitle>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        TongPlaceJobTitle,
        findManyOptions,
      );
    return this.tongPlaceJobTitlesRepository.findAndCount(findManyOptions);
  }
  findOne(
    findOneOptions: FindOneOptions<TongPlaceJobTitle>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(TongPlaceJobTitle, findOneOptions);
    return this.tongPlaceJobTitlesRepository.findOne(findOneOptions);
  }
  async findJobTitle(
    jobTitleUUID: string,
    queryRunner?: QueryRunner,
  ): Promise<JobTitle> {
    let jobTitle: JobTitle;
    const findOneOption: FindOneOptions<JobTitle> = {
      select: JobTitleDefaultSelect,
      where: {
        uuid: jobTitleUUID,
      },
    };
    if (queryRunner) {
      jobTitle = await queryRunner.manager.findOne<JobTitle>(
        JobTitle,
        findOneOption,
      );
    } else {
      jobTitle = await this.jobTitlesRepository.findOne(findOneOption);
    }
    if (!jobTitle) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} job title.`,
      });
    }
    return jobTitle;
  }
  async findTongPlace(
    tongPlaceUUID: string,
    queryRunner?: QueryRunner,
  ): Promise<TongPlace> {
    let tongPlace: TongPlace;
    const findOneOption: FindOneOptions<TongPlace> = {
      select: TongPlaceDefaultSelect,
      where: {
        uuid: tongPlaceUUID,
      },
    };
    if (queryRunner) {
      tongPlace = await queryRunner.manager.findOne<TongPlace>(
        TongPlace,
        findOneOption,
      );
    } else {
      tongPlace = await this.tongPlacesRepository.findOne(findOneOption);
    }
    if (!tongPlace) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
      });
    }
    return tongPlace;
  }

  async createTongPlaceJobTitle(
    params: CreateTongPlaceJobTitleDto,
    queryRunner?: QueryRunner,
  ) {
    const [jobTitle, tongPlace] = await Promise.all([
      this.findJobTitle(params.jobTitleUUID, queryRunner),
      this.findTongPlace(params.tongPlaceUUID, queryRunner),
    ]);
    if (queryRunner) {
      const tongPlaceJobTitle = queryRunner.manager.create(TongPlaceJobTitle);
      tongPlaceJobTitle.jobTitle = Promise.resolve(jobTitle);
      tongPlaceJobTitle.tongPlace = Promise.resolve(tongPlace);
      await queryRunner.manager.save(TongPlaceJobTitle, tongPlaceJobTitle);
      return tongPlaceJobTitle;
    } else {
      const tongPlaceJobTitle = this.tongPlaceJobTitlesRepository.create();
      tongPlaceJobTitle.jobTitle = Promise.resolve(jobTitle);
      tongPlaceJobTitle.tongPlace = Promise.resolve(tongPlace);
      await tongPlaceJobTitle.save();
      return tongPlaceJobTitle;
    }
  }

  async findTongPlaceJobTitle(
    params: FindTongPlaceJobTitleDto,
    queryRunner?: QueryRunner,
  ) {
    const tongPlaceJobTitle = await this.findOne(
      {
        where: {
          uuid: params.tongPlaceJobTitleUUID,
        },
      },
      queryRunner,
    );
    if (!tongPlaceJobTitle) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place job title.`,
      });
    }
    return tongPlaceJobTitle;
  }

  async getTongPlaceJobTitle(
    query: GetTongPlaceJobTitleQueryDto,
    queryRunner?: QueryRunner,
  ) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder = new SearchTongPlaceJobTitleByKeywordConditionBuilder();
    whereBuilder.setTongPlaceCondition(query.tongPlaceUUID);
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    const where = whereBuilder.build();
    const [jobTitle, count] = await this.findAndCount(
      {
        select: TongPlaceJobTitleWithJobTitleSelect,
        where,
        skip: GetPageNo(query.page) * pageItemCount,
        take: pageItemCount,
        order: {
          jobTitle: {
            category: 'ASC',
          },
        },
        relations: {
          jobTitle: true,
        },
      },
      queryRunner,
    );
    // attendance는 jobTitle과 relation이기 때문에 jobTitle의 uuid로 변경해준다.
    const tongPlaceJobTitle = await Promise.all(
      jobTitle.map(async (item) => {
        return await item.jobTitle;
      }),
    );
    return { jobTitle: tongPlaceJobTitle, count };
  }
}
