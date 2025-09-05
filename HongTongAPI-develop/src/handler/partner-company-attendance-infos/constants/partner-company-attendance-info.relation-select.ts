import { FindOptionsSelect } from 'typeorm';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { PartnerCompanyAttendanceInfoDefaultSelect } from './partner-company-attendance-info.default-select';
import { PartnerCompanyAttendanceInfo } from '../entities/partner-company-attendance-info.entity';

export const PartnerCompanyAttendanceInfoWithTeamAndJobTitleSelect: FindOptionsSelect<PartnerCompanyAttendanceInfo> =
  {
    ...PartnerCompanyAttendanceInfoDefaultSelect,
    team: TeamDefaultSelect,
    jobTitle: JobTitleDefaultSelect,
  };
