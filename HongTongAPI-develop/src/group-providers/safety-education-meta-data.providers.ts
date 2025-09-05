import { ConfigService } from '@nestjs/config';
import { ApprovalItemsService } from '../handler/approval-items/approval-items.service';
import { ApprovalLinesService } from '../handler/approval-lines/approval-lines.service';
import { AttendancesService } from '../handler/attendances/attendances.service';
import { ContractorAttendanceInfosService } from '../handler/contractor-attendance-infos/contractor-attendance-infos.service';
import { ContractorAttendancesService } from '../handler/contractor-attendances/contractor-attendances.service';
import { ContractorJobTitlesService } from '../handler/contractor-job-titles/contractor-job-titles.service';
import { ContractorPermissionProfilesService } from '../handler/contractor-permission-profiles/contractor-permission-profiles.service';
import { ContractorPermissionsService } from '../handler/contractor-permissions/contractor-permissions.service';
import { ContractorsService } from '../handler/contractors/contractors.service';
import { CheckDocumentsService } from '../handler/documents/check-documents.service';
import { DocumentsService } from '../handler/documents/documents.service';
import { fcmProvider } from '../handler/emergency-sirens/fcm.provider';
import { FcmService } from '../handler/emergency-sirens/fcm.service';
import { JobTitlesService } from '../handler/job-titles/job-titles.service';
import { PartnerCompaniesService } from '../handler/partner-companies/partner-companies.service';
import { PartnerCompanyAttendanceInfosService } from '../handler/partner-company-attendance-infos/partner-company-attendance-infos.service';
import { PartnerCompanyAttendancesService } from '../handler/partner-company-attendances/partner-company-attendances.service';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { PartnerCompanyPermissionProfilesService } from '../handler/partner-company-permission-profiles/partner-company-permission-profiles.service';
import { PartnerCompanyPermissionsService } from '../handler/partner-company-permissions/partner-company-permissions.service';
import { PermissionsService } from '../handler/permissions/permissions.service';
import { SafetyEducationsService } from '../handler/safety-educations/safety-educations.service';
import { TeamPermissionProfilesService } from '../handler/team-permission-profiles/team-permission-profiles.service';
import { TeamPermissionsService } from '../handler/team-permissions/team-permissions.service';
import { TongPlaceAttendanceInfosService } from '../handler/tong-place-attendance-infos/tong-place-attendance-infos.service';
import { TongPlaceAttendancesService } from '../handler/tong-place-attendances/tong-place-attendances.service';
import { TongPlaceJobTitlesService } from '../handler/tong-place-job-titles/tong-place-job-titles.service';
import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { TongPlacePermissionsService } from '../handler/tong-place-permissions/tong-place-permissions.service';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';

export const safetyEducationMetaDataProviders = [
  fcmProvider,
  CheckDocumentsService,
  DocumentsService,
  ApprovalLinesService,
  ApprovalItemsService,
  TongPlacesService,
  PartnerCompaniesService,
  ContractorsService,
  JobTitlesService,
  ContractorJobTitlesService,
  TongPlaceJobTitlesService,
  ContractorPermissionsService,
  ContractorPermissionProfilesService,
  TongPlacePermissionsService,
  TongPlacePermissionProfilesService,
  TongPlaceAttendancesService,
  TongPlaceAttendanceInfosService,
  PartnerCompanyAttendancesService,
  PartnerCompanyAttendanceInfosService,
  ContractorAttendancesService,
  ContractorAttendanceInfosService,
  PartnerCompanyPermissionsService,
  PartnerCompanyPermissionProfilesService,
  TeamPermissionsService,
  TeamPermissionProfilesService,
  PermissionsService,
  PartnerCompanyJoinToTongPlacesService,
  SafetyEducationsService,
  AttendancesService,
  FcmService,
  ConfigService,
];
