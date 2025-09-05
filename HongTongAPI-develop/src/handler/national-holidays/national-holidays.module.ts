import { Logger, Module } from '@nestjs/common';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { nationalHolliDaysProviders } from '../../group-providers/national-holli-days.providers';
import { NationalHolidaysController } from './national-holidays.controller';

@Module({
  controllers: [NationalHolidaysController],
  providers: nationalHolliDaysProviders,
  imports: [RemoLoggerModule.register(new Logger(NationalHolidaysModule.name))],
})
export class NationalHolidaysModule {}
