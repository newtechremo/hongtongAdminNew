import { ContractorAttendanceCountsService } from '../handler/contractor-attendance-counts/contractor-attendance-counts.service';
import { PartnerCompanyAttendanceCountsService } from '../handler/partner-company-attendance-counts/partner-company-attendance-counts.service';
import { ProfilesService } from '../handler/profiles/profiles.service';
import { TongPlaceAttendanceCountsService } from '../handler/tong-place-attendance-counts/tong-place-attendance-counts.service';
import { attendancesProviders } from './attendances.provider';
import { permissionsProviders } from './permissions.providers';
import { partnerCompanyJoinToTongPlacesProviders } from './partner-company-join-to-tong-places.providers';
import { documentsProviders } from './documents.providers';
import { SafetyEducationsService } from '../handler/safety-educations/safety-educations.service';
import { fcmProvider } from '../handler/emergency-sirens/fcm.provider';
import { FcmService } from '../handler/emergency-sirens/fcm.service';

export const contractorAttendancesProviders = [
  fcmProvider,
  ...permissionsProviders,
  ...attendancesProviders,
  ...partnerCompanyJoinToTongPlacesProviders,
  ...documentsProviders,
  SafetyEducationsService,
  ProfilesService,
  ContractorAttendanceCountsService,
  PartnerCompanyAttendanceCountsService,
  TongPlaceAttendanceCountsService,
  FcmService,
];
