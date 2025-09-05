import { FindOptionsSelect } from 'typeorm';
import { ContractorPermissionProfile } from '../entities/contractor-permission-profile.entity';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { ContractorPermissionProfileDefaultSelect } from './contractor-permission-profile.default-select';
import { ContractorDefaultSelect } from '../../contractors/constants/contractor.default-select';
import { UserWithoutPasswordSelect } from '../../users/constants/user.default-select';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';

export const ContractorPermissionProfileWithRelationSelect: FindOptionsSelect<ContractorPermissionProfile> =
  {
    ...ContractorPermissionProfileDefaultSelect,
    contractor: ContractorDefaultSelect,
    user: UserWithoutPasswordSelect,
    jobTitle: JobTitleDefaultSelect,
    team: TeamDefaultSelect,
  };
