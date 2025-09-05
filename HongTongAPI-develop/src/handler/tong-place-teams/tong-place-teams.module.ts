import { Logger, Module } from '@nestjs/common';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { tongPlaceTeamsProviders } from '../../group-providers/tong-place-teams.providers';

@Module({
  controllers: [],
  providers: tongPlaceTeamsProviders,
  imports: [RemoLoggerModule.register(new Logger(TongPlaceTeamsModule.name))],
})
export class TongPlaceTeamsModule {}
