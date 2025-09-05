import { Logger, Module } from '@nestjs/common';
import { OrganizationQuotaController } from './organization-quota.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { organizationQuotasProviders } from '../../group-providers/organization-quotas.providers';

@Module({
  controllers: [OrganizationQuotaController],
  providers: organizationQuotasProviders,
  imports: [
    RemoLoggerModule.register(new Logger(OrganizationQuotaModule.name)),
  ],
})
export class OrganizationQuotaModule {}
