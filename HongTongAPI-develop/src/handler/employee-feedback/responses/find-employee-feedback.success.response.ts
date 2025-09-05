import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { EmployeeFeedbackBaseResponse } from './create-employee-feedback.success.response';
import { ContractorPermissionProfileDefaultSuccessResponse } from '../../contractor-permission-profiles/responses/contractor-permission-profile.success.response';
import { BasePermissionProfileResponse } from '../../../base/responseBaseClass';

export class FindEmployeeFeedbackItemResponse extends EmployeeFeedbackBaseResponse {
  @ApiProperty({
    description:
      'permissionProfileUUID 로 찾아진 권한 프로필.(탈퇴한 유저의 경우는 null 일 수 있다)',
    required: true,
    nullable: true,
    oneOf: [
      {
        $ref: getSchemaPath(
          'ContractorPermissionProfileDefaultSuccessResponse',
        ),
      },
      {
        $ref: getSchemaPath(
          'PartnerCompanyPermissionProfileDefaultSuccessResponse',
        ),
      },
      {
        $ref: getSchemaPath('TongPlacePermissionProfileDefaultSuccessResponse'),
      },
    ],
  })
  permissionProfile: BasePermissionProfileResponse;
}
export class FindEmployeeFeedbackListResponse {
  @ApiProperty({
    description: '검색된 종사자 의견 리스트',
    required: true,
    nullable: false,
    type: () => [FindEmployeeFeedbackItemResponse],
  })
  list: FindEmployeeFeedbackItemResponse[];
  @ApiProperty({
    description: '검색된 종사자 의견 총 갯수',
    required: true,
    nullable: false,
  })
  totalCount: number;
}
