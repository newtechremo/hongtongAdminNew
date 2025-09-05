import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { RemoLogger } from '../logger/RemoLogger';
import { Request } from 'express';
import { verifyJWT } from '../utils/JWTUtil';
import { removeBearerStringFromAuthorization } from '../utils/StringUtil';
import { JWTAlgorithm } from '../utils/EnvValidator';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { ErrorResponseTypeEnum } from '../enums/ErrorResponseTypeEnum';
import { AccessTokenSubjectEnum } from '../enums/accessTokenSubjectEnum';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  UN_AUTHORIZED_REQUEST_DESCRIPTION,
} from '../constants/ErrorDescriptionConstants';
import { TTemporaryAuthGuardType } from '../types/AuthGuardDataTypes';

@Injectable()
export class JWTTemporaryAuthGuard implements CanActivate {
  constructor(private readonly logger: RemoLogger) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const authorization: string = context.switchToHttp().getRequest().headers[
      'authorization'
    ];
    let verified: any;
    try {
      verified = verifyJWT(
        removeBearerStringFromAuthorization(authorization),
        process.env.JWT_SECRET,
        {
          subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
          issuer: process.env.HOST,
          algorithms: [process.env.JWT_ALG as JWTAlgorithm],
        },
      );
      this.logger.debug(verified);
    } catch (e) {
      this.logger.error(e);
      if (e.name === JsonWebTokenError.name) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid authorization`,
          type: ErrorResponseTypeEnum.TEMPORARY,
        });
      }
      if (e.name === TokenExpiredError.name) {
        throw new UnauthorizedException({
          message: UN_AUTHORIZED_REQUEST_DESCRIPTION,
          type: ErrorResponseTypeEnum.TEMPORARY,
        });
      } else {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid authorization`,
          type: ErrorResponseTypeEnum.TEMPORARY,
        });
      }
    }
    if (!request.decodedToken)
      request.decodedToken = {} as TTemporaryAuthGuardType;
    request.decodedToken.temporary = verified;
    if (!request.decodedToken.isPassAuthGuard)
      request.decodedToken.isPassAuthGuard = {};
    request.decodedToken.isPassAuthGuard.AuthGuard = true;
    return true;
  }
}
