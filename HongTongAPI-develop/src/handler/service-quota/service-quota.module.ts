import { Logger, Module } from '@nestjs/common';
import { ServiceQuotaController } from './service-quota.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { serviceQuotaProviders } from '../../group-providers/service-quota.providers';

@Module({
  controllers: [ServiceQuotaController],
  providers: serviceQuotaProviders,
  imports: [RemoLoggerModule.register(new Logger(ServiceQuotaModule.name))],
})
export class ServiceQuotaModule {}
