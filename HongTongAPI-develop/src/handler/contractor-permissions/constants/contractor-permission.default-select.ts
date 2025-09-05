import { FindOptionsSelect } from 'typeorm';
import { ContractorPermission } from '../entities/contractor-permission.entity';
import { PartnerCompanyPermission } from '../../partner-company-permissions/entities/partner-company-permission.entity';

export const ContractorPermissionDefaultSelect: FindOptionsSelect<ContractorPermission> =
  {
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    state: true,
    role: true,
  };

export const ContractorPermissionWithPKSelect: FindOptionsSelect<ContractorPermission> =
  {
    ...ContractorPermissionDefaultSelect,
    user: true,
    contractor: true,
  };

export const ContractorPermissionTokenSelect: FindOptionsSelect<ContractorPermission> =
  {
    role: true,
    contractor: {
      uuid: true,
    },
  };
export const ContractorPermissionRoleCheckSelect: FindOptionsSelect<ContractorPermission> =
  {
    uuid: true,
    role: true,
    user: true,
    state: true,
    contractor: true,
  };
