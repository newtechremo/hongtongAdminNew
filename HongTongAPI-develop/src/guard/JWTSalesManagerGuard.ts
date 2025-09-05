import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { verifyJWT } from '../utils/JWTUtil';
import { removeBearerStringFromAuthorization } from '../utils/StringUtil';
import * as process from 'process';
import { JWTAlgorithm } from '../utils/EnvValidator';
import { RemoLogger } from '../logger/RemoLogger';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';

import { ErrorResponseTypeEnum } from '../enums/ErrorResponseTypeEnum';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  UN_AUTHORIZED_REQUEST_DESCRIPTION,
} from '../constants/ErrorDescriptionConstants';
import { TAuthGuardDataTypes } from '../types/AuthGuardDataTypes';
import { Repository } from 'typeorm';
import { USERS_REPOSITORY } from '../constants/ProvideConstants';
import { User } from '../handler/users/entities/user.entity';
import { AccessTokenSubjectEnum } from '../enums/accessTokenSubjectEnum';
import { UserDefaultSelect } from '../handler/users/constants/user.default-select';
import { USER_TYPE } from '../handler/users/enum/user-type.enum';

@Injectable()
export class JWTSalesManagerGuard implements CanActivate {
  constructor(
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    private readonly logger: RemoLogger,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const authorization: string = context.switchToHttp().getRequest().headers[
      'authorization'
    ];
    let verified: any;
    // JWT 토큰 유효성 검사(해당 토큰이 유효한지)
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
    } catch (e) {
      this.logger.error(e);
      if (e.name === JsonWebTokenError.name) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid authorization`,
          type: ErrorResponseTypeEnum.COMMON_MEMBER,
        });
      }
      if (e.name === TokenExpiredError.name) {
        throw new UnauthorizedException({
          message: UN_AUTHORIZED_REQUEST_DESCRIPTION,
          type: ErrorResponseTypeEnum.COMMON_MEMBER,
        });
      } else {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid authorization`,
          type: ErrorResponseTypeEnum.COMMON_MEMBER,
        });
      }
    }
    // JWT 검증 후 추가적인 처리
    // JWT 토큰의 검증이 성공한 사용자를 db에서 찾는다
    let user = null;
    try {
      user = await this.findOneForTokenVerify({
        uuid: verified.user.uuid,
      });
    } catch (e) {
      this.logger.error(e);
      // 서버 에러가 났을 경우
      throw new InternalServerErrorException({
        message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE}`,
        type: ErrorResponseTypeEnum.COMMON_MEMBER,
      });
    }
    // 해당 사용자가 삭제되어 db에 없는 경우
    if (!user) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid authorization`,
        type: ErrorResponseTypeEnum.COMMON_MEMBER,
      });
    }
    this.logger.log(
      'USER_ACTIVE',
      JWTSalesManagerGuard.name,
      null,
      request.url,
      user,
    );
    if (!request.decodedToken) request.decodedToken = {} as TAuthGuardDataTypes;
    request.decodedToken.user = verified;
    if (!request.decodedToken.isPassAuthGuard)
      request.decodedToken.isPassAuthGuard = {};
    request.decodedToken.isPassAuthGuard.AuthGuard = true;
    return true;
  }

  async findOneForTokenVerify(params: any) {
    return await this.usersRepository.findOne({
      select: UserDefaultSelect,
      where: {
        uuid: params.uuid,
        isAdmin: false,
        adminRole: USER_TYPE.SALES_MANAGER,
      },
    });
  }
}
