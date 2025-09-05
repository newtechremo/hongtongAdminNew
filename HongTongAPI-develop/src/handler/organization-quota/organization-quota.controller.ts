import { Controller } from '@nestjs/common';
import { OrganizationQuotaService } from './organization-quota.service';

@Controller()
export class OrganizationQuotaController {
  constructor(
    private readonly organizationQuotaService: OrganizationQuotaService,
  ) {}
}
