import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { RemoLogger } from '../../logger/RemoLogger';
import { RemoSocket, Room } from '../../types/express';
import { MessageGateWayLifeCycleService } from './message-gate-way-life-cycle.service';
import { UseFilters, ValidationPipe } from '@nestjs/common';
import { WsExceptionFilter } from '../../exceptionFilters/WsExceptionFilter';
import { MessageBaseDto } from './dto/message.dto';
import { WEB_SOCKET_PATH_ENUM } from './paths/WebSocketPath';
import { MessagesNameSpaces } from './namespaces/MessagesNameSpaces';
import { GateWayLifeCycleActions } from './interface/gate-way-action.interface';
import {
  GateWayAfterInitActionMiddleWareGuardScopeDto,
  GateWayAfterInitActionsDto,
  GateWayLifeCycleSocketActionsDto,
} from './dto/actions/gate-way-life-cycle-actions.dto';
import { AttendancesService } from '../attendances/attendances.service';
import { PermissionsService } from '../permissions/permissions.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { UserLocationGateWayService } from './user-location-gate-way.service';
import { ReceiveLocationsEvents } from './events/receive/locations.events';
import {
  LocationActionsDto,
  LocationActionsPayloadDto,
} from './dto/actions/location-actions-payload.dto';
import {
  ActionsClientBaseDto,
  ActionsServerBaseDto,
} from './dto/actions/actions-base.dto';
import { EmergencySirenTargetUsersService } from '../emergency-sirens/emergency-siren-target-users.service';

import { EmergencySirensService } from '../emergency-sirens/emergency-sirens.service';
import {
  BroadCastIsEscapeUpdatedSingleEscapeTargetDto,
  BroadCastLocationUpdatedSingleEscapeTargetDto,
  sendEmergencySirenDto,
} from './dto/actions/tong-place-attendances-action.dto';
import { TongPlaceEmergencySirenGateWayService } from './tong-place-emergency-siren.gateway.service';
import { TongPlaceGateWayService } from './tong-place-gate-way.service';
import {
  EscapeTargetUsersDto,
  EscapeTargetUsersPayloadDto,
} from './dto/actions/escape-target-users-payload.dto';
import { SendLocationsEvents } from './events/send/locations.events';
import { FindOneEmergencySirenDto } from '../emergency-sirens/dto/find-emergency-siren.dto';
import { RootGateway } from './root.gateway';
import { validate } from 'class-validator';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { platformRoomIdGenerator } from './utils/platform-room-id-generator';
import { executeWSTask } from '../../utils/executeWSTask';
import { EmergencySirenDocument } from '../emergency-sirens/schemas/emergency-siren.schema';
import { AsyncApiPub, AsyncApiSub } from 'nestjs-asyncapi';
import { SendMessagesEvents } from './events/send/tong-places.events';
import { EmergencySirenSocketDefaultResponse } from '../emergency-sirens/responses/emergency-sirens.success.response';
import { AccidentState } from '../emergency-sirens/enum/emergency-siren.enum';
import { EscapeTargetDocument } from '../emergency-sirens/schemas/escape-target.schema';
import {
  generateAckPayloadForDocs,
  generateFormatSocketPayloadDocs,
  generateReceivePayloadForDocs,
  generateSendPayloadForDocs,
} from './utils/async-api/docs-utils';
import {
  BroadCastIsEscapeSingleEscapeTargetUsersSuccessResponse,
  BroadCastSingleEscapeTargetUsersSuccessResponse,
  GetEscapeTargetUsersSocketSuccessResponse,
  GetOneEscapeTargetUserDetailSocketSuccessResponse,
} from '../emergency-sirens/responses/escape-target.success.response';
import { generateUUID } from '../../utils/UUIDUtils';
import { findEmergencySirenDocumentsReturnType } from '../emergency-sirens/interface/emergency-siren-service-method-return-type';
import { EmergencySirenSettingsEntity } from '../emergency-sirens/entities/emergency-siren-setting.entity';
import { channelPathGenerator } from './utils/async-api/channel-path-generator';

/**
 * 현장 출근자 접속할 namespace gateway
 */
@WebSocketGateway({
  namespace: MessagesNameSpaces['/tong-places/approved-attendances'],
  path: WEB_SOCKET_PATH_ENUM['/messages'],
  cors: {
    origin: '*',
  },
  transports: ['websocket'],
  skipMiddlewares: true,
})
@UseFilters(WsExceptionFilter)
export class TongPlacesApproveAttendancesGateway
  implements GateWayLifeCycleActions
{
  @WebSocketServer() server: Server;
  private readonly SOCKET_PATH = WEB_SOCKET_PATH_ENUM['/messages'];
  private readonly NAME_SPACE =
    MessagesNameSpaces['/tong-places/approved-attendances'];
  private readonly COMMON_NSP = new RegExp(
    '\\/tong-places(\\/approved-attendances)?',
    'g',
  );
  constructor(
    private readonly rootGateWay: RootGateway,
    private readonly messageGateWayLifeCycleService: MessageGateWayLifeCycleService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly attendancesService: AttendancesService,
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly permissionsService: PermissionsService,
    private readonly userLocationGateWayService: UserLocationGateWayService,
    private readonly emergencySirenTargetUsersService: EmergencySirenTargetUsersService,
    private readonly logger: RemoLogger,
    private readonly tongPlaceGateWayService: TongPlaceGateWayService,
    private readonly tongPlaceEmergencySirenGatewayService: TongPlaceEmergencySirenGateWayService,
    private readonly emergencySirensService: EmergencySirensService,
  ) {}
  @AsyncApiPub({
    channel: channelPathGenerator(
      SendLocationsEvents['Locations:BroadCastSingle'],
      TongPlacesApproveAttendancesGateway.name,
    ),
    description: `[클라이언트 호출 가능]위급 사이렌 대피 대상자 위치 정보 추가 이벤트. Payload 에 데이터에 의해 대상자 위치정보 업데이트 이후 
     ${SendLocationsEvents['Locations:BroadCastSingle']} 이벤트를 Publish 한다.`,
    message: generateFormatSocketPayloadDocs(
      generateReceivePayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        LocationActionsPayloadDto,
      ),
      generateSendPayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        BroadCastSingleEscapeTargetUsersSuccessResponse,
      ),
      generateAckPayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        GetOneEscapeTargetUserDetailSocketSuccessResponse,
      ),
    ),
  })
  @AsyncApiSub({
    channel: channelPathGenerator(
      ReceiveLocationsEvents['Locations:Add'],
      TongPlacesApproveAttendancesGateway.name,
    ),
    description: `[클라이언트 호출 가능]위급 사이렌 대피 대상자 위치 정보 추가 이벤트. Payload 에 데이터에 의해 대상자 위치정보 업데이트 이후 
     ${SendLocationsEvents['Locations:BroadCastSingle']} 이벤트를 Publish 한다.
     업데이트 할 대상이 없는 경우는 ack 로 escapeTarget 이 null 인 응답을 반환 한다.`,
    message: generateFormatSocketPayloadDocs(
      generateReceivePayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        LocationActionsPayloadDto,
      ),
      generateSendPayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        BroadCastSingleEscapeTargetUsersSuccessResponse,
      ),
      generateAckPayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        GetOneEscapeTargetUserDetailSocketSuccessResponse,
      ),
    ),
  })
  @SubscribeMessage(ReceiveLocationsEvents['Locations:Add'])
  async addGeolocationPointsToTargetUser(
    @ConnectedSocket() client: RemoSocket,
    @MessageBody(new ValidationPipe({ transform: true, whitelist: true }))
    payload: LocationActionsPayloadDto,
  ) {
    return await executeWSTask(async () => {
      const targetUserUUID = client.decodedToken.user.uuid;
      this.logger.log(
        `${targetUserUUID} call addGeolocationPointsToTargetUser`,
      );
      const updatedEscapeTargetDocument =
        await this.userLocationGateWayService.addGeolocationPointsToTargetUser(
          new LocationActionsDto({
            server: new ActionsServerBaseDto({ server: this.server }),
            client: new ActionsClientBaseDto({ client }),
            points: payload.points,
            emergencySirenId: payload.emergencySirenId,
            emergencySirenTargetUsersService:
              this.emergencySirenTargetUsersService,
          }),
        );

      if (!updatedEscapeTargetDocument) {
        return {
          escapeTarget: null,
          message: new MessageBaseDto({
            text: `escape target location not updated`,
          }),
        };
      }
      return await this.broadCastLocationUpdatedSingleEscapeTargetInfo(
        updatedEscapeTargetDocument,
      );
    });
  }
  @AsyncApiSub({
    channel: channelPathGenerator(
      ReceiveLocationsEvents['EscapeTargetUsers:GetList'],
      TongPlacesApproveAttendancesGateway.name,
    ),
    description: `[클라이언트 호출 가능]위급 사이렌 대피 대상자 리스트 조회 이벤트.
     ${SendLocationsEvents['EscapeTargetUsers:GetList']} publish 한다.`,
    message: generateFormatSocketPayloadDocs(
      generateReceivePayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        EscapeTargetUsersPayloadDto,
      ),
      generateSendPayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        GetEscapeTargetUsersSocketSuccessResponse,
      ),
      generateAckPayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        GetEscapeTargetUsersSocketSuccessResponse,
      ),
    ),
  })
  @SubscribeMessage(ReceiveLocationsEvents['EscapeTargetUsers:GetList'])
  async getEscapeTargetUsers(
    @ConnectedSocket() client: RemoSocket,
    @MessageBody(new ValidationPipe({ transform: true, whitelist: true }))
    payload: EscapeTargetUsersPayloadDto,
  ) {
    return await executeWSTask(async () => {
      const targetUsers =
        await this.userLocationGateWayService.getEscapeTargetUsersByEmergencySirenId(
          new EscapeTargetUsersDto({
            emergencySirenTargetUsersService:
              this.emergencySirenTargetUsersService,
            emergencySirenId: payload.emergencySirenId,
          }),
        );
      const messageBaseDto = new MessageBaseDto({
        text: `get escape targets`,
        transactionUUID: generateUUID(),
      });
      if (!targetUsers.length) {
        const ackPayload = {
          targetUsers: [],
          message: messageBaseDto,
        };
        client.emit(
          SendLocationsEvents['EscapeTargetUsers:GetList'],
          ackPayload,
        );
        return ackPayload;
      }
      const ackPayload = {
        targetUsers: targetUsers.map((targetUser) => targetUser.toJSON()),
        message: messageBaseDto,
      };
      client.emit(SendLocationsEvents['EscapeTargetUsers:GetList'], ackPayload);
      return ackPayload;
    });
  }
  async handleConnection(client: RemoSocket) {
    this.logger.log(
      `${TongPlacesApproveAttendancesGateway.name} handleConnection ${client.id} user: ${client.decodedToken.user.uuid}`,
    );
    return await executeWSTask(async () => {
      return await this.connectAction(
        new GateWayLifeCycleSocketActionsDto({
          text: `${TongPlacesApproveAttendancesGateway.name} connected`,
          server: new ActionsServerBaseDto({ server: this.server }),
          client: new ActionsClientBaseDto({ client }),
        }),
      );
    });
  }
  @AsyncApiPub({
    channel: channelPathGenerator(
      SendMessagesEvents['EmergencySiren:Activate'],
      TongPlacesApproveAttendancesGateway.name,
    ),
    description: '[서버 자체 호출]위급사이렌 활성화 이벤트',
    message: generateFormatSocketPayloadDocs(
      generateSendPayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        EmergencySirenSocketDefaultResponse,
      ),
      generateAckPayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        EmergencySirenSocketDefaultResponse,
      ),
    ),
  })
  async sendEmergencySirenIssued(
    tongPlaceUUID: string,
    Payload: MessageBaseDto,
  ): Promise<
    | {
        emergencySiren: EmergencySirenDocument;
        message: MessageBaseDto;
      }
    | undefined
  > {
    return await executeWSTask(async () => {
      const emergencySirenDocument =
        await this.emergencySirensService.findOneEmergencySirenDocumentByTongPlaceUUID(
          new FindOneEmergencySirenDto({
            tongPlaceUUID,
            accidentState: AccidentState.Activating,
          }),
        );
      if (!emergencySirenDocument) return;
      const server = this.server;
      const sendEmergencyDto = new sendEmergencySirenDto();
      sendEmergencyDto.server = { server };
      sendEmergencyDto.emergencySiren = emergencySirenDocument;
      sendEmergencyDto.message = Payload;
      return await this.tongPlaceEmergencySirenGatewayService.sendEmergencySirenIssued(
        sendEmergencyDto,
      );
    });
  }

  async handleDisconnect(client: RemoSocket) {
    this.logger.log(
      `TongPlacesApproveAttendancesGateway Client disconnected: ${client.id}`,
    );
    return await executeWSTask(async () => {
      return await this.disConnectAction(
        new GateWayLifeCycleSocketActionsDto({
          text: 'TongPlacesApproveAttendancesGateway disconnected',
          server: new ActionsServerBaseDto({ server: this.server }),
          client: new ActionsClientBaseDto({ client }),
        }),
      );
    });
  }

  @AsyncApiPub({
    channel: channelPathGenerator(
      SendMessagesEvents['EmergencySiren:DeActivate'],
      TongPlacesApproveAttendancesGateway.name,
    ),
    description: '[서버 자체 호출]위급사이렌 비활성화 이벤트',
    message: generateFormatSocketPayloadDocs(
      generateSendPayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        EmergencySirenSocketDefaultResponse,
      ),
      generateAckPayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        EmergencySirenSocketDefaultResponse,
      ),
    ),
  })
  async sendEmergencySirenDeActivated(
    emergencySirenDocument: EmergencySirenDocument,
    Payload: MessageBaseDto,
  ): Promise<
    | {
        emergencySiren: EmergencySirenDocument;
        message: MessageBaseDto;
      }
    | undefined
  > {
    const server = this.server;
    const sendEmergencyDto = new sendEmergencySirenDto();
    sendEmergencyDto.server = { server };
    sendEmergencyDto.emergencySiren = emergencySirenDocument;
    sendEmergencyDto.message = Payload;
    return await executeWSTask(async () => {
      return await this.tongPlaceEmergencySirenGatewayService.sendEmergencySirenDeactivate(
        sendEmergencyDto,
      );
    });
  }

  @AsyncApiPub({
    channel: channelPathGenerator(
      SendLocationsEvents['Locations:BroadCastSingle'],
      TongPlacesApproveAttendancesGateway.name,
    ),
    description:
      '[서버 자체 호출]위급사이렌 대피 대상자중 위치정보 업데이트 된 대상장 한명에 대한 정보 전파 이벤트',
    message: generateFormatSocketPayloadDocs(
      generateSendPayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        BroadCastSingleEscapeTargetUsersSuccessResponse,
      ),
      generateAckPayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        BroadCastSingleEscapeTargetUsersSuccessResponse,
      ),
    ),
  })
  async broadCastLocationUpdatedSingleEscapeTargetInfo(
    escapeTargetUser: EscapeTargetDocument,
    transactionUUID?: string,
  ): Promise<
    { escapeTarget: EscapeTargetDocument; message: MessageBaseDto } | undefined
  > {
    const server = this.server;
    const sendEmergencyDto =
      new BroadCastLocationUpdatedSingleEscapeTargetDto();
    sendEmergencyDto.server = { server };
    sendEmergencyDto.escapeTarget = escapeTargetUser;
    sendEmergencyDto.message = new MessageBaseDto({
      text: `escape target location updated`,
      transactionUUID,
    });
    return await executeWSTask(async () => {
      return await this.tongPlaceEmergencySirenGatewayService.broadCastLocationUpdatedSingleEscapeTargetInfo(
        sendEmergencyDto,
      );
    });
  }
  @AsyncApiPub({
    channel: channelPathGenerator(
      SendMessagesEvents['IsEscape:BroadCastSingle'],
      TongPlacesApproveAttendancesGateway.name,
    ),
    description:
      '[서버 자체 호출]위급사이렌 대피 대상자중 대피 상태 업데이트 된 대상장 한명에 대한 정보 전파 이벤트',
    message: generateFormatSocketPayloadDocs(
      generateSendPayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        BroadCastIsEscapeSingleEscapeTargetUsersSuccessResponse,
      ),
      generateAckPayloadForDocs(
        [TongPlacesApproveAttendancesGateway.name],
        BroadCastIsEscapeSingleEscapeTargetUsersSuccessResponse,
      ),
    ),
  })
  async broadCastIsEscapeUpdatedSingleEscapeTargetInfo(
    {
      escapeTargetUser,
      emergencySirenDocument,
      emergencySirenSetting,
    }: {
      escapeTargetUser: EscapeTargetDocument;
      emergencySirenDocument: findEmergencySirenDocumentsReturnType;
      emergencySirenSetting: EmergencySirenSettingsEntity;
    },
    transactionUUID?: string,
  ) {
    const server = this.server;
    const sendEmergencyDto =
      new BroadCastIsEscapeUpdatedSingleEscapeTargetDto();
    sendEmergencyDto.server = { server };
    sendEmergencyDto.escapeTarget = escapeTargetUser;
    sendEmergencyDto.emergencySirenDocument = emergencySirenDocument;
    sendEmergencyDto.emergencySirenSetting = emergencySirenSetting;
    sendEmergencyDto.message = new MessageBaseDto({
      text: `escape target escape state updated`,
      transactionUUID,
    });
    return await executeWSTask(async () => {
      return await this.tongPlaceEmergencySirenGatewayService.broadCastIsEscapeUpdatedSingleEscapeTargetInfo(
        sendEmergencyDto,
      );
    });
  }
  afterInit(server: Server): any {
    this.logger.log(`${TongPlacesApproveAttendancesGateway.name} afterInit`);
    const params = new GateWayAfterInitActionsDto({
      server,
      middleWareScope: new GateWayAfterInitActionMiddleWareGuardScopeDto({
        nameSpace: MessagesNameSpaces['/tong-places/approved-attendances'],
        scope: 'attendance',
      }),
    });
    this.messageGateWayLifeCycleService.initHandShakeMiddleWare(params);
  }
  async connectAction(
    params: GateWayLifeCycleSocketActionsDto,
  ): Promise<boolean> {
    const isErrors = await validate(params);
    if (isErrors.length)
      throw new WsException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${TongPlacesApproveAttendancesGateway.name} invalid connect params in connectAction`,
      });
    const { client } = params;
    const clientSocket = client.client;
    const userUUID = clientSocket.decodedToken.user.uuid;
    this.logger.log(`Client connected: ${clientSocket.id} user ${userUUID}`);

    const tongPlaceUUID =
      clientSocket.tongPlaceData.attendance.tongPlace.toString();
    clientSocket.join(tongPlaceUUID);
    const roomUUIDList = platformRoomIdGenerator(tongPlaceUUID);
    if (roomUUIDList.length === 0) {
      this.logger.log(`User ${userUUID} has no tongPlace attendance`);
      return false;
    }
    await clientSocket.join(roomUUIDList);
    return true;
  }

  async disConnectAction(
    params: GateWayLifeCycleSocketActionsDto,
  ): Promise<boolean> {
    const { client } = params;
    const clientSocket = client.client;
    this.logger.log(
      `${TongPlacesApproveAttendancesGateway.name} disConnectAction id: ${clientSocket.id} user: ${clientSocket.decodedToken.user.uuid}`,
    );
    await Promise.all(
      Array.from(clientSocket.rooms.keys()).map((room: Room) =>
        clientSocket.leave(room),
      ),
    );
    return true;
  }
}
