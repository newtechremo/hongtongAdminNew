import { Logger, Module } from '@nestjs/common';
import { ProfilesController } from './profiles.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { profilesProviders } from '../../group-providers/profiles.providers';

@Module({
  controllers: [ProfilesController],
  providers: profilesProviders,
  imports: [RemoLoggerModule.register(new Logger(ProfilesModule.name))],
})
export class ProfilesModule {}
