import { ApiProperty } from '@nestjs/swagger';
import { TongPlaceDefaultSuccessResponse } from './tong-place.success.response';
import { UserDefaultSuccessResponse } from '../../users/responses/user.success.response';
import { TongPlaceApproveSuccessBaseResponse } from '../../tong-place-approve/responses/tong-place-approve.success.response';

export class SearchTongPlaceForBackOfficeAdminItemSuccessResponse extends TongPlaceDefaultSuccessResponse {
  @ApiProperty({
    description: '오너 정보',
    required: true,
    nullable: false,
    type: () => UserDefaultSuccessResponse,
  })
  owner: UserDefaultSuccessResponse;
  @ApiProperty({
    description:
      '결재 정보. 결재가 안된 경우는 안의 데이터의 isApproved 가 false 이거나 tongPlaceSignState 해당 필드가 null 이면 결재 안한 것(결재 이력이 없음)',
    required: true,
    nullable: true,
    type: () => TongPlaceApproveSuccessBaseResponse,
  })
  tongPlaceSignState: TongPlaceApproveSuccessBaseResponse;
}
export class SearchTongPlaceForBackOfficeAdminSuccessResponse {
  @ApiProperty({
    description: `검색된 현장`,
    required: true,
    nullable: false,
    type: () => [SearchTongPlaceForBackOfficeAdminItemSuccessResponse],
  })
  tongPlaceList: SearchTongPlaceForBackOfficeAdminItemSuccessResponse[];
  @ApiProperty({
    description: `검색조건에 맞는 총 갯수`,
    required: true,
    nullable: false,
  })
  totalCount: number;
}
