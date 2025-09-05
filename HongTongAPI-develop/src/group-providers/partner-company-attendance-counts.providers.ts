import { AttendanceAccidentsService } from '../handler/attendance-accidents/attendance-accidents.service';
import { PartnerCompanyAttendanceCountsService } from '../handler/partner-company-attendance-counts/partner-company-attendance-counts.service';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { partnerCompanyJoinToTongPlacesProviders } from './partner-company-join-to-tong-places.providers';
import { permissionsProviders } from './permissions.providers';

export const partnerCompanyAttendanceCountsProviders = [
  PartnerCompanyAttendanceCountsService,
  ...partnerCompanyJoinToTongPlacesProviders,
  ...permissionsProviders,
  PartnerCompanyJoinToTongPlacesService,
  AttendanceAccidentsService,
];
