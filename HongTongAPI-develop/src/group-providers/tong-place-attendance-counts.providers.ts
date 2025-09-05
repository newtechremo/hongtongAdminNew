import { TongPlaceAttendanceCountsService } from '../handler/tong-place-attendance-counts/tong-place-attendance-counts.service';
import { permissionsProviders } from './permissions.providers';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { AttendanceAccidentsService } from '../handler/attendance-accidents/attendance-accidents.service';

export const tongPlaceAttendanceCountsProviders = [
  TongPlaceAttendanceCountsService,
  ...permissionsProviders,
  PartnerCompanyJoinToTongPlacesService,
  AttendanceAccidentsService,
];
