import { Logger, Module } from '@nestjs/common';
import { ContractorAttendanceCountsController } from './contractor-attendance-counts.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { contractorAttendanceCountsProviders } from '../../group-providers/contractor-attendance-counts.provider';

@Module({
  controllers: [ContractorAttendanceCountsController],
  providers: contractorAttendanceCountsProviders,
  imports: [
    RemoLoggerModule.register(
      new Logger(ContractorAttendanceCountsModule.name),
    ),
  ],
})
export class ContractorAttendanceCountsModule {}
