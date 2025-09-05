import { TongPlacePermissionsService } from '../handler/tong-place-permissions/tong-place-permissions.service';
import { PartnerCompaniesService } from '../handler/partner-companies/partner-companies.service';
import { PermissionsService } from '../handler/permissions/permissions.service';
import { ProfilesService } from '../handler/profiles/profiles.service';
import { UsersService } from '../handler/users/users.service';
import { ConfigService } from '@nestjs/config';
import { permissionsProviders } from './permissions.providers';
import { cognitoProvider } from '../aws/cognito.provider';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';
import { ContractorsService } from '../handler/contractors/contractors.service';

export const tongPlacePermissionsProviders = [
  PartnerCompaniesService,
  PermissionsService,
  ProfilesService,
  UsersService,
  ConfigService,
  TongPlacePermissionsService,
  TongPlacesService,
  ContractorsService,
  ...permissionsProviders,
  ...cognitoProvider,
];
