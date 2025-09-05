import { Logger, Module } from '@nestjs/common';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { partnerCompanyTeamsProviders } from '../../group-providers/partner-company-teams.providers';

@Module({
  controllers: [],
  providers: partnerCompanyTeamsProviders,
  imports: [
    RemoLoggerModule.register(new Logger(PartnerCompanyTeamsModule.name)),
  ],
})
export class PartnerCompanyTeamsModule {}
