import { FindOptionsSelect } from 'typeorm';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { UserWithoutPasswordSelect } from '../../users/constants/user.default-select';
import { PartnerCompanyPermissionProfile } from '../entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermissionProfileDefaultSelect } from './partner-company-permission-profile.default-select';
import { PartnerCompanyDefaultSelect } from '../../partner-companies/constants/partner-company.default-select';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';

export const PartnerCompanyPermissionProfileWithRelationSelect: FindOptionsSelect<PartnerCompanyPermissionProfile> =
  {
    ...PartnerCompanyPermissionProfileDefaultSelect,
    partnerCompany: PartnerCompanyDefaultSelect,
    user: UserWithoutPasswordSelect,
    jobTitle: JobTitleDefaultSelect,
    team: TeamDefaultSelect,
  };
