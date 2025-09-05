import { DocumentsService } from '../handler/documents/documents.service';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';
import { RiskCategoriesService } from '../handler/risk-categories/risk-categories.service';
import { ContractorsService } from '../handler/contractors/contractors.service';
import { JobTitlesService } from '../handler/job-titles/job-titles.service';
import { ContractorJobTitlesService } from '../handler/contractor-job-titles/contractor-job-titles.service';
import { TongPlaceJobTitlesService } from '../handler/tong-place-job-titles/tong-place-job-titles.service';
import { ContractorPermissionsService } from '../handler/contractor-permissions/contractor-permissions.service';
import { ContractorPermissionProfilesService } from '../handler/contractor-permission-profiles/contractor-permission-profiles.service';
import { TongPlacePermissionsService } from '../handler/tong-place-permissions/tong-place-permissions.service';
import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { TongPlaceAttendancesService } from '../handler/tong-place-attendances/tong-place-attendances.service';
import { TongPlaceAttendanceInfosService } from '../handler/tong-place-attendance-infos/tong-place-attendance-infos.service';
import { PartnerCompanyPermissionsService } from '../handler/partner-company-permissions/partner-company-permissions.service';
import { PartnerCompanyPermissionProfilesService } from '../handler/partner-company-permission-profiles/partner-company-permission-profiles.service';
import { TeamPermissionsService } from '../handler/team-permissions/team-permissions.service';
import { TeamPermissionProfilesService } from '../handler/team-permission-profiles/team-permission-profiles.service';
import { PermissionsService } from '../handler/permissions/permissions.service';
import { ConfigService } from '@nestjs/config';
import { TeamsService } from '../handler/teams/teams.service';
import { ContractorTeamsService } from '../handler/contractor-teams/contractor-teams.service';
import { PartnerCompanyTeamsService } from '../handler/partner-company-teams/partner-company-teams.service';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { TongPlaceTeamsService } from '../handler/tong-place-teams/tong-place-teams.service';
import { ApprovalItemsService } from '../handler/approval-items/approval-items.service';
import { ApprovalLinesService } from '../handler/approval-lines/approval-lines.service';
import { PartnerCompaniesService } from '../handler/partner-companies/partner-companies.service';
import { UsersService } from '../handler/users/users.service';
import { redisProviders } from '../redis/redis.provider';
import { ProfilesService } from '../handler/profiles/profiles.service';
import { RedisService } from '../redis/redis.service';
import { CheckDocumentsService } from '../handler/documents/check-documents.service';
import { FileShareTongPlacePermissionProfilesService } from '../handler/file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { FcmService } from '../handler/emergency-sirens/fcm.service';
import { fcmProvider } from '../handler/emergency-sirens/fcm.provider';
import { PartnerCompanyAttendancesService } from '../handler/partner-company-attendances/partner-company-attendances.service';
import { PartnerCompanyAttendanceInfosService } from '../handler/partner-company-attendance-infos/partner-company-attendance-infos.service';
import { ContractorAttendancesService } from '../handler/contractor-attendances/contractor-attendances.service';
import { ContractorAttendanceInfosService } from '../handler/contractor-attendance-infos/contractor-attendance-infos.service';
import { AttendancesService } from '../handler/attendances/attendances.service';
import { DocumentsFcmService } from '../handler/documents/documents-fcm.service';
import { workPlanDocumentGuideProvider } from '../handler/documents/work-plan-document-guide.provider';

export const documentsProviders = [
  fcmProvider,
  workPlanDocumentGuideProvider,
  ...redisProviders,
  ApprovalLinesService,
  ApprovalItemsService,
  ContractorsService,
  PartnerCompaniesService,
  PartnerCompanyJoinToTongPlacesService,
  TongPlacePermissionProfilesService,
  RiskCategoriesService,
  JobTitlesService,
  ContractorJobTitlesService,
  TongPlaceJobTitlesService,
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
  ConfigService,
  TongPlacesService,
  ContractorTeamsService,
  PartnerCompanyTeamsService,
  TongPlaceTeamsService,
  TeamsService,
  DocumentsService,
  UsersService,
  ProfilesService,
  RedisService,
  CheckDocumentsService,
  FileShareTongPlacePermissionProfilesService,
  FcmService,
  DocumentsFcmService,
];
