import { FindOptionsSelect } from 'typeorm';
import { JobTitle } from '../entities/job-title.entity';

export const JobTitleDefaultSelect: FindOptionsSelect<JobTitle> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  position: true,
  occupation: true,
  category: true,
  default: true,
  version: true,
};

export const JobTitleUUIDSelect: FindOptionsSelect<JobTitle> = {
  uuid: true,
};
