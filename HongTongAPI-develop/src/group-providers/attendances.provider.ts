import { AttendancesService } from '../handler/attendances/attendances.service';
import { ContractorAttendanceInfosService } from '../handler/contractor-attendance-infos/contractor-attendance-infos.service';
import { ContractorAttendancesService } from '../handler/contractor-attendances/contractor-attendances.service';
import { PartnerCompanyAttendanceInfosService } from '../handler/partner-company-attendance-infos/partner-company-attendance-infos.service';
import { PartnerCompanyAttendancesService } from '../handler/partner-company-attendances/partner-company-attendances.service';
import { TongPlaceAttendanceInfosService } from '../handler/tong-place-attendance-infos/tong-place-attendance-infos.service';
import { TongPlaceAttendancesService } from '../handler/tong-place-attendances/tong-place-attendances.service';

export const attendancesProviders = [
  ContractorAttendancesService,
  ContractorAttendanceInfosService,
  PartnerCompanyAttendancesService,
  PartnerCompanyAttendanceInfosService,
  TongPlaceAttendancesService,
  TongPlaceAttendanceInfosService,
  AttendancesService,
];
