import { AtomicQuota } from '../entities/atomic-quota.entity';
import { PickType } from '@nestjs/swagger';

export class DeleteAtomicQuotaDto extends PickType(AtomicQuota, ['uuid']) {}
