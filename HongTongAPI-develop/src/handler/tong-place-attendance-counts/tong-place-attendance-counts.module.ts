import { Logger, Module } from '@nestjs/common';
import { TongPlaceAttendanceCountsController } from './tong-place-attendance-counts.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { tongPlaceAttendanceCountsProviders } from '../../group-providers/tong-place-attendance-counts.providers';

@Module({
  controllers: [TongPlaceAttendanceCountsController],
  providers: tongPlaceAttendanceCountsProviders,
  imports: [
    RemoLoggerModule.register(new Logger(TongPlaceAttendanceCountsModule.name)),
  ],
})
export class TongPlaceAttendanceCountsModule {}
