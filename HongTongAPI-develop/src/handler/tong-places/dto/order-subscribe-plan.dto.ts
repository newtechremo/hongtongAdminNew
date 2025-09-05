import { IsOptional, IsUUID, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TongPlace } from '../entities/tong-place.entity';
import { SubscribePlan } from '../../subscribe-plans/entities/subscribe-plan.entity';
import { Payment } from '../../payments/entities/payment.entity';

export class OrderSubscribePlanParamsDto {
  @ApiProperty({
    description: '현장의 UUID',
    required: true,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: '구독할 플랜의 UUID',
    required: true,
  })
  @IsUUID(4)
  subscribePlanUUID: string;
}

export class OrderSubscribePlanDto {
  @ValidateNested()
  tongPlace: TongPlace;
  @ValidateNested()
  subscribePlan: SubscribePlan;
  @IsOptional()
  @ValidateNested()
  latestPayment?: Payment;
}
