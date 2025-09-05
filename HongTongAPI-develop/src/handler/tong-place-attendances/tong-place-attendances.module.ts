import { Logger, Module } from '@nestjs/common';
import { TongPlaceAttendancesController } from './tong-place-attendances.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';

@Module({
  controllers: [TongPlaceAttendancesController],
  providers: tongPlaceAttendancesProviders,
  imports: [
    RemoLoggerModule.register(new Logger(TongPlaceAttendancesModule.name)),
  ],
})
export class TongPlaceAttendancesModule {}
