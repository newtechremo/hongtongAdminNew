import { Logger, Module } from '@nestjs/common';
import { AtomicQuotaController } from './atomic-quota.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { atomicQuotasProviders } from '../../group-providers/atomic-quotas.providers';

@Module({
  controllers: [AtomicQuotaController],
  providers: atomicQuotasProviders,
  imports: [RemoLoggerModule.register(new Logger(AtomicQuotaModule.name))],
})
export class AtomicQuotaModule {}
