import { TRole } from '../guard/dto/role-guard.dto';
import { TOrganizationResourceKey } from './quota-type';

export type TJWTSocketUserDataType = {
  uuid: string;
};
export type TJWTUserDataType = any;
export type TJWTAdminDataType = any;
export type TJWTTemporaryDataType = {
  phone: string;
  code: string;
};
export type TJWTOrganizationPermissionItemType = {
  [key in TOrganizationResourceKey | 'Team']: TRole[];
};
export type TJWTPermissionType = {
  Contractor?: TJWTOrganizationPermissionItemType;
  PartnerCompany?: TJWTOrganizationPermissionItemType;
  TongPlace?: TJWTOrganizationPermissionItemType;
  Team?: TJWTOrganizationPermissionItemType;
};

export type TAuthGuardDataTypes = {
  isPassAuthGuard?: {
    AuthGuard?: boolean;
  };
  user?: TJWTUserDataType;
  admin?: TJWTAdminDataType;
};
export type TAuthGuardSocketDataTypes = {
  isPassAuthGuard?: {
    AuthGuard?: boolean;
  };
  user?: TJWTSocketUserDataType;
  admin?: TJWTAdminDataType;
};
export type TTemporaryAuthGuardType = {
  isPassAuthGuard?: {
    AuthGuard?: boolean;
  };
  temporary?: TJWTTemporaryDataType;
};
export type TPermissionGuardDataTypes = {
  isPassAuthGuard?: {
    AuthGuard?: boolean;
  };
  user?: TJWTUserDataType;
  permission?: TJWTPermissionType;
};
