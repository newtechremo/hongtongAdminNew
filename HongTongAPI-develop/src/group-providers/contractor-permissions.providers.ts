import { cognitoProvider } from '../aws/cognito.provider';
import { ContractorPermissionsService } from '../handler/contractor-permissions/contractor-permissions.service';
import { ContractorsService } from '../handler/contractors/contractors.service';
import { JobTitlesService } from '../handler/job-titles/job-titles.service';
import { ProfilesService } from '../handler/profiles/profiles.service';
import { TeamsService } from '../handler/teams/teams.service';
import { UsersService } from '../handler/users/users.service';
import { redisProviders } from '../redis/redis.provider';
import { ConfigService } from '@nestjs/config';
import { ContractorPermissionProfilesService } from '../handler/contractor-permission-profiles/contractor-permission-profiles.service';
import { permissionsProviders } from './permissions.providers';
import { partnerCompanyJoinToTongPlacesProviders } from './partner-company-join-to-tong-places.providers';
import { attendancesProviders } from './attendances.provider';
import { attendanceCountsProviders } from './attendance-counts.provider';

export const contractorPermissionsProviders = [
  ContractorPermissionsService,
  ...cognitoProvider,
  ...redisProviders,
  ...permissionsProviders,
  ...partnerCompanyJoinToTongPlacesProviders,
  ...attendancesProviders,
  ...attendanceCountsProviders,
  UsersService,
  ProfilesService,
  TeamsService,
  ContractorsService,
  ContractorPermissionProfilesService,
  JobTitlesService,
  ConfigService,
];
