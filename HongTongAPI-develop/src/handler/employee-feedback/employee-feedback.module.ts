import { Logger, Module } from '@nestjs/common';
import { EmployeeFeedbackController } from './employee-feedback.controller';
import { employeeFeedbackProviders } from '../../group-providers/employee-feedback-providers';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';

@Module({
  controllers: [EmployeeFeedbackController],
  providers: employeeFeedbackProviders,
  imports: [RemoLoggerModule.register(new Logger(EmployeeFeedbackModule.name))],
})
export class EmployeeFeedbackModule {}
