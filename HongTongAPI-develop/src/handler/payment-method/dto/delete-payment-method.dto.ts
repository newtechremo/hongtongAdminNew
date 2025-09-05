import { IsUUID } from 'class-validator';

export class DeletePaymentMethodWithTongPlaceUUIDDto {
  @IsUUID(4)
  paymentMethodUUID: string;
  @IsUUID(4)
  tongPlaceUUID: string;
}
export class DeletePaymentMethodWithContractorUUIDDto {
  @IsUUID(4)
  contractorUUID: string;
}
