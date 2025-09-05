import { USER_TYPE } from '../../users/enum/user-type.enum';
import { GENDER_ENUM } from '../../../settings/QuotaManager';

export type GetAllMergedPermissionsWithProfileItemType = {
  permissionType:
    | 'ContractorPermission'
    | 'PartnerCompanyPermission'
    | 'TongPlacePermission';
  permissionUUID: string;
  userUUID: string;
  role: keyof typeof USER_TYPE;
  permissionResourceUUID: string;
  permissionProfileType:
    | 'ContractorPermissionProfile'
    | 'PartnerCompanyPermissionProfile'
    | 'TongPlacePermissionProfile';
  permissionProfileUUID: string;
  name: string;
  birthDay: Date;
  gender: keyof typeof GENDER_ENUM;
  phone: string;
  affiliation: string;
  tongPlaceName?: string | null;
};
export type GetAllMergedPermissionsWithProfiles =
  Array<GetAllMergedPermissionsWithProfileItemType>;
