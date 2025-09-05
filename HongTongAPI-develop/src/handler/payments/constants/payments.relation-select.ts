import { FindOptionsSelect } from 'typeorm';
import { Payment } from '../entities/payment.entity';
import { PaymentsDefaultSelect } from './payments.default-select';
import { TongPlaceDefaultSelect } from '../../tong-places/constants/tong-place.default-select';
import { SubscribePlanDefaultSelect } from '../../subscribe-plans/constants/subscribe-plan.default-select';

export const PaymentsWithALLRelationSelect: FindOptionsSelect<Payment> = {
  ...PaymentsDefaultSelect,
  subscriber: TongPlaceDefaultSelect,
  subscribePlan: SubscribePlanDefaultSelect,
  prevPayment: PaymentsDefaultSelect,
  nextPayment: PaymentsDefaultSelect,
};
