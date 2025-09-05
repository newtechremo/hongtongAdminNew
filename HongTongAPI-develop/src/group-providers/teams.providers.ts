import { ConfigService } from '@nestjs/config';
import { ContractorPermissionsService } from '../handler/contractor-permissions/contractor-permissions.service';
import { ContractorPermissionProfilesService } from '../handler/contractor-permission-profiles/contractor-permission-profiles.service';
import { TongPlacePermissionsService } from '../handler/tong-place-permissions/tong-place-permissions.service';
import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { PartnerCompanyPermissionsService } from '../handler/partner-company-permissions/partner-company-permissions.service';
import { PartnerCompanyPermissionProfilesService } from '../handler/partner-company-permission-profiles/partner-company-permission-profiles.service';
import { TeamPermissionsService } from '../handler/team-permissions/team-permissions.service';
import { TeamPermissionProfilesService } from '../handler/team-permission-profiles/team-permission-profiles.service';
import { PermissionsService } from '../handler/permissions/permissions.service';
import { TeamsService } from '../handler/teams/teams.service';
import { ContractorTeamsService } from '../handler/contractor-teams/contractor-teams.service';
import { TongPlaceTeamsService } from '../handler/tong-place-teams/tong-place-teams.service';
import { PartnerCompanyTeamsService } from '../handler/partner-company-teams/partner-company-teams.service';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { UsersService } from '../handler/users/users.service';
import { ProfilesService } from '../handler/profiles/profiles.service';

export const teamsProviders = [
  TeamsService,
  ProfilesService,
  ContractorTeamsService,
  PermissionsService,
  ContractorPermissionsService,
  ContractorPermissionProfilesService,
  PartnerCompanyPermissionsService,
  PartnerCompanyPermissionProfilesService,
  PartnerCompanyTeamsService,
  PartnerCompanyJoinToTongPlacesService,
  TongPlacePermissionsService,
  TongPlacePermissionProfilesService,
  TongPlaceTeamsService,
  TeamPermissionsService,
  TeamPermissionProfilesService,
  ConfigService,
  UsersService,
];
