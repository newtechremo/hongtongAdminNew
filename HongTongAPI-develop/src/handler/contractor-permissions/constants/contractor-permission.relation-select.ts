import { FindOptionsSelect } from 'typeorm';
import { ContractorPermission } from '../entities/contractor-permission.entity';
import { UserWithProfileWithOutPasswordSelect } from '../../users/constants/user.relation-select';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
import { ContractorDefaultSelect } from '../../contractors/constants/contractor.default-select';
import { ContractorPermissionDefaultSelect } from './contractor-permission.default-select';

export const ContractorPermissionWithContractorSelect: FindOptionsSelect<ContractorPermission> =
  {
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    state: true,
    role: true,
    contractor: ContractorDefaultSelect,
  };
export const ContractorPermissionFindContractorPermissionListSelect: FindOptionsSelect<ContractorPermission> =
  {
    ...ContractorPermissionDefaultSelect,
    contractor: ContractorDefaultSelect,
    user: UserWithProfileWithOutPasswordSelect,
    provider: UserWithProfileWithOutPasswordSelect,
    jobTitle: JobTitleDefaultSelect,
    team: TeamDefaultSelect,
  };
export const ContractorPermissionFindContractorPermissionForSendInitStateSelect: FindOptionsSelect<ContractorPermission> =
  {
    ...ContractorPermissionDefaultSelect,
    user: UserWithProfileWithOutPasswordSelect,
  };
