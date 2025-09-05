import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  JOB_TITLES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { JobTitle } from './entities/job-title.entity';

export const jobTitlesProvider = [
  {
    provide: JOB_TITLES_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(JobTitle),
    inject: [DATA_SOURCE],
  },
];
