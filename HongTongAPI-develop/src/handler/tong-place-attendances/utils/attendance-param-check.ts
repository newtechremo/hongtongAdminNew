import { BadRequestException } from '@nestjs/common';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';
import { ATTENDANCE_COMPANY_TYPE } from '../../tong-place-attendance-infos/enum/affiliated-company-type';
import { CreateTongPlaceAttendanceBodyDto } from '../../attendances/dto/create-attendance.dto';

export const attendanceParamCheck = async (
  body: CreateTongPlaceAttendanceBodyDto,
) => {
  if (
    (body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR &&
      !body.contractorUUID) ||
    (body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY &&
      !body.partnerCompanyUUID)
  ) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.affiliatedCompanyType} attendance need resource UUID.`,
    });
  }

  if (
    body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR &&
    body.partnerCompanyUUID
  ) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.affiliatedCompanyType} attendance not need partnerCompanyUUID.`,
    });
  }
};
