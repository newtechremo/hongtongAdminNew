import { TongPlaceJobTitleDefaultSelect } from './tong-place-job-title.default-select';
import { FindOptionsSelect } from 'typeorm';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { TongPlaceJobTitle } from '../entities/tong-place-job-title.entity';

export const TongPlaceJobTitleWithJobTitleSelect: FindOptionsSelect<TongPlaceJobTitle> =
  {
    ...TongPlaceJobTitleDefaultSelect,
    jobTitle: JobTitleDefaultSelect,
  };
