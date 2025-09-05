import { ConfigService } from '@nestjs/config';
import { AttendanceAccidentsService } from '../handler/attendance-accidents/attendance-accidents.service';
import { AttendanceCountsService } from '../handler/attendance-counts/attendance-counts.service';
import { ContractorAttendanceCountsService } from '../handler/contractor-attendance-counts/contractor-attendance-counts.service';
import { ContractorAttendancesService } from '../handler/contractor-attendances/contractor-attendances.service';
import { ContractorPermissionProfilesService } from '../handler/contractor-permission-profiles/contractor-permission-profiles.service';
import { PartnerCompanyAttendanceCountsService } from '../handler/partner-company-attendance-counts/partner-company-attendance-counts.service';
import { PartnerCompanyAttendancesService } from '../handler/partner-company-attendances/partner-company-attendances.service';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { PartnerCompanyPermissionProfilesService } from '../handler/partner-company-permission-profiles/partner-company-permission-profiles.service';
import { TongPlaceAttendanceCountsService } from '../handler/tong-place-attendance-counts/tong-place-attendance-counts.service';
import { TongPlaceAttendancesService } from '../handler/tong-place-attendances/tong-place-attendances.service';
import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';

export const attendanceCountsProviders = [
  ContractorAttendancesService,
  ContractorAttendanceCountsService,
  ContractorPermissionProfilesService,
  PartnerCompanyAttendancesService,
  PartnerCompanyAttendanceCountsService,
  PartnerCompanyJoinToTongPlacesService,
  PartnerCompanyPermissionProfilesService,
  TongPlacesService,
  TongPlaceAttendancesService,
  TongPlaceAttendanceCountsService,
  TongPlacePermissionProfilesService,
  AttendanceCountsService,
  AttendanceAccidentsService,
  ConfigService,
];
