import { Logger, Module } from '@nestjs/common';
import { SubscribePlanAtomicQuotaController } from './subscribe-plan-atomic-quota.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { subscribePlanAtomicQuotasProviders } from '../../group-providers/subscribe-plan-atomic-quotas.providers';

@Module({
  controllers: [SubscribePlanAtomicQuotaController],
  providers: subscribePlanAtomicQuotasProviders,
  imports: [
    RemoLoggerModule.register(new Logger(SubscribePlanAtomicQuotaModule.name)),
  ],
})
export class SubscribePlanAtomicQuotaModule {}
