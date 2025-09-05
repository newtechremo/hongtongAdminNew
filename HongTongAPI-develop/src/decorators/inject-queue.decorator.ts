import { InjectQueue } from '@nestjs/bullmq';
import {
  ATTENDANCE_QUEUE,
  FCM_QUEUE,
  INITIALIZATION_QUEUE,
  PAYMENT_QUEUE,
  TONG_PLACE_STATE_QUEUE,
  USER_REMOVE_QUEUE,
} from '../constants/QueueNameConstants';

export const InjectFCMQueue = (): ParameterDecorator => InjectQueue(FCM_QUEUE);
export const InjectTongPlaceStateQueue = (): ParameterDecorator =>
  InjectQueue(TONG_PLACE_STATE_QUEUE);
export const InjectPaymentQueue = (): ParameterDecorator =>
  InjectQueue(PAYMENT_QUEUE);
export const InjectAttendanceQueue = (): ParameterDecorator =>
  InjectQueue(ATTENDANCE_QUEUE);

export const InjectInitializationQueue = (): ParameterDecorator =>
  InjectQueue(INITIALIZATION_QUEUE);
export const InjectUserRemoveQueue = (): ParameterDecorator =>
  InjectQueue(USER_REMOVE_QUEUE);
