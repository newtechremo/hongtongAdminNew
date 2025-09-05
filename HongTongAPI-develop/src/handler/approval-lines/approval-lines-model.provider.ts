import { ApprovalLine } from './schemas/approval-line.schema';
import { initMongooseModel } from '../../mongo-database/mongodb.module';

export const approvalLinesModelProvider = {
  provide: ApprovalLine.getModelInjectName(),
  useFactory: () => initMongooseModel(ApprovalLine),
};
