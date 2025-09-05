import { Logger, Module } from '@nestjs/common';
import { PartnerCompanyPermissionsController } from './partner-company-permissions.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';

@Module({
  controllers: [PartnerCompanyPermissionsController],
  providers: partnerCompanyPermissionsProviders,
  imports: [
    RemoLoggerModule.register(new Logger(PartnerCompanyPermissionsModule.name)),
  ],
})
export class PartnerCompanyPermissionsModule {}
