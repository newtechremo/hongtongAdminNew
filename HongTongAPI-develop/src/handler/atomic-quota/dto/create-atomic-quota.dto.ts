import { AtomicQuota } from '../entities/atomic-quota.entity';
import { PickType } from '@nestjs/swagger';

export class CreateAtomicQuotaDto extends PickType(AtomicQuota, [
  'quotaType',
  'type',
  'value',
  'unitOfValue',
]) {}
