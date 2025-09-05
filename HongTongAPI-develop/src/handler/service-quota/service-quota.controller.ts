import { Controller } from '@nestjs/common';
import { ServiceQuotaService } from './service-quota.service';

@Controller('service-quota')
export class ServiceQuotaController {
  constructor(private readonly serviceQuotaService: ServiceQuotaService) {}
}
