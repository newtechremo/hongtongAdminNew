import { FindOptionsSelect } from 'typeorm';
import { PartnerCompanyAttendanceCount } from '../entities/partner-company-attendance-count.entity';

export const PartnerCompanyAttendanceCountDefaultSelect: FindOptionsSelect<PartnerCompanyAttendanceCount> =
  {
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    targetDay: true,
    targetDayUTC: true,
    counting: true,
    administratorCounting: true,
    commonMemberCounting: true,
    firstAttendanceAdministratorCounting: true,
    firstAttendanceCommonMemberCounting: true,
    elderlyAdministratorCounting: true,
    elderlyCommonMemberCounting: true,
    leaveWorkCounting: true,
    leaveWorkAdministratorCounting: true,
    leaveWorkCommonMemberCounting: true,
    leaveWorkAdministratorAccidentCounting: true,
    leaveWorkCommonMemberAccidentCounting: true,
  };

export const PartnerCompanyAttendanceCountWithPK: FindOptionsSelect<PartnerCompanyAttendanceCount> =
  {
    ...PartnerCompanyAttendanceCountDefaultSelect,
    partnerCompany: true,
    tongPlace: true,
  };
