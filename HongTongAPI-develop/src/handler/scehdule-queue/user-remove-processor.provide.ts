import {
  BULL_USER_REMOVE_QUEUE,
  USER_REMOVE_PROCESSOR,
} from '../../constants/QueueNameConstants';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { DataSource } from 'typeorm';
import { Queue } from 'bullmq';
import { InitializationProcessor } from './initialization.processor';
import { RemoLogger } from '../../logger/RemoLogger';
import { Logger } from '@nestjs/common';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { UsersService } from '../users/users.service';
import { UserRemoveProcessor } from './user-remove.processor';

export const userRemoveProcessorProvide = {
  provide: USER_REMOVE_PROCESSOR,
  useFactory: (
    configService: ConfigService,
    httpService: HttpService,
    usersService: UsersService,
    dataSource: DataSource,
    userRemoveQueue: Queue,
  ) => {
    return new UserRemoveProcessor(
      configService,
      httpService,
      usersService,
      new RemoLogger(new Logger(InitializationProcessor.name)),
      dataSource,
      userRemoveQueue,
    );
  },
  inject: [
    ConfigService,
    HttpService,
    UsersService,
    DATA_SOURCE,
    BULL_USER_REMOVE_QUEUE,
  ],
};
