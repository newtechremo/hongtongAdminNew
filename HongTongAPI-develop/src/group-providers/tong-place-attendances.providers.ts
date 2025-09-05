import { TongPlaceJobTitlesService } from '../handler/tong-place-job-titles/tong-place-job-titles.service';
import { TongPlaceAttendancesService } from '../handler/tong-place-attendances/tong-place-attendances.service';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';
import { TongPlaceAttendanceInfosService } from '../handler/tong-place-attendance-infos/tong-place-attendance-infos.service';
import { TongPlaceAttendanceCountsService } from '../handler/tong-place-attendance-counts/tong-place-attendance-counts.service';
import { TongPlacePermissionsService } from '../handler/tong-place-permissions/tong-place-permissions.service';
import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { ContractorsService } from '../handler/contractors/contractors.service';
import { ContractorAttendancesService } from '../handler/contractor-attendances/contractor-attendances.service';
import { ContractorAttendanceCountsService } from '../handler/contractor-attendance-counts/contractor-attendance-counts.service';
import { ContractorAttendanceInfosService } from '../handler/contractor-attendance-infos/contractor-attendance-infos.service';
import { ContractorPermissionsService } from '../handler/contractor-permissions/contractor-permissions.service';
import { ContractorPermissionProfilesService } from '../handler/contractor-permission-profiles/contractor-permission-profiles.service';
import { ContractorJobTitlesService } from '../handler/contractor-job-titles/contractor-job-titles.service';
import { PartnerCompaniesService } from '../handler/partner-companies/partner-companies.service';
import { PartnerCompanyAttendancesService } from '../handler/partner-company-attendances/partner-company-attendances.service';
import { PartnerCompanyAttendanceCountsService } from '../handler/partner-company-attendance-counts/partner-company-attendance-counts.service';
import { PartnerCompanyAttendanceInfosService } from '../handler/partner-company-attendance-infos/partner-company-attendance-infos.service';
import { PartnerCompanyPermissionsService } from '../handler/partner-company-permissions/partner-company-permissions.service';
import { PartnerCompanyPermissionProfilesService } from '../handler/partner-company-permission-profiles/partner-company-permission-profiles.service';
import { TeamPermissionsService } from '../handler/team-permissions/team-permissions.service';
import { TeamPermissionProfilesService } from '../handler/team-permission-profiles/team-permission-profiles.service';
import { JobTitlesService } from '../handler/job-titles/job-titles.service';
import { AttendancesService } from '../handler/attendances/attendances.service';
import { AttendanceCountsService } from '../handler/attendance-counts/attendance-counts.service';
import { PermissionsService } from '../handler/permissions/permissions.service';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { partnerCompanyJoinToTongPlacesProviders } from './partner-company-join-to-tong-places.providers';
import { ProfilesService } from '../handler/profiles/profiles.service';
import { ConfigService } from '@nestjs/config';
import { AttendanceAccidentsService } from '../handler/attendance-accidents/attendance-accidents.service';
import { CheckDocumentsService } from '../handler/documents/check-documents.service';
import { ApprovalLinesService } from '../handler/approval-lines/approval-lines.service';
import { ApprovalItemsService } from '../handler/approval-items/approval-items.service';
import { RiskCategoriesService } from '../handler/risk-categories/risk-categories.service';
import { ContractorTeamsService } from '../handler/contractor-teams/contractor-teams.service';
import { PartnerCompanyTeamsService } from '../handler/partner-company-teams/partner-company-teams.service';
import { TongPlaceTeamsService } from '../handler/tong-place-teams/tong-place-teams.service';
import { TeamsService } from '../handler/teams/teams.service';
import { DocumentsService } from '../handler/documents/documents.service';
import { UsersService } from '../handler/users/users.service';
import { RedisService } from '../redis/redis.service';
import { redisProviders } from '../redis/redis.provider';
import { SafetyEducationsService } from '../handler/safety-educations/safety-educations.service';
import { FcmService } from '../handler/emergency-sirens/fcm.service';
import { fcmProvider } from '../handler/emergency-sirens/fcm.provider';

export const tongPlaceAttendancesProviders = [
  fcmProvider,
  ...redisProviders,
  ...partnerCompanyJoinToTongPlacesProviders,
  TongPlaceAttendancesService,
  CheckDocumentsService,
  SafetyEducationsService,
  ApprovalLinesService,
  ApprovalItemsService,
  RiskCategoriesService,
  ContractorTeamsService,
  PartnerCompanyTeamsService,
  TongPlaceTeamsService,
  TeamsService,
  DocumentsService,
  UsersService,
  RedisService,
  TongPlacesService,
  TongPlaceAttendanceInfosService,
  TongPlaceAttendanceCountsService,
  TongPlaceJobTitlesService,
  TongPlacePermissionsService,
  TongPlacePermissionProfilesService,
  ContractorsService,
  ContractorAttendancesService,
  ContractorAttendanceCountsService,
  ContractorAttendanceInfosService,
  ContractorPermissionsService,
  ContractorPermissionProfilesService,
  ContractorJobTitlesService,
  PartnerCompaniesService,
  PartnerCompanyAttendancesService,
  PartnerCompanyAttendanceCountsService,
  PartnerCompanyAttendanceInfosService,
  PartnerCompanyPermissionsService,
  PartnerCompanyPermissionProfilesService,
  PartnerCompanyJoinToTongPlacesService,
  TeamPermissionsService,
  TeamPermissionProfilesService,
  JobTitlesService,
  AttendancesService,
  AttendanceCountsService,
  AttendanceAccidentsService,
  PermissionsService,
  ProfilesService,
  FcmService,
  ConfigService,
];
