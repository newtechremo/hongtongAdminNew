import { BadRequestException } from '@nestjs/common';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import { ContractorPermission } from '../../contractor-permissions/entities/contractor-permission.entity';
import { PartnerCompanyPermission } from '../../partner-company-permissions/entities/partner-company-permission.entity';
import { TongPlacePermission } from '../../tong-place-permissions/entities/tong-place-permission.entity';
import { USER_TYPE } from '../../users/enum/user-type.enum';

export const administratorPermissionCheck = (
  contractorPermission: ContractorPermission,
  partnerCompanyPermission: PartnerCompanyPermission,
  tongPlacePermission: TongPlacePermission,
) => {
  if (
    contractorPermission &&
    contractorPermission.role !== USER_TYPE.COMMON_MEMBER &&
    contractorPermission.state !== PERMISSION_STATE.ALLOWED
  ) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} administrator contractor permission need approve.`,
    });
  }
  if (
    partnerCompanyPermission &&
    partnerCompanyPermission.role !== USER_TYPE.COMMON_MEMBER &&
    partnerCompanyPermission.state !== PERMISSION_STATE.ALLOWED
  ) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} administrator partner company permission need approve.`,
    });
  }
  if (
    tongPlacePermission &&
    tongPlacePermission.role !== USER_TYPE.COMMON_MEMBER &&
    tongPlacePermission.state !== PERMISSION_STATE.ALLOWED
  ) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} administrator tong place permission need approve.`,
    });
  }
};
