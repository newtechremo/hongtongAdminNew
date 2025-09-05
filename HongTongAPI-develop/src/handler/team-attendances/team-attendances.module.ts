import { Logger, Module } from '@nestjs/common';
import { TeamAttendancesController } from './team-attendances.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { teamAttendancesProviders } from '../../group-providers/team-attendances.providers';

@Module({
  controllers: [TeamAttendancesController],
  providers: teamAttendancesProviders,
  imports: [RemoLoggerModule.register(new Logger(TeamAttendancesModule.name))],
})
export class TeamAttendancesModule {}
