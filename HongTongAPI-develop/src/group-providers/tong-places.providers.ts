import { ConfigService } from '@nestjs/config';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';
import { ContractorsService } from '../handler/contractors/contractors.service';
import { ContractorPermissionsService } from '../handler/contractor-permissions/contractor-permissions.service';
import { ContractorPermissionProfilesService } from '../handler/contractor-permission-profiles/contractor-permission-profiles.service';
import { TongPlacePermissionsService } from '../handler/tong-place-permissions/tong-place-permissions.service';
import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { PartnerCompanyPermissionsService } from '../handler/partner-company-permissions/partner-company-permissions.service';
import { PartnerCompanyPermissionProfilesService } from '../handler/partner-company-permission-profiles/partner-company-permission-profiles.service';
import { TeamPermissionsService } from '../handler/team-permissions/team-permissions.service';
import { TeamPermissionProfilesService } from '../handler/team-permission-profiles/team-permission-profiles.service';
import { PermissionsService } from '../handler/permissions/permissions.service';
import { TongPlaceAttendanceInfosService } from '../handler/tong-place-attendance-infos/tong-place-attendance-infos.service';
import { TongPlaceAttendancesService } from '../handler/tong-place-attendances/tong-place-attendances.service';
import { RiskCategoriesService } from '../handler/risk-categories/risk-categories.service';
import { JobTitlesService } from '../handler/job-titles/job-titles.service';
import { ContractorJobTitlesService } from '../handler/contractor-job-titles/contractor-job-titles.service';
import { TongPlaceJobTitlesService } from '../handler/tong-place-job-titles/tong-place-job-titles.service';
import { FileShareTongPlacePermissionProfilesService } from '../handler/file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { CreateTongPlacesTransactionService } from '../handler/create-tong-places-transaction/create-tong-places-transaction.service';
import { partnerCompanyJoinToTongPlacesProviders } from './partner-company-join-to-tong-places.providers';
import { teamsProviders } from './teams.providers';
import { ReferralCodesService } from '../handler/referral-codes/referral-codes.service';
import { ReferralCodesRegisterTongPlaceService } from '../handler/referral-codes/referral-codes-register-tong-place.service';
import { ReferralCodesRegisterContractorService } from '../handler/referral-codes/referral-codes-register-contractor.service';
import { TongPlaceApproveService } from '../handler/tong-place-approve/tong-place-approve.service';

export const tongPlacesProviders = [
  TongPlacesService,
  ...teamsProviders,
  ...partnerCompanyJoinToTongPlacesProviders,
  TongPlaceApproveService,
  RiskCategoriesService,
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
  PartnerCompanyPermissionsService,
  PartnerCompanyPermissionProfilesService,
  TeamPermissionsService,
  TeamPermissionProfilesService,
  PermissionsService,
  ConfigService,
  FileShareTongPlacePermissionProfilesService,
  CreateTongPlacesTransactionService,
  ReferralCodesService,
  ReferralCodesRegisterTongPlaceService,
  ReferralCodesRegisterContractorService,
];
