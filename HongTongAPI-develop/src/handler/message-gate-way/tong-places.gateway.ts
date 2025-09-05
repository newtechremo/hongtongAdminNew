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
import { PermissionsService } from '../permissions/permissions.service';
import {
  BroadCastLocationUpdatedSingleEscapeTargetDto,
  sendEmergencySirenDto,
} from './dto/actions/tong-place-attendances-action.dto';
import { EmergencySirensService } from '../emergency-sirens/emergency-sirens.service';
import { TongPlaceGateWayService } from './tong-place-gate-way.service';
import { TongPlaceEmergencySirenGateWayService } from './tong-place-emergency-siren.gateway.service';
import { RootGateway } from './root.gateway';
import { executeWSTask } from '../../utils/executeWSTask';
import { FindTongPlacePermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import {
  ActionsClientBaseDto,
  ActionsServerBaseDto,
} from './dto/actions/actions-base.dto';
import { validate } from 'class-validator';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { FindOneEmergencySirenDto } from '../emergency-sirens/dto/find-emergency-siren.dto';
import { platformRoomIdGenerator } from './utils/platform-room-id-generator';
import { AccidentState } from '../emergency-sirens/enum/emergency-siren.enum';
import { EmergencySirenDocument } from '../emergency-sirens/schemas/emergency-siren.schema';
import { AsyncApiPub, AsyncApiSub } from 'nestjs-asyncapi';
import { SendMessagesEvents } from './events/send/tong-places.events';
import { EmergencySirenSocketDefaultResponse } from '../emergency-sirens/responses/emergency-sirens.success.response';
import { SendLocationsEvents } from './events/send/locations.events';
import { EscapeTargetDocument } from '../emergency-sirens/schemas/escape-target.schema';
import {
  generateAckPayloadForDocs,
  generateFormatSocketPayloadDocs,
  generateReceivePayloadForDocs,
  generateSendPayloadForDocs,
} from './utils/async-api/docs-utils';
import {
  BroadCastSingleEscapeTargetUsersAckResponse,
  BroadCastSingleEscapeTargetUsersSuccessResponse,
  GetEscapeTargetUsersSocketSuccessResponse,
  GetOneEscapeTargetUserDetailSocketSuccessResponse,
} from '../emergency-sirens/responses/escape-target.success.response';
import { ReceiveLocationsEvents } from './events/receive/locations.events';
import {
  LocationActionsDto,
  LocationActionsPayloadDto,
} from './dto/actions/location-actions-payload.dto';
import {
  EscapeTargetUsersDto,
  EscapeTargetUsersPayloadDto,
} from './dto/actions/escape-target-users-payload.dto';
import { UserLocationGateWayService } from './user-location-gate-way.service';
import { EmergencySirenTargetUsersService } from '../emergency-sirens/emergency-siren-target-users.service';
import { generateUUID } from '../../utils/UUIDUtils';
import { channelPathGenerator } from './utils/async-api/channel-path-generator';

@WebSocketGateway({
  namespace: MessagesNameSpaces['/tong-places'],
  path: WEB_SOCKET_PATH_ENUM['/messages'],
  cors: {
    origin: '*',
  },
  transports: ['websocket'],
  skipMiddlewares: false,
})
@UseFilters(WsExceptionFilter)
export class TongPlacesGateway implements GateWayLifeCycleActions {
  @WebSocketServer() server: Server;
  private readonly SOCKET_PATH = WEB_SOCKET_PATH_ENUM['/messages'];
  private readonly NAME_SPACE = MessagesNameSpaces['/tong-places'];

  constructor(
    private readonly rootGateWay: RootGateway,
    private readonly messageGateWayLifeCycleService: MessageGateWayLifeCycleService,
    private readonly permissionsService: PermissionsService,
    private readonly logger: RemoLogger,
    private readonly userLocationGateWayService: UserLocationGateWayService,
    private readonly emergencySirenTargetUsersService: EmergencySirenTargetUsersService,
    private readonly tongPlaceGateWayService: TongPlaceGateWayService,
    private readonly tongPlaceEmergencySirenGatewayService: TongPlaceEmergencySirenGateWayService,
    private readonly emergencySirensService: EmergencySirensService,
  ) {}
  async handleConnection(client: RemoSocket) {
    this.logger.log(
      `TongPlacesGateway handleConnection ${client.id} user: ${client.decodedToken.user.uuid}`,
    );
    return await executeWSTask(async () => {
      return await this.connectAction(
        new GateWayLifeCycleSocketActionsDto({
          text: 'TongPlaceGateWay connected',
          server: new ActionsServerBaseDto({ server: this.server }),
          client: new ActionsClientBaseDto({ client }),
        }),
      );
    });
  }

  async handleDisconnect(client: RemoSocket) {
    this.logger.log(`TongPlacesGateway Client disconnected: ${client.id}`);
    /**
     * UI 에서 사용자 연결 끊긴거 알릴 UI 표현이 필요한지 확인해보고 처리한다.
     */
    return await executeWSTask(async () => {
      return await this.disConnectAction(
        new GateWayLifeCycleSocketActionsDto({
          text: 'TongPlaceGateWay disconnected',
          server: new ActionsServerBaseDto({ server: this.server }),
          client: new ActionsClientBaseDto({ client }),
        }),
      );
    });
  }
  @AsyncApiPub({
    channel: channelPathGenerator(
      SendLocationsEvents['Locations:BroadCastSingle'],
      TongPlacesGateway.name,
    ),
    description: `[클라이언트 호출 가능]위급 사이렌 대피 대상자 위치 정보 추가 이벤트. Payload 에 데이터에 의해 대상자 위치정보 업데이트 이후 
     ${SendLocationsEvents['Locations:BroadCastSingle']} 이벤트를 Publish 한다.`,
    message: generateFormatSocketPayloadDocs(
      generateReceivePayloadForDocs(
        [TongPlacesGateway.name],
        LocationActionsPayloadDto,
      ),
      generateSendPayloadForDocs(
        [TongPlacesGateway.name],
        BroadCastSingleEscapeTargetUsersSuccessResponse,
      ),
      generateAckPayloadForDocs(
        [TongPlacesGateway.name],
        GetOneEscapeTargetUserDetailSocketSuccessResponse,
      ),
    ),
  })
  @AsyncApiSub({
    channel: channelPathGenerator(
      ReceiveLocationsEvents['Locations:Add'],
      TongPlacesGateway.name,
    ),
    description: `[클라이언트 호출 가능]위급 사이렌 대피 대상자 위치 정보 추가 이벤트. Payload 에 데이터에 의해 대상자 위치정보 업데이트 이후 
     ${SendLocationsEvents['Locations:BroadCastSingle']} 이벤트를 Publish 한다.
     업데이트 할 대상이 없는 경우는 ack 로 escapeTarget 이 null 인 응답을 반환 한다.`,
    message: generateFormatSocketPayloadDocs(
      generateReceivePayloadForDocs(
        [TongPlacesGateway.name],
        LocationActionsPayloadDto,
      ),
      generateSendPayloadForDocs(
        [TongPlacesGateway.name],
        BroadCastSingleEscapeTargetUsersSuccessResponse,
      ),
      generateAckPayloadForDocs(
        [TongPlacesGateway.name],
        GetOneEscapeTargetUserDetailSocketSuccessResponse,
      ),
    ),
  })
  @SubscribeMessage(ReceiveLocationsEvents['Locations:Add'])
  async addGeolocationPointsToTargetUser(
    @ConnectedSocket() client: RemoSocket,
    @MessageBody(new ValidationPipe({ transform: true, whitelist: true }))
    payload: LocationActionsPayloadDto,
  ): Promise<BroadCastSingleEscapeTargetUsersAckResponse | undefined> {
    return await executeWSTask(async () => {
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
      TongPlacesGateway.name,
    ),
    description: `[클라이언트 호출 가능]위급 사이렌 대피 대상자 리스트 조회 이벤트.
     ${SendLocationsEvents['EscapeTargetUsers:GetList']} publish 한다.`,
    message: generateFormatSocketPayloadDocs(
      generateReceivePayloadForDocs(
        [TongPlacesGateway.name],
        EscapeTargetUsersPayloadDto,
      ),
      generateSendPayloadForDocs(
        [TongPlacesGateway.name],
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
  @AsyncApiPub({
    channel: channelPathGenerator(
      SendMessagesEvents['EmergencySiren:Activate'],
      TongPlacesGateway.name,
    ),
    description: '[서버 자체 호출]위급사이렌 활성화 이벤트',
    message: generateFormatSocketPayloadDocs(
      generateSendPayloadForDocs(
        [TongPlacesGateway.name],
        EmergencySirenSocketDefaultResponse,
      ),
      generateAckPayloadForDocs(
        [TongPlacesGateway.name],
        EmergencySirenSocketDefaultResponse,
      ),
    ),
  })
  async sendEmergencySirenIssued(
    tongPlaceUUID: string,
    Payload: MessageBaseDto,
  ): Promise<EmergencySirenSocketDefaultResponse | undefined> {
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
  @AsyncApiPub({
    channel: channelPathGenerator(
      SendMessagesEvents['EmergencySiren:DeActivate'],
      TongPlacesGateway.name,
    ),
    description: '[서버 자체 호출]위급사이렌 비활성화 이벤트',
    message: generateFormatSocketPayloadDocs(
      generateSendPayloadForDocs(
        [TongPlacesGateway.name],
        EmergencySirenSocketDefaultResponse,
      ),
      generateAckPayloadForDocs(
        [TongPlacesGateway.name],
        EmergencySirenSocketDefaultResponse,
      ),
    ),
  })
  async sendEmergencySirenDeActivated(
    emergencySirenDocument: EmergencySirenDocument,
    Payload: MessageBaseDto,
  ): Promise<EmergencySirenSocketDefaultResponse | undefined> {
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
      TongPlacesGateway.name,
    ),
    description:
      '[서버 자체 호출]위급사이렌 대피 대상자중 위치정보 업데이트 된 대상장 한명에 대한 정보 전파 이벤트',
    message: generateFormatSocketPayloadDocs(
      generateSendPayloadForDocs(
        [TongPlacesGateway.name],
        BroadCastSingleEscapeTargetUsersSuccessResponse,
      ),
      generateAckPayloadForDocs(
        [TongPlacesGateway.name],
        BroadCastSingleEscapeTargetUsersAckResponse,
      ),
    ),
  })
  async broadCastLocationUpdatedSingleEscapeTargetInfo(
    escapeTargetUser: EscapeTargetDocument,
    transactionUUID?: string,
  ): Promise<BroadCastSingleEscapeTargetUsersAckResponse | undefined> {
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
  afterInit(server: Server): any {
    this.logger.log(`TongPlacesGateway afterInit`);
    const params = new GateWayAfterInitActionsDto({
      server,
      middleWareScope: new GateWayAfterInitActionMiddleWareGuardScopeDto({
        nameSpace: MessagesNameSpaces['/tong-places'],
        scope: 'login',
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
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${TongPlacesGateway.name} invalid connect params in connectAction`,
      });
    const { client } = params;
    const clientSocket = client.client;
    const userUUID = clientSocket.decodedToken.user.uuid;
    this.logger.log(`Client connected: ${clientSocket.id} user ${userUUID}`);
    const findPermissionProfileDto = new FindTongPlacePermissionProfileDto({
      userUUID: userUUID,
    });
    const permissionProfiles =
      await this.permissionsService.findMyALLTongPlacePermissionProfile(
        findPermissionProfileDto,
      );
    const roomUUIDList = permissionProfiles
      .map((permissionProfile: TongPlacePermissionProfile) =>
        platformRoomIdGenerator(permissionProfile.tongPlaceUUID),
      )
      .flat();
    if (roomUUIDList.length === 0) {
      this.logger.log(`User ${userUUID} has no tongPlace Permission Profile`);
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
      `${TongPlacesGateway.name} disConnectAction id: ${clientSocket.id} user: ${clientSocket.decodedToken.user.uuid}`,
    );
    await Promise.all(
      Array.from(clientSocket.rooms.keys()).map((room: Room) =>
        clientSocket.leave(room),
      ),
    );
    return true;
  }
}
