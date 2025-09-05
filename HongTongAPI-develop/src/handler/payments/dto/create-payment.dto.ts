import { IsString } from 'class-validator';

export class CreatePaymentDto {
  @IsString()
  paymentKey: string;
  @IsString()
  orderId: string;
  // @IsNumberString()
  // @Type(() => Number)
  amount: number;
}
