import { Logger, Module } from '@nestjs/common';
import { AttendanceAccidentsController } from './attendance-accidents.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { attendanceAccidentsProviders } from '../../group-providers/attendance-accidents.providers';

@Module({
  controllers: [AttendanceAccidentsController],
  providers: attendanceAccidentsProviders,
  imports: [
    RemoLoggerModule.register(new Logger(AttendanceAccidentsModule.name)),
  ],
})
export class AttendanceAccidentsModule {}
