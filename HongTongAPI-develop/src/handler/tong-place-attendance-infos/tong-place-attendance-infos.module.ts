import { Logger, Module } from '@nestjs/common';
import { TongPlaceAttendanceInfosController } from './tong-place-attendance-infos.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { tongPlaceAttendanceInfosProviders } from '../../group-providers/tong-place-attendance-infos.providers';

@Module({
  controllers: [TongPlaceAttendanceInfosController],
  providers: tongPlaceAttendanceInfosProviders,
  imports: [
    RemoLoggerModule.register(new Logger(TongPlaceAttendanceInfosModule.name)),
  ],
})
export class TongPlaceAttendanceInfosModule {}
