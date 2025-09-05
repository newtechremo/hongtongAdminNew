import { TongPlacePermissionDefaultSuccessResponse } from '../../tong-place-permissions/responses/tong-place-permission.success.response';
import { PartnerCompanyPermissionDefaultSuccessResponse } from '../../partner-company-permissions/responses/partner-company-manage-permissions.success.response';
import { ContractorPermissionDefaultSuccessResponse } from '../../contractor-permissions/responses/contractor-manage-permissions.success.response';
import { ApiProperty, getSchemaPath } from '@nestjs/swagger';

export class UpdatePermissionRoleStateByAdminSuccessResponse {
  @ApiProperty({
    description:
      'type 변수에 따라 수정된 권한 응답. 업데이트 대상 권한이 없으면 null 이다.',
    required: true,
    nullable: true,
    oneOf: [
      {
        $ref: getSchemaPath('TongPlacePermissionDefaultSuccessResponse'),
      },
      {
        $ref: getSchemaPath('PartnerCompanyPermissionDefaultSuccessResponse'),
      },
      {
        $ref: getSchemaPath('ContractorPermissionDefaultSuccessResponse'),
      },
    ],
  })
  permission:
    | TongPlacePermissionDefaultSuccessResponse
    | PartnerCompanyPermissionDefaultSuccessResponse
    | ContractorPermissionDefaultSuccessResponse;
}
