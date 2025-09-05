import { Logger, Module } from '@nestjs/common';
import { ContractorAttendanceInfosController } from './contractor-attendance-infos.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { contractorAttendanceInfosProviders } from '../../group-providers/contractor-attendance-infos.providers';

@Module({
  controllers: [ContractorAttendanceInfosController],
  providers: contractorAttendanceInfosProviders,
  imports: [
    RemoLoggerModule.register(new Logger(ContractorAttendanceInfosModule.name)),
  ],
})
export class ContractorAttendanceInfosModule {}
