import { UsersService } from '../handler/users/users.service';
import { ConfigService } from '@nestjs/config';
import { cognitoProvider } from '../aws/cognito.provider';
import { ProfilesService } from '../handler/profiles/profiles.service';
import { PartnerCompaniesService } from '../handler/partner-companies/partner-companies.service';
import { PermissionsService } from '../handler/permissions/permissions.service';
import { permissionsProviders } from './permissions.providers';
import { attendancesProviders } from './attendances.provider';
import { attendanceCountsProviders } from './attendance-counts.provider';

export const partnerCompanyPermissionsProviders = [
  PartnerCompaniesService,
  PermissionsService,
  ProfilesService,
  UsersService,
  ConfigService,
  ...permissionsProviders,
  ...attendancesProviders,
  ...attendanceCountsProviders,
  ...cognitoProvider,
];
