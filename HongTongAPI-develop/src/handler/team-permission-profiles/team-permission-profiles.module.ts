import { Logger, Module } from '@nestjs/common';
import { TeamPermissionProfilesController } from './team-permission-profiles.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';

@Module({
  controllers: [TeamPermissionProfilesController],
  providers: teamPermissionProfilesProviders,
  imports: [
    RemoLoggerModule.register(new Logger(TeamPermissionProfilesModule.name)),
  ],
})
export class TeamPermissionProfilesModule {}
