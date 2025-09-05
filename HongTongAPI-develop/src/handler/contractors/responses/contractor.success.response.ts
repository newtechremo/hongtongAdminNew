import { ApiProperty, PickType } from '@nestjs/swagger';
import { BaseParanoidResponse } from '../../../base/responseBaseClass';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../../settings/QuotaManager';
import { UserWithProfileSuccessResponse } from '../../users/responses/user.success.response';

export class ContractorDefaultSuccessResponse extends BaseParanoidResponse {
  @ApiProperty({
    description: `시공사 이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `시공사 허용 상태 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}`,
    required: true,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  allowState: PERMISSION_STATE;
  @ApiProperty({
    description: `초기화 작업 진행 상태.${lineBreakFromMD}
    ${generateGFMTable([
      ['key', 'description'],
      getKenAndValueArrayFromEnum(INITIALIZATION_STATE),
    ])}
    
    각각 완료된 여부를 나타낸다. 전부 완료된 경우는 INITIALIZATION_STATE.ALL_INITIALIZED: ${
      INITIALIZATION_STATE.ALL_INITIALIZED
    } 이다.`,
    required: true,
    nullable: false,
    enum: INITIALIZATION_STATE,
  })
  initializationState: INITIALIZATION_STATE;
  @ApiProperty({
    description: `시공사 주소`,
    required: false,
    nullable: true,
  })
  address?: string;
  @ApiProperty({
    description: `시공사 주소 상세`,
    required: false,
    nullable: true,
  })
  addressDetail?: string;
  @ApiProperty({
    description: `주소 경도`,
    required: false,
    nullable: true,
  })
  longitude?: number;
  @ApiProperty({
    description: `주소 위도`,
    required: false,
    nullable: true,
  })
  latitude?: number;
  @ApiProperty({
    description: `시공사 이메일`,
    required: false,
    nullable: true,
  })
  email?: string;
  @ApiProperty({
    description: `시공사 연락처`,
    required: false,
    nullable: true,
  })
  tel?: string;
  @ApiProperty({
    description: `시공사 핸드폰`,
    required: false,
    nullable: true,
  })
  phone?: string;
  @ApiProperty({
    description: `시공사 locale`,
    required: false,
    nullable: true,
  })
  locale?: string;
  @ApiProperty({
    description: `시공사 사업자 등록 번호`,
    required: true,
    nullable: false,
  })
  businessRegisterNumber: string;
  @ApiProperty({
    description: `D-U-N-S(Data Universal Numbering System) 번호`,
    required: false,
    nullable: true,
  })
  dunsNumber?: string;
  @ApiProperty({
    description: `Intl, IANA 에서 지원하는 time zone. ${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(TIME_ZONE),
    ])}`,
    required: true,
    nullable: false,
  })
  timeZoneLocale: TIME_ZONE;
  @ApiProperty({
    description: `로고 이미지`,
    required: false,
    nullable: true,
  })
  logoImg?: string;
  @ApiProperty({
    description: `사업자 등록증 이미지`,
    required: false,
    nullable: true,
  })
  businessRegisterNumberImg?: string;
  @ApiProperty({
    description: '엔티티 버전',
    required: true,
    nullable: false,
  })
  version: number;
  @ApiProperty({
    description: 'ownerUUID',
    required: true,
    nullable: false,
  })
  ownerUUID: string;
}

export class ContractorBasicSelectSuccessResponse extends PickType(
  ContractorDefaultSuccessResponse,
  [
    'id',
    'uuid',
    'createdAt',
    'updatedAt',
    'deletedAt',
    'version',
    'name',
    'allowState',
    'businessRegisterNumber',
    'dunsNumber',
    'timeZoneLocale',
  ],
) {}

export class GetContractorBasicSelectSuccessResponse {
  @ApiProperty({
    description: '검색된 시공사 리스트',
    required: true,
    nullable: false,
    type: () => [ContractorBasicSelectSuccessResponse],
  })
  contractor: ContractorBasicSelectSuccessResponse[];
  @ApiProperty({
    description: '카운트',
    required: true,
    nullable: false,
  })
  count: number;
}

export class ContractorWithOwnerProfileSuccessResponse extends ContractorDefaultSuccessResponse {
  @ApiProperty({
    description: '오너 정보',
    required: true,
    nullable: false,
    type: () => UserWithProfileSuccessResponse,
  })
  owner: UserWithProfileSuccessResponse;
}
