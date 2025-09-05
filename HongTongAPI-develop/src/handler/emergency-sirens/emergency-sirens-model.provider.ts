import { initMongooseModel } from '../../mongo-database/mongodb.module';
import { EmergencySirenSchema } from './schemas/emergency-siren.schema';
import { EmergencySirenSendTransactionSchema } from './schemas/emergency-siren-send-transaction.schema';
import { EscapeTargetSchema } from './schemas/escape-target.schema';
import { PointSchema } from './schemas/point.schema';

export const emergencySirensModelProvider = [
  {
    provide: EmergencySirenSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(EmergencySirenSchema),
  },
  {
    provide: EmergencySirenSendTransactionSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(EmergencySirenSendTransactionSchema),
  },
  {
    provide: EscapeTargetSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(EscapeTargetSchema),
  },
  {
    provide: PointSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(PointSchema),
  },
];
