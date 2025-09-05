import { Logger, Module } from '@nestjs/common';
import { approvalItemsProviders } from '../../group-providers/approval-items.providers';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';

@Module({
  controllers: [],
  providers: approvalItemsProviders,
  imports: [RemoLoggerModule.register(new Logger(ApprovalItemsModule.name))],
})
export class ApprovalItemsModule {}
