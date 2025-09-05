import { FindOptionsSelect } from 'typeorm';
import { PartnerCompanyPermission } from '../entities/partner-company-permission.entity';

export const PartnerCompanyPermissionDefaultSelect: FindOptionsSelect<PartnerCompanyPermission> =
  {
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    state: true,
    role: true,
  };

export const PartnerCompanyPermissionWithPKSelect: FindOptionsSelect<PartnerCompanyPermission> =
  {
    ...PartnerCompanyPermissionDefaultSelect,
    user: true,
    partnerCompany: true,
  };

export const PartnerCompanyPermissionTokenSelect: FindOptionsSelect<PartnerCompanyPermission> =
  {
    role: true,
    partnerCompany: {
      uuid: true,
    },
  };
export const PartnerCompanyPermissionRoleCheckSelect: FindOptionsSelect<PartnerCompanyPermission> =
  {
    uuid: true,
    role: true,
    user: true,
    state: true,
    partnerCompany: true,
  };
