import { AttendanceAccidentsService } from '../handler/attendance-accidents/attendance-accidents.service';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { attendancesProviders } from './attendances.provider';
import { permissionsProviders } from './permissions.providers';

export const attendanceAccidentsProviders = [
  ...permissionsProviders,
  ...attendancesProviders,
  AttendanceAccidentsService,
  PartnerCompanyJoinToTongPlacesService,
];
