import { PartialType } from '@nestjs/swagger';
import { CreateTeamAttendanceCountDto } from './create-team-attendance-count.dto';

export class UpdateTeamAttendanceCountDto extends PartialType(
  CreateTeamAttendanceCountDto,
) {}
