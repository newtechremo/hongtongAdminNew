import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import {
  ReferralCodeDefaultResponse,
  ReferralCodeRegisterContractorDefaultResponse,
  ReferralCodeRegisterTongPlaceDefaultResponse,
} from './referral-code.success.response';
import { UserDefaultSuccessResponse } from '../../users/responses/user.success.response';
import { TongPlaceDefaultSuccessResponse } from '../../tong-places/responses/tong-place.success.response';
import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';

export class GetReferralCodeListWithAllRelationsItemResponse extends ReferralCodeDefaultResponse {
  @ApiProperty({
    description: '추천코드 발행자.',
    required: true,
    nullable: false,
    type: () => UserDefaultSuccessResponse,
  })
  issuer: UserDefaultSuccessResponse;
  @ApiProperty({
    description: '추천코드 소유자',
    required: true,
    nullable: false,
    type: () => UserDefaultSuccessResponse,
  })
  owner: UserDefaultSuccessResponse;
  @ApiProperty({
    description: '추천코드 사용 현장',
    required: true,
    nullable: false,
    type: () => TongPlaceDefaultSuccessResponse,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
  @ApiProperty({
    description: '추천코드 사용 시공사',
    required: true,
    nullable: false,
    type: () => ContractorDefaultSuccessResponse,
  })
  contractor: ContractorDefaultSuccessResponse;
}
export class GetReferralCodeListSuccessResponse {
  @ApiProperty({
    description:
      '조회한 추천코드 리스트.(슈퍼 관리자면 전체에 대한 데이터. 아니면 본인 발행한 데이터만)',
    required: true,
    nullable: false,
    type: () => [GetReferralCodeListWithAllRelationsItemResponse],
  })
  list: GetReferralCodeListWithAllRelationsItemResponse[];
  @ApiProperty({
    description: '총 개수',
    required: true,
    nullable: false,
  })
  totalCount: number;
}
export class GetReferralCodeRegisterTongPlaceListWithAllRelationsItemResponse extends ReferralCodeRegisterTongPlaceDefaultResponse {
  @ApiProperty({
    description: '추천코드',
    required: true,
    nullable: false,
    type: () => ReferralCodeDefaultResponse,
  })
  referralCode: ReferralCodeDefaultResponse;
  @ApiProperty({
    description: '추천코드 사용 현장',
    required: true,
    nullable: false,
    type: () => TongPlaceDefaultSuccessResponse,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
}
export class GetReferralCodeRegisterContractorListWithAllRelationsItemResponse extends ReferralCodeRegisterContractorDefaultResponse {
  @ApiProperty({
    description: '추천코드',
    required: true,
    nullable: false,
    type: () => ReferralCodeDefaultResponse,
  })
  referralCode: ReferralCodeDefaultResponse;
  @ApiProperty({
    description: '추천코드 사용 시공사',
    required: true,
    nullable: false,
    type: () => ContractorDefaultSuccessResponse,
  })
  contractor: ContractorDefaultSuccessResponse;
}

export class GetReferralCodeRegisterCodeListSuccessResponse {
  @ApiProperty({
    description:
      '조회한 추천코드 사용 리스트.(슈퍼 관리자면 전체에 대한 데이터. 아니면 본인 발행한 데이터만)',
    required: true,
    nullable: false,
    isArray: true,
    oneOf: [
      {
        $ref: getSchemaPath(
          'GetReferralCodeRegisterTongPlaceListWithAllRelationsItemResponse',
        ),
      },
      {
        $ref: getSchemaPath(
          'GetReferralCodeRegisterContractorListWithAllRelationsItemResponse',
        ),
      },
    ],
  })
  list:
    | GetReferralCodeRegisterTongPlaceListWithAllRelationsItemResponse[]
    | GetReferralCodeRegisterContractorListWithAllRelationsItemResponse[];
  @ApiProperty({
    description: '총 개수',
    required: true,
    nullable: false,
  })
  totalCount: number;
}
