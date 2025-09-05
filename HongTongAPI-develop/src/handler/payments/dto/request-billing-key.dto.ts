import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export enum RequestBillingAuthResponseEnum {
  'success' = 'success',
  'fail' = 'fail',
}
export class RequestBillingKeyQueryDto {
  @IsString()
  @IsUUID(4)
  customerKey: string;
  @IsString()
  @MaxLength(300)
  authKey: string;
  @IsOptional()
  @IsString()
  message?: string;
  @IsOptional()
  code?: string;
}
export class RequestBillingKeyParamsDto {
  @IsString()
  @IsEnum(RequestBillingAuthResponseEnum)
  responseStatus: keyof typeof RequestBillingAuthResponseEnum;
}
