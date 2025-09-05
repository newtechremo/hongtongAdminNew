import { ApprovalItem } from './schemas/approval-item.schema';
import { initMongooseModel } from '../../mongo-database/mongodb.module';

export const approvalItemsModelProvider = {
  provide: ApprovalItem.getModelInjectName(),
  useFactory: () => initMongooseModel(ApprovalItem),
};
