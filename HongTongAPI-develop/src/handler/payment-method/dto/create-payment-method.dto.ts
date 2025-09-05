import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import {
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { TossBillingDto } from '../../payments/dto/toss-billing.dto';

export class CreatePaymentMethodDto {
  @ApiProperty({
    description: `자동결제에서 카드 정보 대신 사용되는 값입니다. ${generateLink(
      'customerKey',
      'https://docs.tosspayments.com/reference#billingconfirmdto-customerkey',
    )} 와 연결됩니다. 최대 길이는 200자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4',
     )}`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  billingKey?: string;
  @ValidateNested()
  method: TossBillingDto;
  @ValidateNested()
  tongPlace: TongPlace;
}
