import { FindOptionsSelect } from 'typeorm';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { ContractorAttendanceInfo } from '../entities/contractor-attendance-info.entity';
import { ContractorAttendanceInfoDefaultSelect } from './contractor-attendance-info.default-select';

export const ContractorAttendanceInfoWithTeamAndJobTitleSelect: FindOptionsSelect<ContractorAttendanceInfo> =
  {
    ...ContractorAttendanceInfoDefaultSelect,
    team: TeamDefaultSelect,
    jobTitle: JobTitleDefaultSelect,
  };
