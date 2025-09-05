import { IsBoolean, IsOptional, IsUUID } from 'class-validator';

export class FindLatestPaymentFromTongPlaceParamDto {
  @IsUUID(4)
  tongPlaceUUID: string;
  @IsOptional()
  @IsBoolean()
  withAllState?: boolean;
}
