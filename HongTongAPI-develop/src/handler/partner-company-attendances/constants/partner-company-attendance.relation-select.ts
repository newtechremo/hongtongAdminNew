import {
  PartnerCompanyAttendanceWithPKSelect,
  PartnerCompanyAttendanceDefaultSelect,
} from './partner-company-attendance.default-select';
import { FindOptionsSelect } from 'typeorm';
import { UserWithoutPasswordSelect } from '../../users/constants/user.default-select';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
import { PartnerCompanyAttendance } from '../entities/partner-company-attendance.entity';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { PartnerCompanyDefaultSelect } from '../../partner-companies/constants/partner-company.default-select';
import { UserWithProfileWithOutPasswordSelect } from '../../users/constants/user.relation-select';
import { TongPlaceDefaultSelect } from '../../tong-places/constants/tong-place.default-select';

export const PartnerCompanyAttendanceWithRelationSelect: FindOptionsSelect<PartnerCompanyAttendance> =
  {
    ...PartnerCompanyAttendanceDefaultSelect,
    partnerCompany: PartnerCompanyDefaultSelect,
    user: UserWithProfileWithOutPasswordSelect,
    team: TeamDefaultSelect,
    jobTitle: JobTitleDefaultSelect,
    tongPlace: TongPlaceDefaultSelect,
  };

export const PartnerCompanyAttendanceWithUserTeamSelect: FindOptionsSelect<PartnerCompanyAttendance> =
  {
    ...PartnerCompanyAttendanceWithPKSelect,
    user: UserWithoutPasswordSelect,
    team: TeamDefaultSelect,
  };
