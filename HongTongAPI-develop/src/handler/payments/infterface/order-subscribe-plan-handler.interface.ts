import { OrderSubscribePlanDto } from '../../tong-places/dto/order-subscribe-plan.dto';
import { OrderSubscribePlanHandlerReturnType } from '../../../types/order-subscribe-plan-handler-types';
import { QueryRunner } from 'typeorm';

export interface IOrderSubscribePlanHandler {
  (params: OrderSubscribePlanDto, queryRunner?: QueryRunner):
    | Promise<OrderSubscribePlanHandlerReturnType>
    | OrderSubscribePlanHandlerReturnType;
}
