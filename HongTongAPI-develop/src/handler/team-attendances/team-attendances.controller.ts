import { Controller } from '@nestjs/common';
import { TeamAttendancesService } from './team-attendances.service';
import { ApiTags } from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/team-attendances'])
@Controller({ version: '1', path: RESOURCE_ENUM['/team-attendances'] })
export class TeamAttendancesController {
  constructor(
    private readonly teamAttendancesService: TeamAttendancesService,
  ) {}
}
