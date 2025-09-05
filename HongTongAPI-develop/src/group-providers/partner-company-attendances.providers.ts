import { ContractorAttendanceCountsService } from '../handler/contractor-attendance-counts/contractor-attendance-counts.service';
import { PartnerCompanyAttendanceCountsService } from '../handler/partner-company-attendance-counts/partner-company-attendance-counts.service';
import { PartnerCompanyAttendancesService } from '../handler/partner-company-attendances/partner-company-attendances.service';
import { ProfilesService } from '../handler/profiles/profiles.service';
import { TongPlaceAttendanceCountsService } from '../handler/tong-place-attendance-counts/tong-place-attendance-counts.service';
import { TongPlaceAttendancesService } from '../handler/tong-place-attendances/tong-place-attendances.service';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';
import { attendancesProviders } from './attendances.provider';
import { permissionsProviders } from './permissions.providers';
import { partnerCompanyJoinToTongPlacesProviders } from './partner-company-join-to-tong-places.providers';
import { documentsProviders } from './documents.providers';
import { SafetyEducationsService } from '../handler/safety-educations/safety-educations.service';
import { FcmService } from '../handler/emergency-sirens/fcm.service';
import { fcmProvider } from '../handler/emergency-sirens/fcm.provider';

export const partnerCompanyAttendancesProviders = [
  PartnerCompanyAttendancesService,
  fcmProvider,
  ...attendancesProviders,
  ...permissionsProviders,
  ...partnerCompanyJoinToTongPlacesProviders,
  ...documentsProviders,
  SafetyEducationsService,
  ProfilesService,
  TongPlacesService,
  TongPlaceAttendancesService,
  ContractorAttendanceCountsService,
  PartnerCompanyAttendanceCountsService,
  TongPlaceAttendanceCountsService,
  FcmService,
];
