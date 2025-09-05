import { Logger, Module } from '@nestjs/common';
import { fileShareTongPlacePermissionProfilesProviders } from '../../group-providers/file-share-tong-place-permission-profiles.providers';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';

@Module({
  controllers: [],
  providers: fileShareTongPlacePermissionProfilesProviders,
  imports: [
    RemoLoggerModule.register(
      new Logger(FileShareTongPlacePermissionProfilesModule.name),
    ),
  ],
})
export class FileShareTongPlacePermissionProfilesModule {}
