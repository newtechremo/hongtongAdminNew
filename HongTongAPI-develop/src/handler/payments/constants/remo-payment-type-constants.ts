export type RemoPaymentProgressStatusType =
  keyof typeof RemoPaymentProgressStatusEnum;

/**
 * 결제 진행 상태 Enum
 * - READY: 결제 진행 전 준비상태
 * - CANCELED: 결제 진행전에 취소 요청 받은 상태.(이후 RENEW 안함)
 * - IN-PROGRESS: 결제 처리중인 상태.
 * - EXPIRED: FAILED 인 작업이 재시도 횟수 안에 성공하지 못해서 만료된 상태.
 * - FAILED: 어떠한 이유로 결제가 실패한 상태.
 * - IN-PROGRESS-REFUND: 취소 요청이 현재 사용중인 결제에 대해서 들어오는 경우.
 * - REFUND: 환불된 상태. 취소 요청이 현재 사용중인 결제에 대해서 들어오는 경우(PrevPayment 취소요청) IN-PROGRESS-REFUND -> REFUND 로 변경됨.
 * - DONE: 결제 완료 상태.
 */
export enum RemoPaymentProgressStatusEnum {
  'READY' = 'READY',
  'CANCELED' = 'CANCELED',
  'IN-PROGRESS' = 'IN-PROGRESS',
  'EXPIRED' = 'EXPIRED',
  'FAILED' = 'FAILED',
  'IN-PROGRESS-REFUND' = 'IN-PROGRESS-REFUND',
  'REFUND' = 'REFUND',
  'DONE' = 'DONE',
}
export type RemoPaymentPlanChangeStatusType =
  keyof typeof RemoPaymentPlanChangeStatusEnum;
export enum RemoPaymentPlanChangeStatusEnum {
  'MAINTAIN' = 'MAINTAIN',
  'UP-GRADE' = 'UP-GRADE',
  'DOWN-GRADE' = 'DOWN-GRADE',
}
