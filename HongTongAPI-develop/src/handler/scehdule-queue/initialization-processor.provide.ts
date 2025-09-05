import {
  BULL_INITIALIZATION_QUEUE,
  INITIALIZATION_PROCESSOR,
} from '../../constants/QueueNameConstants';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { DataSource } from 'typeorm';
import { Queue } from 'bullmq';
import { RemoLogger } from '../../logger/RemoLogger';
import { Logger } from '@nestjs/common';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { InitializationProcessor } from './initialization.processor';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { ContractorsService } from '../contractors/contractors.service';
import { TeamsService } from '../teams/teams.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { RiskCategoriesService } from '../risk-categories/risk-categories.service';
import { FcmService } from '../emergency-sirens/fcm.service';
import { UsersService } from '../users/users.service';
import { PermissionsService } from '../permissions/permissions.service';

export const initializationProcessorProvide = {
  provide: INITIALIZATION_PROCESSOR,
  useFactory: (
    usersService: UsersService,
    permissionsService: PermissionsService,
    configService: ConfigService,
    httpService: HttpService,
    tongPlacesService: TongPlacesService,
    contractorsService: ContractorsService,
    teamsService: TeamsService,
    jobTitlesService: JobTitlesService,
    riskCategoriesService: RiskCategoriesService,
    fcmService: FcmService,
    dataSource: DataSource,
    initializationQueue: Queue,
  ) => {
    return new InitializationProcessor(
      usersService,
      permissionsService,
      configService,
      httpService,
      tongPlacesService,
      contractorsService,
      teamsService,
      jobTitlesService,
      riskCategoriesService,
      fcmService,
      new RemoLogger(new Logger(InitializationProcessor.name)),
      dataSource,
      initializationQueue,
    );
  },
  inject: [
    UsersService,
    PermissionsService,
    ConfigService,
    HttpService,
    TongPlacesService,
    ContractorsService,
    TeamsService,
    JobTitlesService,
    RiskCategoriesService,
    FcmService,
    DATA_SOURCE,
    BULL_INITIALIZATION_QUEUE,
  ],
};
