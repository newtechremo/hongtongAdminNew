import { Logger, Module } from '@nestjs/common';
import { PartnerCompaniesController } from './partner-companies.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';

@Module({
  controllers: [PartnerCompaniesController],
  providers: partnerCompaniesProviders,
  imports: [RemoLoggerModule.register(new Logger(PartnerCompaniesModule.name))],
})
export class PartnerCompaniesModule {}
