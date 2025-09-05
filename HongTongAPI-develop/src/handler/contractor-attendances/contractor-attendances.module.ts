import { Logger, Module } from '@nestjs/common';
import { ContractorAttendancesController } from './contractor-attendances.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { contractorAttendancesProviders } from '../../group-providers/contractor-attendances.providers';

@Module({
  controllers: [ContractorAttendancesController],
  providers: contractorAttendancesProviders,
  imports: [
    RemoLoggerModule.register(new Logger(ContractorAttendancesModule.name)),
  ],
})
export class ContractorAttendancesModule {}
