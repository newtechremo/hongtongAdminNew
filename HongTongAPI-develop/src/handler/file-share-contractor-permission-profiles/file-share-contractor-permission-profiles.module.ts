import { Logger, Module } from '@nestjs/common';
import { fileShareContractorPermissionProfilesProviders } from '../../group-providers/file-share-contractor-permission-profiles.providers';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';

@Module({
  controllers: [],
  providers: fileShareContractorPermissionProfilesProviders,
  imports: [
    RemoLoggerModule.register(
      new Logger(FileShareContractorPermissionProfilesModule.name),
    ),
  ],
})
export class FileShareContractorPermissionProfilesModule {}
