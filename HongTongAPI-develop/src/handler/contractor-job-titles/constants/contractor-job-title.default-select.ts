import { FindOptionsSelect } from 'typeorm';
import { ContractorJobTitle } from '../entities/contractor-job-title.entity';

export const ContractorJobTitleDefaultSelect: FindOptionsSelect<ContractorJobTitle> =
  {
    id: true,
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
