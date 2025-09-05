import { AllResourceType } from '../../../types/message-resource-type';

/**
 * FCM 메시지의 데이터 전송 형식 및 JSON 파싱 형식.
 */
export interface IReceiveFCMMessageDataPayload<T> {
  /**
   * Remo 메시지 여부를 나타내는 값.
   * RemoFcmDataBaseDto 를 상속받아 전송한 메시지는 true 로 설정됩니다.
   * JSON.stringify한 것을
   * JSON.parse한 데이터.
   *
   * 혹은 그 반대.
   */
  isRemoFCM: boolean | string;

  /**
   * 메시지를 받길 기대하는 유저의 uuid.
   * Topic 혹은 공지성으로 무작위 대상들을 향한 메시지에는 세팅 안됨.
   */
  receiverUUID?: string | Array<string>;

  /**
   * 메시지 내용을 나타내는 리소스 타입.
   * 예: 시공사 초기화 작업 완료 메시지 -> 시공사,
   * 현장 권한 수정 메시지 -> TongPlacePermission.
   */
  resourceType: AllResourceType;

  /**
   * 메시지 내용.
   * 필요한 데이터 DTO 클래스로 검증 후 평문으로 변환하여 JSON.stringify한 것을
   * JSON.parse한 데이터.
   */
  data: T | Record<string, string> | string;
}
