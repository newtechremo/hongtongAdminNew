import { Logger, Module } from '@nestjs/common';
import { TeamPermissionsController } from './team-permissions.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';

@Module({
  controllers: [TeamPermissionsController],
  providers: teamPermissionsProviders,
  imports: [RemoLoggerModule.register(new Logger(TeamPermissionsModule.name))],
})
export class TeamPermissionsModule {}
