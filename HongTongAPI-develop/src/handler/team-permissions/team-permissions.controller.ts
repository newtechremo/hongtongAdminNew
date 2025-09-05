import { Controller } from '@nestjs/common';
import { TeamPermissionsService } from './team-permissions.service';
import { ApiTags } from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/team-permissions'])
@Controller({ version: '1', path: RESOURCE_ENUM['/team-permissions'] })
export class TeamPermissionsController {
  constructor(
    private readonly teamPermissionsService: TeamPermissionsService,
  ) {}
}
