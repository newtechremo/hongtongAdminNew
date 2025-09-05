import { FindOptionsSelect } from 'typeorm';
import { PaymentMethod } from '../entities/payment-method.entity';
import {
  PaymentMethodDefaultSelect,
  PaymentMethodWithOutBillingKeySelect,
} from './payment-method.default-select';
import { TongPlaceDefaultSelect } from '../../tong-places/constants/tong-place.default-select';

export const PaymentMethodWithTongPlaceDefaultSelect: FindOptionsSelect<PaymentMethod> =
  {
    ...PaymentMethodDefaultSelect,
    tongPlace: TongPlaceDefaultSelect,
  };
export const PaymentMethodWithTongPlaceWithOutBillingKeyDefaultSelect: FindOptionsSelect<PaymentMethod> =
  {
    ...PaymentMethodWithOutBillingKeySelect,
    tongPlace: TongPlaceDefaultSelect,
  };
