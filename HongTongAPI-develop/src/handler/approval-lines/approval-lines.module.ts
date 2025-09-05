import { Logger, Module } from '@nestjs/common';
import { ApprovalLinesController } from './approval-lines.controller';
import { approvalLinesProviders } from '../../group-providers/approval-lines.providers';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';

@Module({
  controllers: [ApprovalLinesController],
  providers: approvalLinesProviders,
  imports: [RemoLoggerModule.register(new Logger(ApprovalLinesModule.name))],
})
export class ApprovalLinesModule {}
