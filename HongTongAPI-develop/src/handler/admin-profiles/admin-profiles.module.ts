import { Logger, Module } from '@nestjs/common';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { adminProfilesProviders } from '../../group-providers/admin-profiles.providers';

@Module({
  controllers: [],
  providers: adminProfilesProviders,
  imports: [RemoLoggerModule.register(new Logger(AdminProfilesModule.name))],
})
export class AdminProfilesModule {}
