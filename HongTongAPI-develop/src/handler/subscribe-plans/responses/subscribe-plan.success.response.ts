import { ApiProperty } from '@nestjs/swagger';
import { BaseVersioningParanoidResponse } from '../../../base/responseBaseClass';
import { TSubscriptionDuration } from '../../../types/goods/subscribe-plan-type';
import { OrganizationQuota } from '../../organization-quota/entities/organization-quota.entity';
import { Payment } from '../../payments/entities/payment.entity';

export class SubscribePlanDefaultSuccessResponse extends BaseVersioningParanoidResponse {
  @ApiProperty({
    description: `구독 상품 이름.`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `구독 상품 설명.`,
    required: true,
    nullable: false,
  })
  description: string;
  @ApiProperty({
    description: `가격.`,
    required: true,
    nullable: false,
  })
  price: number;
  @ApiProperty({
    description: `기간.`,
    required: true,
    nullable: false,
  })
  duration: TSubscriptionDuration;
}
