import { messageGateWayProvider } from '../handler/message-gate-way/message-gate-way.provider';
import { ConfigService } from '@nestjs/config';
import { ContractorPermissionsService } from '../handler/contractor-permissions/contractor-permissions.service';
import { ContractorPermissionProfilesService } from '../handler/contractor-permission-profiles/contractor-permission-profiles.service';
import { PartnerCompanyPermissionsService } from '../handler/partner-company-permissions/partner-company-permissions.service';
import { PartnerCompanyPermissionProfilesService } from '../handler/partner-company-permission-profiles/partner-company-permission-profiles.service';
import { TongPlacePermissionsService } from '../handler/tong-place-permissions/tong-place-permissions.service';
import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { TeamPermissionsService } from '../handler/team-permissions/team-permissions.service';
import { TeamPermissionProfilesService } from '../handler/team-permission-profiles/team-permission-profiles.service';
import { PermissionsService } from '../handler/permissions/permissions.service';
import { ContractorAttendancesService } from '../handler/contractor-attendances/contractor-attendances.service';
import { ContractorAttendanceInfosService } from '../handler/contractor-attendance-infos/contractor-attendance-infos.service';
import { PartnerCompanyAttendancesService } from '../handler/partner-company-attendances/partner-company-attendances.service';
import { PartnerCompanyAttendanceInfosService } from '../handler/partner-company-attendance-infos/partner-company-attendance-infos.service';
import { TongPlaceAttendancesService } from '../handler/tong-place-attendances/tong-place-attendances.service';
import { TongPlaceAttendanceInfosService } from '../handler/tong-place-attendance-infos/tong-place-attendance-infos.service';
import { AttendancesService } from '../handler/attendances/attendances.service';
import { FilesService } from '../handler/files/files.service';
import { FileShareContractorPermissionProfilesService } from '../handler/file-share-contractor-permission-profiles/file-share-contractor-permission-profiles.service';
import { FileSharePartnerCompanyPermissionProfilesService } from '../handler/file-share-partner-company-permission-profiles/file-share-partner-company-permission-profiles.service';
import { FileShareTongPlacePermissionProfilesService } from '../handler/file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { ProfilesService } from '../handler/profiles/profiles.service';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';
import { EmergencySirenTargetUsersService } from '../handler/emergency-sirens/emergency-siren-target-users.service';
import { TongPlaceEmergencySirenGateWayService } from '../handler/message-gate-way/tong-place-emergency-siren.gateway.service';
import { EmergencySirensService } from '../handler/emergency-sirens/emergency-sirens.service';

export const messageGateWayProviders = [
  ...messageGateWayProvider,
  TongPlacesService,
  ContractorPermissionsService,
  ContractorPermissionProfilesService,
  PartnerCompanyPermissionsService,
  PartnerCompanyPermissionProfilesService,
  TongPlacePermissionsService,
  TongPlacePermissionProfilesService,
  TeamPermissionsService,
  TeamPermissionProfilesService,
  PermissionsService,
  ContractorAttendancesService,
  ContractorAttendanceInfosService,
  PartnerCompanyAttendancesService,
  PartnerCompanyAttendanceInfosService,
  TongPlaceAttendancesService,
  TongPlaceAttendanceInfosService,
  AttendancesService,
  FilesService,
  FileShareContractorPermissionProfilesService,
  FileSharePartnerCompanyPermissionProfilesService,
  FileShareTongPlacePermissionProfilesService,
  ProfilesService,
  EmergencySirenTargetUsersService,
  ConfigService,
  TongPlaceEmergencySirenGateWayService,
  EmergencySirensService,
];
