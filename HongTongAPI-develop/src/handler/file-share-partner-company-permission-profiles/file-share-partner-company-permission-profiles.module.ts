import { Logger, Module } from '@nestjs/common';
import { fileSharePartnerCompanyPermissionProfilesProviders } from '../../group-providers/file-share-partner-company-permission-profiles.providers';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';

@Module({
  controllers: [],
  providers: fileSharePartnerCompanyPermissionProfilesProviders,
  imports: [
    RemoLoggerModule.register(
      new Logger(FileSharePartnerCompanyPermissionProfilesModule.name),
    ),
  ],
})
export class FileSharePartnerCompanyPermissionProfilesModule {}
