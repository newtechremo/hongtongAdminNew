import { ContractorJobTitlesService } from '../handler/contractor-job-titles/contractor-job-titles.service';
import { JobTitlesService } from '../handler/job-titles/job-titles.service';
import { TongPlaceJobTitlesService } from '../handler/tong-place-job-titles/tong-place-job-titles.service';

export const jobTitlesProviders = [
  JobTitlesService,
  ContractorJobTitlesService,
  TongPlaceJobTitlesService,
];
