import { TongPlaceAttendanceInfosService } from '../handler/tong-place-attendance-infos/tong-place-attendance-infos.service';
import { permissionsProviders } from './permissions.providers';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { TongPlaceAttendancesService } from '../handler/tong-place-attendances/tong-place-attendances.service';

export const tongPlaceAttendanceInfosProviders = [
  TongPlaceAttendanceInfosService,
  ...permissionsProviders,
  TongPlaceAttendancesService,
  PartnerCompanyJoinToTongPlacesService,
];
