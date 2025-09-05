// noinspection JSUnusedGlobalSymbols

import { plainToClass } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsMobilePhone,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsPhoneNumber,
  IsString,
  validateSync,
} from 'class-validator';

export enum Environment {
  Local = 'local',
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

export enum JWTAlgorithm {
  HS256 = 'HS256',
  HS512 = 'HS512',
}

export enum API_USE_FLAG {
  Use = 'use',
  NotUse = 'notUse',
}

class EnvironmentVariables {
  @IsEnum(Environment)
  NODE_ENV: Environment;
  @IsNumber()
  PORT: number;
  @IsString()
  JWT_SECRET: string;
  @IsEnum(JWTAlgorithm)
  JWT_ALG: JWTAlgorithm;
  @IsString()
  @IsMobilePhone()
  NCP_FROM_NO: string;
  @IsString()
  NCP_SNS_SERVICE_ID: string;
  @IsString()
  NCP_ALIMTALK_SERVICE_ID: string;
  @IsString()
  NCP_API_ACCESSKEY_ID: string;
  @IsString()
  NCP_API_SECRETKEY: string;
  @IsEnum(API_USE_FLAG)
  NCP_API_SENS_FLAG: API_USE_FLAG;
  @IsString()
  S3BUCKET_PUBLIC: string;
  @IsString()
  S3BUCKET_PRIVATE: string;
  @IsString()
  S3BUCKET_PROTECTED: string;
  @IsString()
  S3BUCKET_REGION: string;
  @IsString()
  COG_IDENTITY_POOL_ID: string;
  @IsString()
  COG_DEV_PROVIDER_NAME: string;
  @IsString()
  COG_ADMIN_IDENTITY_POOL_ID: string;
  @IsString()
  COG_ADMIN_PROVIDER_NAME: string;
  @IsString()
  FCM_CREDENTIALS_PATH: string;
  @IsString()
  FCM_TEST_TOKEN: string;
  @IsString()
  ADMIN_SECRET_KEY: string;
  @IsString()
  DB_HOST: string;
  @IsInt()
  DB_PORT: number;
  @IsString()
  DB_USERNAME: string;
  @IsString()
  DB_PASSWORD: string;
  @IsString()
  DB_DATABASE: string;
  @IsString()
  HOST: string;
  @IsString()
  AWS_CONFIG_PATH: string;
  @IsString()
  APPLE_APP_STORE_CONNECT_API_ISSUER_ID: string;
  @IsString()
  APPLE_APP_STORE_CONNECT_API_KEY_ID: string;
  @IsNumberString()
  APPLE_APP_STORE_APP_ID: string;
  @IsString()
  GUARD_IGNORE_KEY: string;
  @IsString()
  REDIS_HOST: string;
  @IsNumberString()
  REDIS_PORT: string;
  @IsOptional()
  @IsString()
  REDIS_USERNAME?: string;
  @IsString()
  REDIS_PASSWORD: string;
  @IsNumberString()
  REDIS_DATABASE: string;
  @IsString()
  TOSS_PAYMENTS_CLIENT_SECRET_KEY: string;
  @IsString()
  TOSS_PAYMENTS_CLIENT_WIDGET_SECRET_KEY: string;
  @IsString()
  TOSS_PAYMENTS_CLIENT_API_CLIENT_SECRET_KEY: string;
  @IsString()
  TOSS_PAYMENTS_CLIENT_API_SECRET_KEY: string;
  @IsString()
  SHORT_URL_HOST: string;
  @IsString()
  SALES_MANAGER_HOST: string;
  @IsPhoneNumber('KR')
  TONG_PEOPLE_CONTACT_PHONE: string;
  @IsEmail()
  TONG_PEOPLE_CONTACT_EMAIL: string;
  @IsEmail()
  TONG_PEOPLE_NO_REPLY_EMAIL: string;
  @IsString()
  CRYPTO_KEY: string;
  @IsString()
  CRYPTO_SALT: string;
  @IsOptional()
  @IsString()
  OPENAI_API_KEY?: string;
  @IsOptional()
  @IsString()
  OPENAI_BASE_URL?: string;
  @IsOptional()
  @IsString()
  OPENAI_PROJECT_ID?: string;
  @IsOptional()
  @IsString()
  OPENAI_ORG_ID?: string;
  @IsOptional()
  @IsString()
  GOOGLE_WEB_API_KEY?: string;
  @IsOptional()
  @IsString()
  GOOGLE_CALENDAR_META_DATA_PATH: string;
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToClass(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });
  if (errors.length > 0) {
    throw new Error(errors.toString());
  }
  return validatedConfig;
}
