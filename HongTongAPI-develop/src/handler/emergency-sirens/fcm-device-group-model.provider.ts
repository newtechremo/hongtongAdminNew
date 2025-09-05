import { initMongooseModel } from '../../mongo-database/mongodb.module';
import { FCMDeviceTokenSchema } from './schemas/fcm-device-token.schema';
import { PointSchema } from './schemas/point.schema';
import { FcmSendTransactionSchema } from './schemas/fcm-send-transaction.schema';
import { FCMDeviceTokenGroupSchema } from './schemas/fcm-device-token-group.schema';

export const fcmDeviceGroupModelProvider = [
  {
    provide: FCMDeviceTokenSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(FCMDeviceTokenSchema),
  },
  {
    provide: FCMDeviceTokenGroupSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(FCMDeviceTokenGroupSchema),
  },
  {
    provide: FcmSendTransactionSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(FcmSendTransactionSchema),
  },
  {
    provide: PointSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(PointSchema),
  },
];
