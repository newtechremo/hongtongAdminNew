import { Logger, Module } from '@nestjs/common';
import { TeamsController } from './teams.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { teamsProviders } from '../../group-providers/teams.providers';

@Module({
  controllers: [TeamsController],
  providers: teamsProviders,
  imports: [RemoLoggerModule.register(new Logger(TeamsModule.name))],
})
export class TeamsModule {}
