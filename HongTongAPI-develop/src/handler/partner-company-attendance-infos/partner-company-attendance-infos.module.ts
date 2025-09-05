import { Logger, Module } from '@nestjs/common';
import { PartnerCompanyAttendanceInfosController } from './partner-company-attendance-infos.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { partnerCompanyAttendanceInfosProviders } from '../../group-providers/partner-company-attendance-infos.providers';

@Module({
  controllers: [PartnerCompanyAttendanceInfosController],
  providers: partnerCompanyAttendanceInfosProviders,
  imports: [
    RemoLoggerModule.register(
      new Logger(PartnerCompanyAttendanceInfosModule.name),
    ),
  ],
})
export class PartnerCompanyAttendanceInfosModule {}
