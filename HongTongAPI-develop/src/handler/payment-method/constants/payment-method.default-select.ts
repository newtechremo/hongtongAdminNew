import { FindOptionsSelect } from 'typeorm';
import { PaymentMethod } from '../entities/payment-method.entity';

export const PaymentMethodDefaultSelect: FindOptionsSelect<PaymentMethod> = {
  uuid: true,
  method: true,
  billingKey: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
};

export const PaymentMethodWithOutBillingKeySelect: FindOptionsSelect<
  Omit<PaymentMethod, 'billingKey'>
> = {
  uuid: true,
  method: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
};
