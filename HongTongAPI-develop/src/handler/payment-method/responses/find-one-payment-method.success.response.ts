import { BaseResponseVersioning } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';

export class FindOnePaymentMethodDefaultSuccessResponse extends BaseResponseVersioning {
  @ApiProperty({
    description: 'PaymentMethod 내용.(Toss Payment method 객체)',
    required: false,
    nullable: true,
  })
  method: object;
  @ApiProperty({
    description: 'PaymentMethod 정기 결제용 등록인 경우 billingKey',
    required: false,
    nullable: true,
  })
  billingKey: string;
}
