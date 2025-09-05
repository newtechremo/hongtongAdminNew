import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  DEFAULT_JOB_TITLE_TEMPLATES,
} from '../../constants/ProvideConstants';
import { JobTitle } from './entities/job-title.entity';

export type JobTitleDefaultTemplatesProviderReturnType = {
  get: () => JobTitle[];
};
export const jobTitleDefaultTemplatesProvider = [
  {
    provide: DEFAULT_JOB_TITLE_TEMPLATES,
    useFactory: async (
      dataSource: DataSource,
    ): Promise<JobTitleDefaultTemplatesProviderReturnType> => {
      const DefaultJobTitles = await dataSource
        .getRepository(JobTitle)
        .find({ where: { default: true } });
      return { get: () => DefaultJobTitles };
    },
    inject: [DATA_SOURCE],
  },
];
