import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import {
  ATTENDANCE_PROCESSOR,
  BULL_ATTENDANCE_QUEUE,
} from '../../constants/QueueNameConstants';
import { RemoLogger } from '../../logger/RemoLogger';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Queue } from 'bullmq';
import { AttendanceProcessor } from './attendance.processor';
import { AttendancesService } from '../attendances/attendances.service';
import { AttendanceCountsService } from '../attendance-counts/attendance-counts.service';
import { ContractorAttendanceInfosService } from '../contractor-attendance-infos/contractor-attendance-infos.service';
import { PartnerCompanyAttendanceInfosService } from '../partner-company-attendance-infos/partner-company-attendance-infos.service';
import { TongPlaceAttendanceInfosService } from '../tong-place-attendance-infos/tong-place-attendance-infos.service';
import { FcmService } from '../emergency-sirens/fcm.service';
import { UsersService } from '../users/users.service';

export const attendanceProcessorProvide = {
  provide: ATTENDANCE_PROCESSOR,
  useFactory: (
    fcmService: FcmService,
    usersService: UsersService,
    configService: ConfigService,
    httpService: HttpService,
    attendancesService: AttendancesService,
    attendanceCountsService: AttendanceCountsService,
    contractorAttendanceInfosService: ContractorAttendanceInfosService,
    partnerCompanyAttendanceInfosService: PartnerCompanyAttendanceInfosService,
    tongPlaceAttendanceInfosService: TongPlaceAttendanceInfosService,
    dataSource: DataSource,
    attendanceQueue: Queue,
  ) => {
    return new AttendanceProcessor(
      fcmService,
      usersService,
      configService,
      httpService,
      attendancesService,
      attendanceCountsService,
      contractorAttendanceInfosService,
      partnerCompanyAttendanceInfosService,
      tongPlaceAttendanceInfosService,
      new RemoLogger(new Logger(AttendanceProcessor.name)),
      dataSource,
      attendanceQueue,
    );
  },
  inject: [
    FcmService,
    UsersService,
    ConfigService,
    HttpService,
    AttendancesService,
    AttendanceCountsService,
    ContractorAttendanceInfosService,
    PartnerCompanyAttendanceInfosService,
    TongPlaceAttendanceInfosService,
    DATA_SOURCE,
    BULL_ATTENDANCE_QUEUE,
  ],
};
