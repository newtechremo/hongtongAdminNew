import { PartialType } from '@nestjs/swagger';
import { CreateTeamAttendanceDto } from './create-team-attendance.dto';

export class UpdateTeamAttendanceDto extends PartialType(
  CreateTeamAttendanceDto,
) {}
