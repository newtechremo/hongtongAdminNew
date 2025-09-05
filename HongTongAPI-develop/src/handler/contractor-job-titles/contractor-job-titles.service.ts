import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateContractorJobTitleDto } from './dto/create-contractor-job-title.dto';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  JOB_TITLES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { ContractorJobTitle } from './entities/contractor-job-title.entity';
import { FindOneOptions, QueryRunner, Repository } from 'typeorm';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { FindContractorJobTitleDto } from './dto/find-contractor-job-title.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { SearchContractorJobTitleByKeywordConditionBuilder } from './utils/searchContractorJobTitleByKeywordConditionBuilder';
import { GetContractorJobTitleQueryDto } from './dto/getContractorJobTitleByKeywordQuery.dto';
import { ContractorJobTitleWithJobTitleSelect } from './constants/contractor-job-title.relation-select';
import { GetPageNo } from '../../utils/PageNationUtils';
import { JobTitleDefaultSelect } from '../job-titles/constants/job-title.default-select';
import { ContractorDefaultSelect } from '../contractors/constants/contractor.default-select';
import { ContractorJobTitleDefaultSelect } from './constants/contractor-job-title.default-select';

@Injectable()
export class ContractorJobTitlesService {
  constructor(
    @Inject(CONTRACTOR_JOB_TITLES_REPOSITORY)
    private contractorJobTitlesRepository: Repository<ContractorJobTitle>,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
    @Inject(CONTRACTORS_REPOSITORY)
    private contractorsRepository: Repository<Contractor>,
  ) {}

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
  async findContractor(
    contractorUUID: string,
    queryRunner?: QueryRunner,
  ): Promise<Contractor> {
    let contractor: Contractor;
    const findOneOption: FindOneOptions<Contractor> = {
      select: ContractorDefaultSelect,
      where: {
        uuid: contractorUUID,
      },
    };
    if (queryRunner) {
      contractor = await queryRunner.manager.findOne<Contractor>(
        Contractor,
        findOneOption,
      );
    } else {
      contractor = await this.contractorsRepository.findOne(findOneOption);
    }
    if (!contractor) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
      });
    }
    return contractor;
  }

  async createContractorJobTitle(
    params: CreateContractorJobTitleDto,
    queryRunner?: QueryRunner,
  ) {
    const [jobTitle, contractor] = await Promise.all([
      this.findJobTitle(params.jobTitleUUID, queryRunner),
      this.findContractor(params.contractorUUID, queryRunner),
    ]);
    if (queryRunner) {
      const contractorJobTitle = queryRunner.manager.create(ContractorJobTitle);

      contractorJobTitle.jobTitle = Promise.resolve(jobTitle);
      contractorJobTitle.contractor = Promise.resolve(contractor);
      await queryRunner.manager.save(ContractorJobTitle, contractorJobTitle);
      return contractorJobTitle;
    } else {
      const contractorJobTitle = this.contractorJobTitlesRepository.create();
      contractorJobTitle.jobTitle = Promise.resolve(jobTitle);
      contractorJobTitle.contractor = Promise.resolve(contractor);
      await contractorJobTitle.save();
      return contractorJobTitle;
    }
  }

  async findContractorJobTitle(
    params: FindContractorJobTitleDto,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const contractorJobTitle =
        await queryRunner.manager.findOne<ContractorJobTitle>(
          ContractorJobTitle,
          {
            select: ContractorJobTitleDefaultSelect,
            where: {
              uuid: params.contractorJobTitleUUID,
            },
          },
        );
      if (!contractorJobTitle) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor job title.`,
        });
      }
      return contractorJobTitle;
    } else {
      const contractorJobTitle =
        await this.contractorJobTitlesRepository.findOne({
          select: ContractorJobTitleDefaultSelect,
          where: {
            uuid: params.contractorJobTitleUUID,
          },
        });
      if (!contractorJobTitle) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor job title.`,
        });
      }
      return contractorJobTitle;
    }
  }

  async getContractorJobTitle(query: GetContractorJobTitleQueryDto) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder =
      new SearchContractorJobTitleByKeywordConditionBuilder();
    whereBuilder.setContractorCondition(query.contractorUUID);
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    const where = whereBuilder.build();
    const [jobTitle, count] =
      await this.contractorJobTitlesRepository.findAndCount({
        select: ContractorJobTitleWithJobTitleSelect,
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
      });
    // attendance는 jobTitle과 relation이기 때문에 jobTitle의 uuid로 변경해준다.
    const contractorJobTitle = await Promise.all(
      jobTitle.map(async (item) => {
        return await item.jobTitle;
      }),
    );
    return { jobTitle: contractorJobTitle, count };
  }
}
