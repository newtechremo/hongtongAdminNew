import { Payment } from '../handler/payments/entities/payment.entity';
import { OrderSubscribePlanHandlerResultCodeEnum } from '../handler/payments/enum/order-subscribe-plan-handler.enum';

export type OrderSubscribePlanHandlerResultCodeType =
  keyof typeof OrderSubscribePlanHandlerResultCodeEnum;
export type OrderSubscribePlanHandlerResultType = {
  isUpdate: boolean;
  isCreate: boolean;
  createdPayment?: Payment;
  updatedPayment?: Payment;
  resultCode: OrderSubscribePlanHandlerResultCodeType;
};
export type OrderSubscribePlanHandlerReturnType =
  OrderSubscribePlanHandlerResultType;
