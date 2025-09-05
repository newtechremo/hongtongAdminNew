import { Controller } from '@nestjs/common';
import { ContractorPermissionProfilesService } from './contractor-permission-profiles.service';
import { ApiTags } from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/contractor-permission-profiles'])
@Controller({
  version: '1',
  path: RESOURCE_ENUM['/contractor-permission-profiles'],
})
export class ContractorPermissionProfilesController {
  constructor(
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
  ) {}
}
