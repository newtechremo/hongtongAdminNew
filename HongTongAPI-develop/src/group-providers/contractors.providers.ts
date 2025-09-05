import { ContractorsService } from '../handler/contractors/contractors.service';
import { ContractorPermissionsService } from '../handler/contractor-permissions/contractor-permissions.service';
import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { TongPlacePermissionsService } from '../handler/tong-place-permissions/tong-place-permissions.service';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';
import { permissionsProviders } from './permissions.providers';
import { partnerCompanyJoinToTongPlacesProviders } from './partner-company-join-to-tong-places.providers';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../handler/users/users.service';
import { ProfilesService } from '../handler/profiles/profiles.service';

export const contractorsProviders = [
  ...permissionsProviders,
  ...partnerCompanyJoinToTongPlacesProviders,
  ProfilesService,
  ContractorsService,
  ContractorPermissionsService,
  TongPlacesService,
  TongPlacePermissionsService,
  TongPlacePermissionProfilesService,
  ConfigService,
  UsersService,
];
