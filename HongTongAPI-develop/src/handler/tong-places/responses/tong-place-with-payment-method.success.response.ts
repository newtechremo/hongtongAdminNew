import { BaseParanoidResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import { TONG_PLACE_INDUSTRY } from '../enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../enum/tong-place-type.enum';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { TIME_ZONE } from '../enum/tong-place-time-zone';
import { Payment } from '../../payments/entities/payment.entity';
import { FindOnePaymentMethodDefaultSuccessResponse } from '../../payment-method/responses/find-one-payment-method.success.response';

export class TongPlaceWithPaymentsSuccessResponse extends BaseParanoidResponse {
  @ApiProperty({
    description: `산업 구분`,
    required: true,
    nullable: false,
  })
  industryClassification: TONG_PLACE_INDUSTRY;
  @ApiProperty({
    description: `현장 이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `현장 사진`,
    required: true,
    nullable: false,
  })
  placeImg: string;
  @ApiProperty({
    description: `사업자 등록증 이미지`,
    required: false,
    nullable: true,
  })
  businessRegisterNumberImg: string;
  @ApiProperty({
    description: `현장 구분`,
    required: true,
    nullable: false,
  })
  placeClassification: TONG_PLACE_CONTRACTOR;
  @ApiProperty({
    description: `시공사 이름`,
    required: false,
    nullable: true,
  })
  contractorName?: string;
  @ApiProperty({
    description: `사업자 등록 번호`,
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
    description: `공사 시작 날짜`,
    required: true,
    nullable: false,
  })
  constructionStartDate: Date;
  @ApiProperty({
    description: `공사 종료 날짜`,
    required: true,
    nullable: false,
  })
  constructionEndDate: Date;
  @ApiProperty({
    description: `현장 주소`,
    required: true,
    nullable: false,
  })
  address: string;
  @ApiProperty({
    description: `현장 주소 상세`,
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
    description: `현장 전화번호, 팩스번호`,
    required: true,
    nullable: false,
  })
  tongPlaceNumber: string;
  @ApiProperty({
    description: `현장 locale`,
    required: true,
    nullable: false,
  })
  locale: string;
  @ApiProperty({
    description: `현장 공사 종류`,
    required: true,
    nullable: false,
  })
  constructionType: TONG_PLACE_TYPE;
  @ApiProperty({
    description: `공사 금액 (백만원)`,
    required: true,
    nullable: false,
  })
  constructionAmount: number;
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
    description: `산재 개시 번호`,
    required: false,
    nullable: true,
  })
  workersCompensationClaimNumber?: string;
  @ApiProperty({
    description: `결제 작업 리스트.`,
    required: false,
    nullable: true,
  })
  payments: Payment[];
}
export class TongPlaceWithPaymentMethodSuccessResponse {
  @ApiProperty({
    description: `현장 데이터`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceWithPaymentsSuccessResponse;
  @ApiProperty({
    description: `현장에 현재 등록된 결제 방법.`,
    required: false,
    nullable: true,
  })
  paymentMethod: FindOnePaymentMethodDefaultSuccessResponse;
}
