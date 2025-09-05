import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  UN_AUTHORIZED_REQUEST_DESCRIPTION,
} from '../constants/ErrorDescriptionConstants';
import { AccessTokenSubjectEnum } from '../enums/accessTokenSubjectEnum';
import { RemoLogger } from '../logger/RemoLogger';
import { JWTAlgorithm } from '../utils/EnvValidator';
import { verifyJWT } from '../utils/JWTUtil';
import { removeBearerStringFromAuthorization } from '../utils/StringUtil';

export const verifyJWTAuthGuard = async (
  authorization: string,
  subject: AccessTokenSubjectEnum,
  logger: RemoLogger,
) => {
  try {
    return verifyJWT(
      removeBearerStringFromAuthorization(authorization),
      process.env.JWT_SECRET,
      {
        subject,
        issuer: process.env.HOST,
        algorithms: [process.env.JWT_ALG as JWTAlgorithm],
      },
    );
  } catch (e) {
    logger.error(e);
    if (e.name === JsonWebTokenError.name) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid authorization`,
      });
    }
    if (e.name === TokenExpiredError.name) {
      throw new UnauthorizedException({
        message: UN_AUTHORIZED_REQUEST_DESCRIPTION,
      });
    } else {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid authorization`,
      });
    }
  }
};
