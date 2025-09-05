import { Controller } from '@nestjs/common';
import { SubscribePlanAtomicQuotaService } from './subscribe-plan-atomic-quota.service';

@Controller('subscribe-plan-atomic-quota')
export class SubscribePlanAtomicQuotaController {
  constructor(
    private readonly subscribePlanAtomicQuotaService: SubscribePlanAtomicQuotaService,
  ) {}
}
