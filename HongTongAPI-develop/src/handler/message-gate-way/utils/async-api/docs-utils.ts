import { OneAsyncApiMessage } from 'nestjs-asyncapi/dist/lib/interface/asyncapi-message.interface';

type receiveDocsType = {
  __type: 0;
};
type sendDocsType = {
  __type: 1;
};
type ackDocsType = {
  __type: 2;
};
export type RemoWSDocsPayloadMessageType =
  | (OneAsyncApiMessage & receiveDocsType)
  | (OneAsyncApiMessage & sendDocsType)
  | (OneAsyncApiMessage & ackDocsType);
/**
 * WebSocket 게이트웨이 문서 작성시 클라이언트로부터 Subscribe 할 때 받는 페이로드에 대한 문서 데이터 생성 함수
 * @param gateWayNames
 * @param payload
 */
export const generateReceivePayloadForDocs = (
  gateWayNames: Array<string>,
  payload: any,
): OneAsyncApiMessage & receiveDocsType => {
  return {
    name: `${gateWayNames.toString()} 클라이언트 요청시 보내는 파라미터 payload`,
    payload: payload,
    __type: 0,
  };
};
/**
 * WebSocket 게이트웨이 문서 작성시 클라이언트 혹은 클라이언트들에게 Publish 할 때 보내는 페이로드에 대한 문서 데이터 생성 함수
 * @param gateWayNames
 * @param payload
 */
export const generateSendPayloadForDocs = (
  gateWayNames: Array<string>,
  payload: any,
): OneAsyncApiMessage & sendDocsType => {
  return {
    name: `${gateWayNames.toString()} 퍼블리시 되는 payload`,
    payload,
    __type: 1,
  };
};
/**
 * WebSocket 게이트웨이 문서 작성시 이벤트 핸들러 호출에 따른 ACK 로 받을 페이로드에 대한 문서 데이터 생성 함수
 * @param gateWayNames
 * @param payload
 */
export const generateAckPayloadForDocs = (
  gateWayNames: Array<string>,
  payload: any,
): OneAsyncApiMessage & ackDocsType => {
  return {
    name: `${gateWayNames.toString()} Ack 로 반환되는 payload`,
    payload,
    __type: 2,
  };
};

export const generateFormatSocketPayloadDocs = (
  ...others: RemoWSDocsPayloadMessageType[]
): OneAsyncApiMessage[] => {
  if (others && others.length > 3)
    throw new Error('최대 3가지 종류의 문서만 삽입 가능. receive, send, ack');
  if (
    others &&
    new Set(others.map((item) => item.__type)).size !== others.length
  )
    throw new Error('중복된 종류의 문서는 삽입 가능하지 않음.');
  return others
    .sort((l, r) => l.__type - r.__type)
    .map((item) => {
      delete item.__type;
      return item as OneAsyncApiMessage;
    });
};
