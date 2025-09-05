import { Logger, Module } from '@nestjs/common';
import { PartnerCompanyAttendanceCountsController } from './partner-company-attendance-counts.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { partnerCompanyAttendanceCountsProviders } from '../../group-providers/partner-company-attendance-counts.providers';

@Module({
  controllers: [PartnerCompanyAttendanceCountsController],
  providers: partnerCompanyAttendanceCountsProviders,
  imports: [
    RemoLoggerModule.register(
      new Logger(PartnerCompanyAttendanceCountsModule.name),
    ),
  ],
})
export class PartnerCompanyAttendanceCountsModule {}
