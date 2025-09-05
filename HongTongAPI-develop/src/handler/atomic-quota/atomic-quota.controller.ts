import { Controller } from '@nestjs/common';
import { AtomicQuotaService } from './atomic-quota.service';

@Controller('atomic-quota')
export class AtomicQuotaController {
  constructor(private readonly atomicQuotaService: AtomicQuotaService) {}
}
