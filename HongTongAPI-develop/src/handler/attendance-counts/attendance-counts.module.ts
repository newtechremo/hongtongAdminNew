import { Logger, Module } from '@nestjs/common';
import { AttendanceCountsController } from './attendance-counts.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { attendanceCountsProviders } from '../../group-providers/attendance-counts.provider';

@Module({
  controllers: [AttendanceCountsController],
  providers: attendanceCountsProviders,
  imports: [RemoLoggerModule.register(new Logger(AttendanceCountsModule.name))],
})
export class AttendanceCountsModule {}
