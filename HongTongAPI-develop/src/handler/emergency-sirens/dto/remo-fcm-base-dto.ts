import { AllResourceType } from '../../../types/message-resource-type';

/**
 * FCM 데이터 발리데이션 강제용 상속 클래스
 */
export abstract class RemoFcmDataBaseDto<T> {
  public readonly isRemoFCM = true;
  public data: T;
  public resourceType: AllResourceType;
  public receiverUUID?: string | Array<string>;
  /**
   * FCM 메시지 한 기기에서 여러 플랫폼 받을 때 중복처리 막기 위한
   * 메시지 처리 UUID.
   * 메시지 재전송 처리를 위한 transactionUUID 와는 다르다.
   * 그리고 웹소켓 페이로드와 FCM 동시 전송시에도 중복 처리 방지용으로 사용하도록 한다.
   * 예를 들어
   * transactionUUID = 1 인 FCM 메시지와 웹소켓 페이로드가 FCM 이 먼저 들어오면 FCM 처리하고
   * 1인 웹소켓 페이로드는 처리하지 않도록 한다.
   */
  public transactionUUID?: string;
}
