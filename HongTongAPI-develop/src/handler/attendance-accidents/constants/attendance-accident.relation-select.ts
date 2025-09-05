import { AttendanceAccidentDefaultSelect } from './attendance-accident.default-select';
import { FindOptionsSelect } from 'typeorm';
import { AttendanceAccident } from '../entities/attendance-accident.entity';
import { TongPlaceAttendanceAccidentFindSelect } from '../../tong-place-attendances/constants/tong-place-attendance.relation-select';
import { ContractorPermissionProfileWithRelationSelect } from '../../contractor-permission-profiles/constants/contractor-permission-profile.relation-select';
import { PartnerCompanyPermissionProfileWithRelationSelect } from '../../partner-company-permission-profiles/constants/partner-company-permission-profile.relation-select';
import { TongPlacePermissionProfileWithOutFileRelationSelect } from '../../tong-place-permission-profiles/constants/tong-place-permission-profile.relation-select';

export const AttendanceAccidentWithRelationSelect: FindOptionsSelect<AttendanceAccident> =
  {
    ...AttendanceAccidentDefaultSelect,
    tongPlaceAttendance: TongPlaceAttendanceAccidentFindSelect,
    responderContractorPermissionProfile:
      ContractorPermissionProfileWithRelationSelect,
    responderPartnerCompanyPermissionProfile:
      PartnerCompanyPermissionProfileWithRelationSelect,
    responderTongPlacePermissionProfile:
      TongPlacePermissionProfileWithOutFileRelationSelect,
  };
