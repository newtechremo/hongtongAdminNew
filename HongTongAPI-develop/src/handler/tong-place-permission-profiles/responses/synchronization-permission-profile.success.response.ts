import { TongPlacePermissionDefaultSuccessResponse } from '../../tong-place-permissions/responses/tong-place-permission.success.response';
import { ContractorPermissionDefaultSuccessResponse } from '../../contractor-permissions/responses/contractor-manage-permissions.success.response';
import { PartnerCompanyPermissionDefaultSuccessResponse } from '../../partner-company-permissions/responses/partner-company-manage-permissions.success.response';
import { ApiProperty, getSchemaPath } from '@nestjs/swagger';

export class SynchronizationPermissionProfileSuccessResponse {
  @ApiProperty({
    description: '동기화 된 현장 권한 프로필.',
    required: true,
    nullable: false,
    type: () => TongPlacePermissionDefaultSuccessResponse,
  })
  tongPermissionProfile: TongPlacePermissionDefaultSuccessResponse;
  @ApiProperty({
    description:
      '동기화 된 조직(출근 소속에 따라 시공사 혹은 협력사) 권한 프로필.',
    required: false,
    nullable: true,
    oneOf: [
      {
        $ref: getSchemaPath('ContractorPermissionDefaultSuccessResponse'),
      },
      {
        $ref: getSchemaPath('PartnerCompanyPermissionDefaultSuccessResponse'),
      },
    ],
  })
  otherOrganizationPermissionProfile?:
    | ContractorPermissionDefaultSuccessResponse
    | PartnerCompanyPermissionDefaultSuccessResponse
    | null;
}
