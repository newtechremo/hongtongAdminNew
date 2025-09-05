import {
  decode,
  JsonWebTokenError,
  JwtPayload,
  sign,
  TokenExpiredError,
  verify,
} from 'jsonwebtoken';
import { JWTAlgorithm } from './EnvValidator';
import {
  addSeconds,
  differenceInDays,
  differenceInMilliseconds,
} from 'date-fns';
import { ErrorResponseStatusEnum } from '../enums/ErrorResponseStatusEnum';
import { ErrorResponseTypeEnum } from '../enums/ErrorResponseTypeEnum';
import { BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import {
  AccessTokenExpiresInEnum,
  TemporaryTokenExpiresInEnum,
} from '../enums/accessTokenExpiresInEnum';
import { AccessTokenSubjectEnum } from '../enums/accessTokenSubjectEnum';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../constants/ErrorDescriptionConstants';

const unixDateStart = new Date('1970-01-01T00:00:00');
export const signJWT = sign;
export const decodeJWT = decode;
export const verifyJWT = verify;
export const verifyJWTIgnoreExpired = (accessToken: string, secret: string) => {
  let decoded = null;
  try {
    decoded = verifyJWT(accessToken, secret);
    return decoded;
  } catch (e) {
    if (e.name && e.name !== 'TokenExpiredError') {
      throw new BadRequestException(e);
    }
  }
  return decoded ? decoded : decodeJWT(accessToken);
};
export const verifyRefreshToken = async (
  refreshToken: string,
): Promise<JwtPayload | string> => {
  return verifyJWT(refreshToken, process.env.JWT_SECRET);
};
export const refreshJWT = async (
  accessToken: string,
  refreshToken: JwtPayload,
): Promise<{ newAccessToken }> => {
  /**
   * accessToken Refresh 할때 refreshToken 만료기간 내에서 accessToken 유효기간으로 발급한다.
   * diffDays 가 1일이상 남은 경우 1일씩 연장하고 아닌경우는 differenceInMilliseconds 로 ms 단위로 연장한다.
   */
  let decoded = null;
  try {
    decoded = verifyJWT(accessToken, process.env.JWT_SECRET);
  } catch (e) {
    if (e.name && e.name !== 'TokenExpiredError') {
      throw e;
    }
  }
  const payload = decoded ? decoded : decodeJWT(accessToken);
  const diffDays = differenceInDays(
    addSeconds(unixDateStart, refreshToken.exp),
    addSeconds(unixDateStart, payload.exp),
  );
  const diffMilliseconds = differenceInMilliseconds(
    addSeconds(unixDateStart, refreshToken.exp),
    addSeconds(unixDateStart, payload.exp),
  );
  if (diffMilliseconds <= 0)
    throw new BadRequestException({
      message: `refreshToken is expired.`,
      status: ErrorResponseStatusEnum.NEED_SIGN_OUT,
      type: ErrorResponseTypeEnum.REFRESH,
    });
  const jwtSignOptions = Object.assign(
    {},
    {
      issuer: process.env.HOST,
      algorithm: process.env.JWT_ALG as JWTAlgorithm,
      expiresIn:
        diffDays !== 0
          ? AccessTokenExpiresInEnum.ACCESS_TOKEN
          : diffMilliseconds.toString(10),
    },
  );
  if (typeof payload !== 'string') {
    delete payload.iat;
    delete payload.exp;
    delete payload.nbf;
    delete payload.iss;
  }
  const newAccessToken = signJWT(
    payload,
    process.env.JWT_SECRET,
    jwtSignOptions,
  );
  return { newAccessToken };
};
export const refreshJWTForNormal = async (
  accessToken: string,
  refreshToken: JwtPayload,
): Promise<{ newAccessToken }> => {
  /**
   * accessToken Refresh 할때 refreshToken 만료기간 내에서 accessToken 유효기간으로 발급한다.
   * diffDays 가 1일이상 남은 경우 1일씩 연장하고 아닌경우는 differenceInMilliseconds 로 ms 단위로 연장한다.
   */
  let decoded = null;
  try {
    decoded = await verifyJWT(accessToken, process.env.JWT_SECRET);
  } catch (e) {
    if (e.name && e.name !== 'TokenExpiredError') {
      throw e;
    }
  }
  const payload = decoded ? decoded : decodeJWT(accessToken);
  const diffDays = differenceInDays(
    new Date(refreshToken.exp),
    new Date(payload.exp),
  );
  const jwtSignOptions = Object.assign(
    {},
    {
      issuer: process.env.HOST,
      algorithm: process.env.JWT_ALG as JWTAlgorithm,
      expiresIn:
        diffDays !== 0
          ? '1d'
          : differenceInMilliseconds(
              new Date(refreshToken.exp),
              new Date(payload.exp),
            ).toString(10),
    },
  );
  if (typeof payload !== 'string') {
    delete payload.iat;
    delete payload.exp;
    delete payload.nbf;
    delete payload.iss;
  }
  const newAccessToken = signJWT(
    payload,
    process.env.JWT_SECRET,
    jwtSignOptions,
  );
  return { newAccessToken };
};

// payload
// options
export type TTokenOptions = {
  subject:
    | AccessTokenSubjectEnum.ACCESS_TOKEN
    | AccessTokenSubjectEnum.REFRESH_TOKEN;
  expiresIn:
    | AccessTokenExpiresInEnum.ACCESS_TOKEN
    | AccessTokenExpiresInEnum.REFRESH_TOKEN;
};
export type TTemporaryTokenOptions = {
  subject: AccessTokenSubjectEnum.ACCESS_TOKEN;
  expiresIn: TemporaryTokenExpiresInEnum.ACCESS_TOKEN;
};
export const createJsonWebToken = (
  payload: any,
  options: TTokenOptions,
): string => {
  try {
    return signJWT(payload, process.env.JWT_SECRET, {
      algorithm: process.env.JWT_ALG as JWTAlgorithm,
      issuer: process.env.HOST,
      subject: options.subject,
      expiresIn: options.expiresIn,
    });
  } catch (e) {
    throw new TokenGenerationException();
  }
};

export const createTemporaryJsonWebToken = (
  payload: any,
  options: TTemporaryTokenOptions,
): string => {
  try {
    return signJWT(payload, process.env.JWT_SECRET, {
      algorithm: process.env.JWT_ALG as JWTAlgorithm,
      issuer: process.env.HOST,
      subject: options.subject,
      expiresIn: options.expiresIn,
    });
  } catch (e) {
    throw new TokenGenerationException();
  }
};
export const reformatAndThrowJWTError = (e: Error) => {
  if (e.name === JsonWebTokenError.name) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid authorization`,
    });
  }
  if (e.name === TokenExpiredError.name) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${e.name}`,
    });
  }
  throw new BadRequestException({
    message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid authorization`,
  });
};
export class TokenGenerationException extends HttpException {
  constructor() {
    super('Failed to generate token.', HttpStatus.INTERNAL_SERVER_ERROR);
  }
}
