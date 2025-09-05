import { ServiceQuota } from '../entities/service-quota.entity';
import { PickType } from '@nestjs/swagger';

export class CreateServiceQuotaDto extends PickType(ServiceQuota, [
  'type',
  'atomicQuota',
]) {}
