import { ContractorPermissionProfilesService } from '../handler/contractor-permission-profiles/contractor-permission-profiles.service';
import { ContractorPermissionsService } from '../handler/contractor-permissions/contractor-permissions.service';
import { PartnerCompanyPermissionProfilesService } from '../handler/partner-company-permission-profiles/partner-company-permission-profiles.service';
import { PartnerCompanyPermissionsService } from '../handler/partner-company-permissions/partner-company-permissions.service';
import { PermissionsService } from '../handler/permissions/permissions.service';
import { TeamPermissionProfilesService } from '../handler/team-permission-profiles/team-permission-profiles.service';
import { TeamPermissionsService } from '../handler/team-permissions/team-permissions.service';
import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { TongPlacePermissionsService } from '../handler/tong-place-permissions/tong-place-permissions.service';

export const permissionsProviders = [
  ContractorPermissionsService,
  ContractorPermissionProfilesService,
  PartnerCompanyPermissionsService,
  PartnerCompanyPermissionProfilesService,
  TongPlacePermissionsService,
  TongPlacePermissionProfilesService,
  TeamPermissionsService,
  TeamPermissionProfilesService,
  PermissionsService,
];
