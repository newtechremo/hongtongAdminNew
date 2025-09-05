import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  DEFAULT_JOB_TITLE_TEMPLATES,
  JOB_TITLES_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { JobTitle } from './entities/job-title.entity';
import { QueryRunner, Repository } from 'typeorm';
import { CreateJobTitleDto } from './dto/create-job-title.dto';
import { FindJobTitleDto } from './dto/find-job-title.dto';
import { JobTitleDefaultSelect } from './constants/job-title.default-select';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { JOB_TITLE_CATEGORY } from './enum/job-title-category.enum';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { JobTitleDefaultTemplatesProviderReturnType } from './job-title-default-templates.provider';

@Injectable()
export class JobTitlesService {
  constructor(
    @Inject(DEFAULT_JOB_TITLE_TEMPLATES)
    private defaultJobTitleTemplates: JobTitleDefaultTemplatesProviderReturnType,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
    @Inject(CONTRACTOR_JOB_TITLES_REPOSITORY)
    private contractorJobTitlesRepository: Repository<ContractorJobTitle>,
    @Inject(TONG_PLACE_JOB_TITLES_REPOSITORY)
    private tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>,
  ) {}

  async createJobTitle(params: CreateJobTitleDto, queryRunner?: QueryRunner) {
    if (queryRunner) {
      const jobTitle = queryRunner.manager.create(JobTitle);
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        jobTitle[key] = value;
      });
      await queryRunner.manager.save(JobTitle, jobTitle);
      return jobTitle;
    } else {
      const jobTitle = this.jobTitlesRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        jobTitle[key] = value;
      });
      await jobTitle.save();
      return jobTitle;
    }
  }

  async findJobTitle(
    params: FindJobTitleDto,
    queryRunner?: QueryRunner,
  ): Promise<JobTitle> | null {
    if (!params.jobTitleUUID) {
      if (!JOB_TITLE_CATEGORY[params.category]) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} category is needed.`,
        });
      } else {
        if (!params.occupation && !params.position) {
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} category need occupation or position.`,
          });
        }
      }
    }
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'jobTitleUUID') where['uuid'] = value;
      else where[key] = value;
    });
    if (queryRunner) {
      const jobTitle = await queryRunner.manager.findOne<JobTitle>(JobTitle, {
        select: JobTitleDefaultSelect,
        where,
      });
      if (!jobTitle) {
        return null;
      }
      return jobTitle;
    } else {
      const jobTitle = await this.jobTitlesRepository.findOne({
        select: JobTitleDefaultSelect,
        where,
      });
      if (!jobTitle) {
        return null;
      }
      return jobTitle;
    }
  }

  async createContractorDefaultJobTitles(
    contractor: Contractor,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const contractorJobTitleEntities = this.defaultJobTitleTemplates
        .get()
        .map((defaultJotTitle) => {
          const contractorJobTitleEntity = queryRunner.manager.create(
            ContractorJobTitle,
            {},
          );
          contractorJobTitleEntity.contractor = Promise.resolve(contractor);
          contractorJobTitleEntity.jobTitle = Promise.resolve(defaultJotTitle);
          return contractorJobTitleEntity;
        });
      const contractorJobTitles = await queryRunner.manager.save(
        ContractorJobTitle,
        contractorJobTitleEntities,
      );
      return { contractorJobTitles };
    }
    const contractorJobTitleEntities = this.defaultJobTitleTemplates
      .get()
      .map((defaultJotTitle) => {
        const contractorJobTitleEntity =
          this.contractorJobTitlesRepository.create({});
        contractorJobTitleEntity.contractor = Promise.resolve(contractor);
        contractorJobTitleEntity.jobTitle = Promise.resolve(defaultJotTitle);
        return contractorJobTitleEntity;
      });
    const contractorJobTitles = await this.contractorJobTitlesRepository.save(
      contractorJobTitleEntities,
    );
    return { contractorJobTitles };
  }

  async createTongPLaceDefaultJobTitles(
    tongPlace: TongPlace,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const tongPlaceJobTitleEntities = this.defaultJobTitleTemplates
        .get()
        .map((defaultJotTitle) => {
          const tongPlaceJobTitleEntity = queryRunner.manager.create(
            TongPlaceJobTitle,
            {},
          );
          tongPlaceJobTitleEntity.tongPlace = Promise.resolve(tongPlace);
          tongPlaceJobTitleEntity.jobTitle = Promise.resolve(defaultJotTitle);
          return tongPlaceJobTitleEntity;
        });
      const tongPlaceJobTitles = await queryRunner.manager.save(
        TongPlaceJobTitle,
        tongPlaceJobTitleEntities,
      );
      return { tongPlaceJobTitles };
    }
    const tongPlaceJobTitleEntities = this.defaultJobTitleTemplates
      .get()
      .map((defaultJotTitle) => {
        const tongPlaceJobTitleEntity =
          this.tongPlaceJobTitlesRepository.create({});
        tongPlaceJobTitleEntity.tongPlace = Promise.resolve(tongPlace);
        tongPlaceJobTitleEntity.jobTitle = Promise.resolve(defaultJotTitle);
        return tongPlaceJobTitleEntity;
      });
    const tongPlaceJobTitles = await this.tongPlaceJobTitlesRepository.save(
      tongPlaceJobTitleEntities,
    );
    return { tongPlaceJobTitles };
  }
}
