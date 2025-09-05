import { Controller } from '@nestjs/common';
import { TeamAttendanceCountsService } from './team-attendance-counts.service';
import { ApiTags } from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/team-attendance-counts'])
@Controller({ version: '1', path: RESOURCE_ENUM['/team-attendance-counts'] })
export class TeamAttendanceCountsController {
  constructor(
    private readonly teamAttendanceCountsService: TeamAttendanceCountsService,
  ) {}
}
