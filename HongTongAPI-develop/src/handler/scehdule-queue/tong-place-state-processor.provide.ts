import { ConfigService } from '@nestjs/config';
import {
  BULL_TONG_PLACE_STATE_QUEUE,
  TONG_PLACE_STATE_PROCESSOR,
} from '../../constants/QueueNameConstants';
import { DataSource } from 'typeorm';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { Queue } from 'bullmq';
import { TongPlaceStateProcessor } from './tong-place-state.processor';
import { RemoLogger } from '../../logger/RemoLogger';
import { Logger } from '@nestjs/common';
import { DATA_SOURCE } from '../../constants/ProvideConstants';

export const tongPlaceStateProcessorProvide = {
  provide: TONG_PLACE_STATE_PROCESSOR,
  useFactory: (
    configService: ConfigService,
    dataSource: DataSource,
    tongPlacesService: TongPlacesService,
    tongPlaceStateQueue: Queue,
  ) => {
    return new TongPlaceStateProcessor(
      configService,
      new RemoLogger(new Logger(TongPlaceStateProcessor.name)),
      dataSource,
      tongPlacesService,
      tongPlaceStateQueue,
    );
  },
  inject: [
    ConfigService,
    DATA_SOURCE,
    TongPlacesService,
    BULL_TONG_PLACE_STATE_QUEUE,
  ],
};
