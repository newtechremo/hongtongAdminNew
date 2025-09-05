import { FindOptionsSelect } from 'typeorm';
import { Payment } from '../entities/payment.entity';

export const PaymentsDefaultSelect: FindOptionsSelect<Payment> = {
  uuid: true,
  remoPaymentProgressStatus: true,
  remoPaymentPlanChangeStatus: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  version: true,
};
