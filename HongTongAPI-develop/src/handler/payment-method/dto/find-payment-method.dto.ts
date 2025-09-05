import { IsBoolean, IsOptional, IsUUID } from 'class-validator';

export class FindPaymentMethodWithTongPlaceUUIDDto {
  @IsUUID(4)
  uuid: string;
}
export class FindOnePaymentMethodWithTongPlaceUUIDDto extends FindPaymentMethodWithTongPlaceUUIDDto {
  @IsOptional()
  @IsBoolean()
  withTongPlace?: boolean;
}

export class FindPaymentMethodWithContractorUUIDDto extends FindPaymentMethodWithTongPlaceUUIDDto {}
