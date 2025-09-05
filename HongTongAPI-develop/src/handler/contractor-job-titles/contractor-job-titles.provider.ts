import { DataSource } from 'typeorm';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { ContractorJobTitle } from './entities/contractor-job-title.entity';

export const contractorJobTitlesProvider = [
  {
    provide: CONTRACTOR_JOB_TITLES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ContractorJobTitle),
    inject: [DATA_SOURCE],
  },
];
