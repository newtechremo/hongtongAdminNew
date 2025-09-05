import {
  DATA_SOURCE,
  SUBSCRIBE_PLAN_REPOSITORY,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { SubscribePlan } from './entities/subscribe-plan.entity';

export const subscribePlanProvider = {
  provide: SUBSCRIBE_PLAN_REPOSITORY,
  useFactory: (dataSource: DataSource) =>
    dataSource.getRepository(SubscribePlan),
  inject: [DATA_SOURCE],
};
