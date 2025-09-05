import { SubscribePlanAtomicQuota } from '../entities/subscribe-plan-atomic-quota.entity';
import { PickType } from '@nestjs/swagger';
import { CreateAtomicQuotaDto } from '../../atomic-quota/dto/create-atomic-quota.dto';

export class CreateSubscribePlanAtomicQuotaDto extends PickType(
  SubscribePlanAtomicQuota,
  ['type', 'atomicQuota'],
) {}

export class CreateSubscribePlanAtomicQuotaDefaultDto extends PickType(
  SubscribePlanAtomicQuota,
  ['type'],
) {
  atomicQuota: CreateAtomicQuotaDto[];
}
