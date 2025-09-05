import * as CryptoJS from 'crypto-js';
import { ISO3166Alpha2Type } from '../handler/payments/constants/toss-payment-type-constants';
import { TongPlaceAttendance } from '../handler/tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlace } from '../handler/tong-places/entities/tong-place.entity';
import mongoose from 'mongoose';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../constants/ErrorDescriptionConstants';
import { Contractor } from '../handler/contractors/entities/contractor.entity';
import { InitializationTypeEnum } from '../handler/scehdule-queue/initialization.processor';
import { isNumber, isNumberString } from 'class-validator';
import { BadRequestException } from '@nestjs/common';

export const removeBearerStringFromAuthorization = (
  authorization: string,
): string => {
  if (authorization === undefined || authorization === null) {
    return;
  }
  return authorization.replace(/(bearer )|(Bearer )/i, '');
};
/**
 * NCP sens API 요청시 헤더에 보낼 hmac signature 값 생성 함수.
 * @param method
 * @param url
 * @param timestamp
 * @param accessKey
 * @param secretKey
 */
export const makeSignature = (
  method,
  url,
  timestamp,
  accessKey,
  secretKey,
): string => {
  const space = ' ';
  const newLine = '\n';

  const hmac = CryptoJS.algo.HMAC.create(CryptoJS.algo.SHA256, secretKey);
  hmac.update(method);
  hmac.update(space);
  hmac.update(url);
  hmac.update(newLine);
  hmac.update(timestamp);
  hmac.update(newLine);
  hmac.update(accessKey);

  const hash = hmac.finalize();
  return hash.toString(CryptoJS.enc.Base64);
};
export const makeISO3166Alpha2Record = (): Record<
  ISO3166Alpha2Type,
  string
> => {
  const iso3166Alpha2Codes: string[] = [];
  for (let char1 = 'A'.charCodeAt(0); char1 <= 'Z'.charCodeAt(0); char1++) {
    for (let char2 = 'A'.charCodeAt(0); char2 <= 'Z'.charCodeAt(0); char2++) {
      const code = String.fromCharCode(char1) + String.fromCharCode(char2);
      iso3166Alpha2Codes.push(code);
    }
  }

  const iso3166Object: Record<string, string> = {};

  for (const code of iso3166Alpha2Codes) {
    iso3166Object[code] = `Country ${code}`;
  }
  return iso3166Object;
};

export const genNumberStringTwoPad = (v, k) => k.toString().padStart(2, '0');
export const genNumberStringThreePad = (v, k) => k.toString().padStart(3, '0');
export const genNumberStringFourPad = (v, k) => k.toString().padStart(4, '0');
export const genNumberStringFivePad = (v, k) => k.toString().padStart(5, '0');

export const dateToCron = async (date: Date): Promise<string> => {
  const minutes = date.getMinutes();
  const hours = date.getHours();
  const days = date.getDate();
  const months = date.getMonth() + 1;
  const dayOfWeek = date.getDay();
  return `${minutes} ${hours} ${days} ${months} ${dayOfWeek}`;
};

export const genSystemLeaveJobName = (
  tongPlaceAttendance: TongPlaceAttendance,
  userUUID: string,
) => `${tongPlaceAttendance.affiliatedCompany}-${userUUID}`;

export const genTongPlaceStateJobName = (tongPlace: TongPlace) =>
  `${tongPlace.name}-${tongPlace.uuid}`;
export const transformBadRequestExceptionMessageFromMongoValidatorError = (
  e: mongoose.Error.ValidationError,
): string => {
  return `${BAD_REQUEST_RESPONSE_MESSAGE} MongoDB validate error.\n
    ${Object.keys(e.errors)
      .map((field) => `Error in ${field}: ${e.errors[field].message}`)
      .join('\n')}`;
};
export const generateContractorInitializationJobName = (
  contractor: Contractor,
  initializationType: keyof typeof InitializationTypeEnum,
) => `${contractor.name}-${initializationType}-init`;
export const generateTongPLaceInitializationJobName = (
  tongPlace: TongPlace,
  initializationType: keyof typeof InitializationTypeEnum,
) => `${tongPlace.name}-${initializationType}-init`;

export const generateMYSQLPointDataString = ([
  latitude,
  longitude,
]: number[]): string => {
  if (!isNumber(latitude) && !isNumberString(`${latitude}`))
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} generateMYSQLPointDataString latitude must be a number or numberString`,
    });
  if (!isNumber(longitude) && !isNumberString(`${longitude}`))
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} generateMYSQLPointDataString longitude must be a number or numberString`,
    });
  return `Point(${latitude} ${longitude})`;
};
