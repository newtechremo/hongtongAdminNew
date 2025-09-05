import { HttpException, Inject, Injectable } from '@nestjs/common';
import { USERS_REPOSITORY } from '../../constants/ProvideConstants';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { RemoLogger } from '../../logger/RemoLogger';
import { RemoSocket } from '../../types/express';
import { ConfigService } from '@nestjs/config';
import { TAuthGuardSocketDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import { removeBearerStringFromAuthorization } from '../../utils/StringUtil';
import { AccessTokenSubjectEnum } from '../../enums/accessTokenSubjectEnum';
import { JWTAlgorithm } from '../../utils/EnvValidator';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { WsException } from '@nestjs/websockets';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  UN_AUTHORIZED_REQUEST_DESCRIPTION,
} from '../../constants/ErrorDescriptionConstants';
import { ErrorResponseTypeEnum } from '../../enums/ErrorResponseTypeEnum';
import { SocketErrorCodeEnum } from '../../enums/SocketErrorCodeEnum';
import { UserWithoutPasswordSelect } from '../users/constants/user.default-select';
import { GateWayAfterInitActionsDto } from './dto/actions/gate-way-life-cycle-actions.dto';
import { NextFunction } from 'express';
import { PermissionsService } from '../permissions/permissions.service';
import { AttendancesService } from '../attendances/attendances.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { FindMyTongPlacePermissionProfileDto } from '../permissions/dto/find-my-permission.dto';
import { ConnectPlatform } from '../users/enum/connect-type.enum';
import { FindTongPlacePermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { uniqBy } from 'lodash';

@Injectable()
export class MessageGateWayLifeCycleService {
  constructor(
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    private readonly tongPlacesService: TongPlacesService,
    private readonly permissionsService: PermissionsService,
    private readonly attendancesService: AttendancesService,
    private readonly logger: RemoLogger,
    private readonly configService: ConfigService,
  ) {}
  initHandShakeMiddleWare(params: GateWayAfterInitActionsDto) {
    const { server, middleWareScope } = params;
    const { nameSpace, scope } = middleWareScope;
    if ((!nameSpace && scope === 'none') || scope === 'none') return;
    if (nameSpace) {
      if (server.of) {
        if (scope === 'login') {
          server.of(nameSpace).use(async (socket, next: NextFunction) => {
            await this.loginGuardMiddleWare(socket, next, this);
          });
        } else if (scope === 'permission') {
          server.of(nameSpace).use(async (socket, next: NextFunction) => {
            await this.permissionGuardMiddleWare(socket, next, this);
          });
        } else if (scope === 'attendance') {
          server.of(nameSpace).use(async (socket, next: NextFunction) => {
            await this.attendanceGuardMiddleWare(socket, next, this);
          });
        }
        return;
      }
      if (scope === 'login') {
        server.use(async (socket, next: NextFunction) => {
          await this.loginGuardMiddleWare(socket, next, this);
        });
      } else if (scope === 'permission') {
        server.use(async (socket, next: NextFunction) => {
          await this.permissionGuardMiddleWare(socket, next, this);
        });
      } else if (scope === 'attendance') {
        server.use(async (socket, next: NextFunction) => {
          await this.attendanceGuardMiddleWare(socket, next, this);
        });
      }
      return;
    }
    if (scope === 'login') {
      server.use(async (socket, next: NextFunction) => {
        await this.loginGuardMiddleWare(socket, next, this);
      });
    } else if (scope === 'permission') {
      server.use(async (socket, next: NextFunction) => {
        await this.permissionGuardMiddleWare(socket, next, this);
      });
    } else if (scope === 'attendance') {
      server.use(async (socket, next: NextFunction) => {
        await this.attendanceGuardMiddleWare(socket, next, this);
      });
    }
    return;
  }
  async loginGuardMiddleWare(
    socket: RemoSocket,
    next: NextFunction,
    service: MessageGateWayLifeCycleService,
  ) {
    const authorization = socket.handshake.auth?.token as string;
    const platform = socket.handshake.auth?.platform as ConnectPlatform;
    // JWT 토큰 유효성 검사(해당 토큰이 유효한지)
    try {
      await service.loginGuard(authorization, next, socket, platform);
      return next();
    } catch (e) {
      service.guardErrorHandler(e, next);
    }
  }
  async permissionGuardMiddleWare(
    socket: RemoSocket,
    next: NextFunction,
    service: MessageGateWayLifeCycleService,
  ) {
    const authorization = socket.handshake.auth?.token as string;
    const tongPlaceUUID = socket.handshake.query?.tongPlaceUUID as string;
    const platform = socket.handshake.auth?.platform as ConnectPlatform;
    if (!tongPlaceUUID)
      return next(
        new WsException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} must be set tongPlaceUUID`,
          code: SocketErrorCodeEnum['Bad request'],
        }),
      );
    // JWT 토큰 유효성 검사(해당 토큰이 유효한지)
    try {
      await service.loginGuard(authorization, next, socket, platform);
      const tongPlace =
        await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
          tongPlaceUUID,
          {},
        );
      if (!tongPlace)
        return next(
          new WsException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid tongPlaceUUID. not exist tongPlace`,
            code: SocketErrorCodeEnum['Bad request'],
          }),
        );
      const findMyTongPlacePermissionProfileDto =
        new FindMyTongPlacePermissionProfileDto();
      findMyTongPlacePermissionProfileDto.tongPlaceUUID = tongPlace.uuid;
      findMyTongPlacePermissionProfileDto.myUUID =
        socket.decodedToken.user.uuid;
      const tongPlacePermission =
        await service.permissionsService.findMyTongPlacePermissionWithTongPlaceUUID(
          findMyTongPlacePermissionProfileDto,
        );
      if (!tongPlacePermission) {
        return next(
          new WsException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid tongPlaceUUID. not exist tongPlace`,
            code: SocketErrorCodeEnum['Forbidden'],
          }),
        );
      }
      socket.tongPlaceData = {
        tongPlace,
        permission: tongPlacePermission,
      };
      return next();
    } catch (e) {
      service.guardErrorHandler(e, next);
    }
  }
  async attendanceGuardMiddleWare(
    socket: RemoSocket,
    next: NextFunction,
    service: MessageGateWayLifeCycleService,
  ) {
    const authorization = socket.handshake.auth?.token as string;
    const platform = socket.handshake.auth?.platform as ConnectPlatform;
    // JWT 토큰 유효성 검사(해당 토큰이 유효한지)
    try {
      await service.loginGuard(authorization, next, socket, platform);
      const permissionProfiles =
        await service.permissionsService.findMyALLTongPlacePermissionProfileWithTongPlaceRelation(
          new FindTongPlacePermissionProfileDto({
            userUUID: socket.decodedToken.user.uuid,
          }),
        );
      const tongPlaces = uniqBy(
        permissionProfiles.map(
          (permissionProfile) => permissionProfile.tongPlace as TongPlace,
        ),
        'uuid',
      );
      const attendances =
        await service.attendancesService.findMyTodayApprovedTongPlaceAttendanceByTongPlaces(
          socket.decodedToken.user.uuid,
          tongPlaces,
        );
      if (!attendances.length)
        return next(
          new WsException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist approved attendance`,
            code: SocketErrorCodeEnum['Bad request'],
          }),
        );
      const tongPlace = tongPlaces.find(
        (tongPlace) => tongPlace.uuid === attendances[0].tongPlace.toString(),
      );
      socket.tongPlaceData = {
        tongPlace,
        attendance: attendances[0],
      };
      return next();
    } catch (e) {
      service.guardErrorHandler(e, next);
    }
  }

  guardErrorHandler(e: any, next: NextFunction) {
    this.logger.error(e);
    if (e instanceof WsException) return next(e);
    if (e instanceof HttpException) return next(e);
    if (e.name === JsonWebTokenError.name) {
      return next(
        new WsException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid authorization`,
          code: SocketErrorCodeEnum['Bad request'],
        }),
      );
    }
    if (e.name === TokenExpiredError.name) {
      return next(
        new WsException({
          message: UN_AUTHORIZED_REQUEST_DESCRIPTION,
          code: SocketErrorCodeEnum['Bad request'],
        }),
      );
    }
    if (e instanceof JsonWebTokenError)
      return next(
        new WsException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid authorization`,
          code: SocketErrorCodeEnum['Bad request'],
        }),
      );
    return next(
      new WsException({
        message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE}`,
        code: SocketErrorCodeEnum['Bad request'],
      }),
    );
  }

  private async loginGuard(
    authorization: string,
    next: NextFunction,
    socket: RemoSocket,
    platform?: ConnectPlatform,
  ) {
    const JWT_SECRET = this.configService.get('JWT_SECRET');
    const HOST = this.configService.get('HOST');
    const JWT_ALG = this.configService.get('JWT_ALG');
    const verified: any = verifyJWT(
      removeBearerStringFromAuthorization(authorization),
      JWT_SECRET,
      {
        subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
        issuer: HOST,
        algorithms: [JWT_ALG as JWTAlgorithm],
      },
    );
    const user = await this.usersRepository.findOne({
      select: UserWithoutPasswordSelect,
      where: {
        uuid: verified.user.uuid,
      },
    });
    // 해당 사용자가 삭제되어 db에 없는 경우
    if (!user) {
      return next(
        new WsException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid authorization`,
          type: ErrorResponseTypeEnum.COMMON_MEMBER,
          code: SocketErrorCodeEnum['Bad request'],
        }),
      );
    }
    if (!socket.decodedToken)
      socket.decodedToken = {} as TAuthGuardSocketDataTypes;
    if (!socket.decodedToken.isPassAuthGuard)
      socket.decodedToken.isPassAuthGuard = {} as {
        AuthGuard?: boolean;
      };
    if (!socket.platform) socket.platform = platform;
    socket.decodedToken.user = {
      uuid: verified.user.uuid,
    };
    socket.decodedToken.isPassAuthGuard.AuthGuard = true;
  }
}
