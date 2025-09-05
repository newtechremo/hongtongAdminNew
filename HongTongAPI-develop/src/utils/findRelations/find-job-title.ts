import { FindOneOptions, QueryRunner, Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { JobTitle } from '../../handler/job-titles/entities/job-title.entity';
import { JobTitleDefaultSelect } from '../../handler/job-titles/constants/job-title.default-select';

export const findJobTitle = async (
  jobTitleUUID: string,
  jobTitlesRepository: Repository<JobTitle>,
  queryRunner?: QueryRunner,
): Promise<JobTitle> => {
  const findOneOption: FindOneOptions<JobTitle> = {
    select: JobTitleDefaultSelect,
    where: { uuid: jobTitleUUID },
  };
  let jobTitle: JobTitle;
  if (queryRunner) {
    jobTitle = await queryRunner.manager.findOne<JobTitle>(
      JobTitle,
      findOneOption,
    );
  } else {
    jobTitle = await jobTitlesRepository.findOne(findOneOption);
  }
  if (!jobTitle) {
    throw new NotFoundException({
      message: `${NOT_FOUND_RESPONSE_MESSAGE} job title.`,
    });
  }
  return jobTitle;
};
