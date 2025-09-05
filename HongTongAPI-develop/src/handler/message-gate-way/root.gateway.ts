import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { RemoLogger } from '../../logger/RemoLogger';
import { NameSpace, RemoSocket, Room, SocketId } from '../../types/express';
import { MessageGateWayLifeCycleService } from './message-gate-way-life-cycle.service';
import { UseFilters, UseGuards } from '@nestjs/common';
import { WsExceptionFilter } from '../../exceptionFilters/WsExceptionFilter';
import { ReceiveMessagesEvents } from './events/receive/messages.events';
import { MessageBaseDto } from './dto/message.dto';
import { SendMessagesEvents } from './events/send/messages.events';
import { WEB_SOCKET_PATH_ENUM } from './paths/WebSocketPath';
import { TongPlaceGateWayService } from './tong-place-gate-way.service';
import {
  GateWayLifeCycleActions,
  RootGateWayUtilActions,
} from './interface/gate-way-action.interface';
import {
  GateWayAfterInitActionMiddleWareGuardScopeDto,
  GateWayAfterInitActionsDto,
  GateWayLifeCycleSocketActionsDto,
} from './dto/actions/gate-way-life-cycle-actions.dto';
import { Throttle } from '@nestjs/throttler';
import { WsThrottlerGuard } from '../../guard/WsThrottlerGuard';
import { AsyncApiPub, AsyncApiSub } from 'nestjs-asyncapi';
import { isArray } from 'class-validator';
import { MessagesNameSpaces } from './namespaces/MessagesNameSpaces';
import {
  generateFormatSocketPayloadDocs,
  generateReceivePayloadForDocs,
  generateSendPayloadForDocs,
} from './utils/async-api/docs-utils';
import { channelPathGenerator } from './utils/async-api/channel-path-generator';
import { executeWSTask } from '../../utils/executeWSTask';

@WebSocketGateway({
  path: WEB_SOCKET_PATH_ENUM['/messages'],
  cors: {
    origin: '*',
  },
  transports: ['websocket'],
  skipMiddlewares: true,
})
@UseFilters(WsExceptionFilter)
export class RootGateway
  implements GateWayLifeCycleActions, RootGateWayUtilActions
{
  @WebSocketServer() server: Server;
  private readonly SOCKET_PATH = WEB_SOCKET_PATH_ENUM['/messages'];

  constructor(
    private readonly messageGateWayLifeCycleService: MessageGateWayLifeCycleService,
    private readonly locationGateWayService: TongPlaceGateWayService,
    private readonly logger: RemoLogger,
  ) {}
  @Throttle({
    second: {
      ttl: 1000,
      limit: 5,
      blockDuration: 500,
    },
  })
  @AsyncApiPub({
    channel: channelPathGenerator(ReceiveMessagesEvents.messages),
    description: '메시지 전송',
    message: generateFormatSocketPayloadDocs(
      generateReceivePayloadForDocs([RootGateway.name], MessageBaseDto),
      generateSendPayloadForDocs([RootGateway.name], MessageBaseDto),
    ),
  })
  @AsyncApiSub({
    channel: channelPathGenerator(ReceiveMessagesEvents.messages),
    description: '메시지 읽기',
    message: generateFormatSocketPayloadDocs(
      generateReceivePayloadForDocs([RootGateway.name], MessageBaseDto),
      generateSendPayloadForDocs([RootGateway.name], MessageBaseDto),
    ),
  })
  @UseGuards(WsThrottlerGuard)
  @SubscribeMessage(ReceiveMessagesEvents.messages)
  handleMessage(client: Socket, payload: MessageBaseDto): void {
    this.server.emit(SendMessagesEvents.messages, payload); // Broadcast message to all clients
  }
  handleConnection(client: RemoSocket) {
    this.logger.log(`Client connected: ${client.id}`);
    return executeWSTask(async () => {
      client.emit(
        SendMessagesEvents.connectNotify,
        new MessageBaseDto({ text: 'connect success.' }),
      );
    });
  }

  handleDisconnect(client: RemoSocket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }
  async getSocketBySocketId(
    socketId: SocketId | SocketId[],
    namespace?: MessagesNameSpaces | NameSpace,
  ) {
    if (namespace) {
      const sockets = await this.server
        .of(namespace)
        .in(socketId)
        .fetchSockets();
      return sockets as unknown as RemoSocket[];
    }
    const sockets = await this.server.in(socketId).fetchSockets();
    return sockets as unknown as RemoSocket[];
  }

  getRoomsInNameSpaceGateWay(namespace: MessagesNameSpaces | NameSpace) {
    return this.server.of(namespace).adapter.rooms;
  }

  async getAllSocketsInNameSpaceGateWay(
    namespace: MessagesNameSpaces | NameSpace,
  ) {
    return (await this.server
      .of(namespace)
      .fetchSockets()) as unknown as Array<RemoSocket>;
  }

  async getAllSocketsInRootGateWay() {
    return (await this.server.fetchSockets()) as unknown as Array<RemoSocket>;
  }
  async getSocketsInRootGateWayRoom(room: Room | Room[]) {
    return (await this.server
      .in(room)
      .fetchSockets()) as unknown as Array<RemoSocket>;
  }
  async getSocketIdsInNameSpaceGateWayRoom(
    namespace: MessagesNameSpaces | NameSpace,
    room: Room | Room[],
  ) {
    return await this.server
      .of(namespace)
      .adapter.sockets(isArray(room) ? new Set(room) : new Set([room]));
  }
  getRoomIdSetInNameSpaceGateWayBySocketId(
    namespace: MessagesNameSpaces | NameSpace,
    socketId: SocketId,
  ) {
    return this.server.of(namespace).adapter.socketRooms(socketId);
  }

  afterInit(server: Server): any {
    /**
     * root path 를 Login 채널로 사용한다.
     * @TODO 작업 어느정도 진행 후 scope none -> login 으로 수정한다.
     */
    this.logger.log(`afterInit`);
    const params = new GateWayAfterInitActionsDto({
      server,
      middleWareScope: new GateWayAfterInitActionMiddleWareGuardScopeDto({
        scope: 'none',
      }),
    });
    this.messageGateWayLifeCycleService.initHandShakeMiddleWare(params);
  }

  connectAction(params: GateWayLifeCycleSocketActionsDto): Promise<boolean> {
    return Promise.resolve(false);
  }

  disConnectAction(params: GateWayLifeCycleSocketActionsDto): Promise<boolean> {
    return Promise.resolve(false);
  }
  async getAllSocketMapByUserUUIDMapping(nsp?: MessagesNameSpaces | NameSpace) {
    const allSockets = await this.getAllSocketsByNsp(nsp);
    const map = new Map<string, Set<SocketId>>();
    allSockets.forEach((remoSocket: RemoSocket) => {
      if (!remoSocket.decodedToken) return;
      const userUUID = remoSocket.decodedToken.user.uuid;
      if (!map.has(userUUID)) {
        map.set(userUUID, new Set([remoSocket.id]));
        return;
      }
      const existSockets = map.get(userUUID);
      existSockets.add(remoSocket.id);
      map.set(userUUID, existSockets);
    });
    return map;
  }
  async getUserSocketsByUUID(
    userUUID: string,
    nsp?: MessagesNameSpaces | NameSpace,
  ): Promise<RemoSocket[] | undefined> {
    const allSockets = await this.getAllSocketMapByUserUUIDMapping(nsp);
    const socketIdSet = allSockets.get(userUUID);
    if (!socketIdSet) return undefined;
    return await this.getSocketBySocketId(Array.from(socketIdSet.keys()), nsp);
  }
  private getAllSocketsByNsp(nsp?: MessagesNameSpaces | NameSpace) {
    if (!nsp) return this.getAllSocketsInRootGateWay();
    return this.getAllSocketsInNameSpaceGateWay(nsp);
  }
}
