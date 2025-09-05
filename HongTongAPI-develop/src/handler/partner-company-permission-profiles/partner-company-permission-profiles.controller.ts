import { Controller } from '@nestjs/common';
import { PartnerCompanyPermissionProfilesService } from './partner-company-permission-profiles.service';
import { ApiTags } from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';

@ApiTags(
  RESOURCE_ENUM['/v1'],
  RESOURCE_ENUM['/partner-company-permission-profiles'],
)
@Controller({
  version: '1',
  path: RESOURCE_ENUM['/partner-company-permission-profiles'],
})
export class PartnerCompanyPermissionProfilesController {
  constructor(
    private readonly partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService,
  ) {}
}
