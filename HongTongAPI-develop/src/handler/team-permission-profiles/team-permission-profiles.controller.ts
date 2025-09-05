import { Controller } from '@nestjs/common';
import { TeamPermissionProfilesService } from './team-permission-profiles.service';
import { ApiTags } from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/team-permission-profiles'])
@Controller({ version: '1', path: RESOURCE_ENUM['/team-permission-profiles'] })
export class TeamPermissionProfilesController {
  constructor(
    private readonly teamPermissionProfilesService: TeamPermissionProfilesService,
  ) {}
}
