import { Logger, Module } from '@nestjs/common';
import { PartnerCompanyPermissionProfilesController } from './partner-company-permission-profiles.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';

@Module({
  controllers: [PartnerCompanyPermissionProfilesController],
  providers: partnerCompanyPermissionProfilesProviders,
  imports: [
    RemoLoggerModule.register(
      new Logger(PartnerCompanyPermissionProfilesModule.name),
    ),
  ],
})
export class PartnerCompanyPermissionProfilesModule {}
