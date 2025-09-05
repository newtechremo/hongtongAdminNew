import { FindOptionsSelect } from 'typeorm';
import { SubscribePlan } from '../entities/subscribe-plan.entity';

export const SubscribePlanDefaultSelect: FindOptionsSelect<SubscribePlan> = {
  uuid: true,
  name: true,
  description: true,
  price: true,
  duration: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  version: true,
};
