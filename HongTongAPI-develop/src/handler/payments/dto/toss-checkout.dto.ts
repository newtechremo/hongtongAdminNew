import { ApiProperty } from '@nestjs/swagger';
import { generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { IsString } from 'class-validator';
import { ITossCheckoutDto } from '../constants/toss-checkout-constants';

export class TossCheckoutDto implements ITossCheckoutDto {
  @ApiProperty({
    description: `결제창이 열리는 주소입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  url: string;
}
