import { OrganizationQuota } from '../entities/organization-quota.entity';
import { PickType } from '@nestjs/swagger';

export class CreateOrganizationQuotaDto extends PickType(OrganizationQuota, [
  'type',
  'atomicQuota',
]) {}
