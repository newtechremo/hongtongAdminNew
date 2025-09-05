import { Logger, Module } from '@nestjs/common';
import { PartnerCompanyAttendancesController } from './partner-company-attendances.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { partnerCompanyAttendancesProviders } from '../../group-providers/partner-company-attendances.providers';

@Module({
  controllers: [PartnerCompanyAttendancesController],
  providers: partnerCompanyAttendancesProviders,
  imports: [
    RemoLoggerModule.register(new Logger(PartnerCompanyAttendancesModule.name)),
  ],
})
export class PartnerCompanyAttendancesModule {}
