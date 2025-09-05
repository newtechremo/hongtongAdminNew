import {
  BULL_FCM_QUEUE,
  FCM_PROCESSOR,
} from '../../constants/QueueNameConstants';
import { FcmService } from '../emergency-sirens/fcm.service';
import { UsersService } from '../users/users.service';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { DataSource } from 'typeorm';
import { Queue } from 'bullmq';
import { RemoLogger } from '../../logger/RemoLogger';
import { Logger } from '@nestjs/common';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { FCMProcessor } from './fcm.processor';

export const fcmProcessorProvider = {
  provide: FCM_PROCESSOR,
  useFactory: (
    fcmService: FcmService,
    usersService: UsersService,
    configService: ConfigService,
    httpService: HttpService,
    dataSource: DataSource,
    fcmQueue: Queue,
  ) => {
    return new FCMProcessor(
      fcmService,
      usersService,
      configService,
      httpService,
      new RemoLogger(new Logger(FCMProcessor.name)),
      dataSource,
      fcmQueue,
    );
  },
  inject: [
    FcmService,
    UsersService,
    ConfigService,
    HttpService,
    DATA_SOURCE,
    BULL_FCM_QUEUE,
  ],
};
