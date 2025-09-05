import { Logger, Module } from '@nestjs/common';
import { TeamAttendanceCountsController } from './team-attendance-counts.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { teamAttendanceCountsProviders } from '../../group-providers/team-attendance-counts.providers';

@Module({
  controllers: [TeamAttendanceCountsController],
  providers: teamAttendanceCountsProviders,
  imports: [
    RemoLoggerModule.register(new Logger(TeamAttendanceCountsModule.name)),
  ],
})
export class TeamAttendanceCountsModule {}
