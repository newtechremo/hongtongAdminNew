import { PickType } from '@nestjs/swagger';
import { SubscribePlanAtomicQuota } from '../entities/subscribe-plan-atomic-quota.entity';

export class RemoveOneSubscribePlanDto extends PickType(
  SubscribePlanAtomicQuota,
  ['uuid'],
) {}
