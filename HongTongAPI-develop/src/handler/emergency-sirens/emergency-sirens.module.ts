import { Logger, Module } from '@nestjs/common';
import { EmergencySirensController } from './emergency-sirens.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { emergencySirensProviders } from '../../group-providers/emergency-sirens.providers';
import { NationalHolidaysModule } from '../national-holidays/national-holidays.module';
import { TongPlaceAttendancesModule } from '../tong-place-attendances/tong-place-attendances.module';
import { PartnerCompaniesModule } from '../partner-companies/partner-companies.module';

@Module({
  controllers: [EmergencySirensController],
  providers: emergencySirensProviders,
  imports: [
    RemoLoggerModule.register(new Logger(EmergencySirensModule.name)),
    NationalHolidaysModule,
    TongPlaceAttendancesModule,
    PartnerCompaniesModule,
  ],
})
export class EmergencySirensModule {}
