export type TongPlaceStateType = keyof typeof TongPlaceStateEnum;
export enum TongPlaceStateEnum {
  'NOT_STARTED' = 'NOT_STARTED',
  'IN_OPERATION' = 'IN_OPERATION',
  'STOPPED' = 'STOPPED',
  'COMPLETED' = 'COMPLETED',
}
