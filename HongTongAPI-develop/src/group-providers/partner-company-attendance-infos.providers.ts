import { PartnerCompanyAttendanceInfosService } from '../handler/partner-company-attendance-infos/partner-company-attendance-infos.service';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { TongPlaceAttendanceInfosService } from '../handler/tong-place-attendance-infos/tong-place-attendance-infos.service';
import { TongPlaceAttendancesService } from '../handler/tong-place-attendances/tong-place-attendances.service';
import { permissionsProviders } from './permissions.providers';

export const partnerCompanyAttendanceInfosProviders = [
  PartnerCompanyAttendanceInfosService,
  ...permissionsProviders,
  TongPlaceAttendancesService,
  TongPlaceAttendanceInfosService,
  PartnerCompanyJoinToTongPlacesService,
];
