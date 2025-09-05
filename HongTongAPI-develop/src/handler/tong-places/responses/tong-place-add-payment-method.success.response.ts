import { PickType } from '@nestjs/swagger';
import { PaymentMethod } from '../../payment-method/entities/payment-method.entity';

export class PaymentMethodBaseResponse extends PickType(PaymentMethod, [
  'uuid',
  'method',
  'createdAt',
  'updatedAt',
  'deletedAt',
]) {}
export class TongPlaceAddPaymentMethodSuccessResponse extends PaymentMethodBaseResponse {}
