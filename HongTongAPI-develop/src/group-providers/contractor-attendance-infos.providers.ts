import { ContractorAttendanceInfosService } from '../handler/contractor-attendance-infos/contractor-attendance-infos.service';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { TongPlaceAttendanceInfosService } from '../handler/tong-place-attendance-infos/tong-place-attendance-infos.service';
import { TongPlaceAttendancesService } from '../handler/tong-place-attendances/tong-place-attendances.service';
import { permissionsProviders } from './permissions.providers';

export const contractorAttendanceInfosProviders = [
  ContractorAttendanceInfosService,
  ...permissionsProviders,
  PartnerCompanyJoinToTongPlacesService,
  TongPlaceAttendancesService,
  TongPlaceAttendanceInfosService,
];
