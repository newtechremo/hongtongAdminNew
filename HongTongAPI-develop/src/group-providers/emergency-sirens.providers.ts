import { fcmProviders } from './fcm.providers';
import { EmergencySirensService } from '../handler/emergency-sirens/emergency-sirens.service';
import { FilesService } from '../handler/files/files.service';
import { ConfigService } from '@nestjs/config';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';
import { permissionsProviders } from './permissions.providers';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { NationalHolidaysService } from '../handler/national-holidays/national-holidays.service';
import { UsersService } from '../handler/users/users.service';
import { FcmService } from '../handler/emergency-sirens/fcm.service';
import { TongPlaceAttendancesService } from '../handler/tong-place-attendances/tong-place-attendances.service';
import { PartnerCompaniesService } from '../handler/partner-companies/partner-companies.service';
import { ContractorsService } from '../handler/contractors/contractors.service';
import { EmergencySirenTargetUsersService } from '../handler/emergency-sirens/emergency-siren-target-users.service';
import { AttendancesService } from '../handler/attendances/attendances.service';
import { TongPlaceAttendanceInfosService } from '../handler/tong-place-attendance-infos/tong-place-attendance-infos.service';
import { ContractorAttendancesService } from '../handler/contractor-attendances/contractor-attendances.service';
import { ContractorAttendanceInfosService } from '../handler/contractor-attendance-infos/contractor-attendance-infos.service';
import { PartnerCompanyAttendancesService } from '../handler/partner-company-attendances/partner-company-attendances.service';
import { PartnerCompanyAttendanceInfosService } from '../handler/partner-company-attendance-infos/partner-company-attendance-infos.service';
import { nationalHolidaysMetaDataProvider } from '../handler/national-holidays/national-holidays.provider';

export const emergencySirensProviders = [
  ...fcmProviders,
  ...permissionsProviders,
  nationalHolidaysMetaDataProvider,
  EmergencySirenTargetUsersService,
  EmergencySirensService,
  TongPlacesService,
  FilesService,
  ConfigService,
  PartnerCompanyJoinToTongPlacesService,
  NationalHolidaysService,
  UsersService,
  FcmService,
  TongPlaceAttendancesService,
  PartnerCompaniesService,
  ContractorsService,
  AttendancesService,
  TongPlaceAttendanceInfosService,
  ContractorAttendancesService,
  ContractorAttendanceInfosService,
  PartnerCompanyAttendancesService,
  PartnerCompanyAttendanceInfosService,
];
