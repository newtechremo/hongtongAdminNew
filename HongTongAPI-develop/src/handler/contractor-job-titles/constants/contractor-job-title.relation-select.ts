import { FindOptionsSelect } from 'typeorm';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { ContractorJobTitle } from '../entities/contractor-job-title.entity';
import { ContractorJobTitleDefaultSelect } from './contractor-job-title.default-select';

export const ContractorJobTitleWithJobTitleSelect: FindOptionsSelect<ContractorJobTitle> =
  {
    ...ContractorJobTitleDefaultSelect,
    jobTitle: JobTitleDefaultSelect,
  };
