import { GateWayLifeCycleSocketActionsDto } from '../dto/actions/gate-way-life-cycle-actions.dto';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { NameSpace, RemoSocket, Room, SocketId } from '../../../types/express';
import { MessagesNameSpaces } from '../namespaces/MessagesNameSpaces';

export interface GateWayLifeCycleActions
  extends OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect {
  connectAction: (params: GateWayLifeCycleSocketActionsDto) => Promise<boolean>;
  disConnectAction: (
    params: GateWayLifeCycleSocketActionsDto,
  ) => Promise<boolean>;
}
export interface RootGateWayUtilActions {
  /**
   * namespace 에 따라 루트 혹은 namespace 게이트웨이서 검색.
   * 주어진 namespace 게이트웨이에서 socketId 에 해당하는 소켓 인스턴스 리스트 조회.
   *
   * 각 소켓은 자기의 아이디로 이루어진 room 에 추가되는것을 이용한 소켓 리스트 검색.
   * @param socketId
   */
  getSocketBySocketId: (
    socketId: SocketId | SocketId[],
    namespace?: MessagesNameSpaces | NameSpace,
  ) => Promise<RemoSocket[]>;
  /**
   * 네임스페이스 서버에 생성된 방 정보 객체.
   * 방키, 방에 연결된 소켓아이디 set 으로 이루어진 Map 객체 반환
   * @param nsp
   */
  getRoomsInNameSpaceGateWay: (
    nsp: MessagesNameSpaces | NameSpace,
  ) => Map<Room, Set<SocketId>>;
  /**
   * 네임스페이스 서버에 연결중인 소켓 인스턴스.
   * 소켓 인스턴스 Array 반환
   * @param nsp
   */
  getAllSocketsInNameSpaceGateWay: (
    nsp: MessagesNameSpaces | NameSpace,
  ) => Promise<RemoSocket[]>;
  /**
   * 루트 서버에 연결중인 모든 소켓 인스턴스.
   * 소켓 인스턴스 Array 반환
   */
  getAllSocketsInRootGateWay: () => Promise<RemoSocket[]>;
  /**
   * 방 혹은 방들에 들어가 있는 소켓인스턴스 리스트 조회.
   * @param room
   */
  getSocketsInRootGateWayRoom: (room: Room | Room[]) => Promise<RemoSocket[]>;
  /**
   * 네임스페이스 서버에 있는 방 혹은 방들에 들어가 있는 소켓 Id Set 조회.
   * @param nsp
   * @param room
   */
  getSocketIdsInNameSpaceGateWayRoom: (
    nsp: MessagesNameSpaces | NameSpace,
    room: Room | Room[],
  ) => Promise<Set<SocketId>>;
  /**
   * 소켓아이디에 해당하는 소켓이 들어가 있는 해당 네임스페이스 서버의 방 Id Set 조회.
   * @param nsp
   * @param socketId
   */
  getRoomIdSetInNameSpaceGateWayBySocketId: (
    nsp: MessagesNameSpaces | NameSpace,
    socketId: SocketId,
  ) => Set<Room>;
  /**
   * 유저의 uuid 로 소켓 리스트 를 Map 으로 매핑하는 함수.
   *
   * 네임스페이스 전달시에는 네임스페이스에 있는 소켓Id 들을
   *
   * 미 전달시에는 루트에 있는 소켓Id 들을 매핑한 Map 객체 반환한다.
   * @param nsp
   */
  getAllSocketMapByUserUUIDMapping: (
    nsp?: MessagesNameSpaces | NameSpace,
  ) => Promise<Map<string, Set<SocketId>>>;

  /**
   *
   * @TODO 나중에는 검색 방식 바꿔야 한다.(접속자 수 많아지면 이런식으로 매핑관리 하면 안됨.)
   * userUUID 에 해당하는 소켓인스턴스들 조회.
   *
   * 네임스페이스 전달시에는 네임스페이스 서버에 있는 소켓 중 userUUID 에 해당하는 소켓 인스턴스 조회.
   *
   * 네임스페이스 미전달시에는 루트 서버에 있는 소켓 중 userUUID 에 해당하는 소켓 인스턴스 조회.
   * @param nsp
   * @param userUUID
   */
  getUserSocketsByUUID: (
    userUUID: string,
    nsp?: MessagesNameSpaces | NameSpace,
  ) => Promise<RemoSocket[] | undefined>;
}
