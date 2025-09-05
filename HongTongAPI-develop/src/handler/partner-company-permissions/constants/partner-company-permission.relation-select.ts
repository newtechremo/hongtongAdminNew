import { FindOptionsSelect } from 'typeorm';
import { PartnerCompanyPermission } from '../entities/partner-company-permission.entity';
import { UserWithProfileWithOutPasswordSelect } from '../../users/constants/user.relation-select';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
import { PartnerCompanyDefaultSelect } from '../../partner-companies/constants/partner-company.default-select';
import { PartnerCompanyPermissionDefaultSelect } from './partner-company-permission.default-select';

export const PartnerCompanyPermissionFindPartnerCompanyPermissionListSelect: FindOptionsSelect<PartnerCompanyPermission> =
  {
    ...PartnerCompanyPermissionDefaultSelect,
    partnerCompany: PartnerCompanyDefaultSelect,
    user: UserWithProfileWithOutPasswordSelect,
    provider: UserWithProfileWithOutPasswordSelect,
    jobTitle: JobTitleDefaultSelect,
    team: TeamDefaultSelect,
  };
export const PartnerCompanyPermissionFindPartnerCompanyPermissionForSendInitStateSelect: FindOptionsSelect<PartnerCompanyPermission> =
  {
    ...PartnerCompanyPermissionDefaultSelect,
    user: UserWithProfileWithOutPasswordSelect,
  };
