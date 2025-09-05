import { ContractorSchema } from './schemas/contractor.schema';
import { initMongooseModel } from '../../mongo-database/mongodb.module';

export const contractorModelProvider = {
  provide: ContractorSchema.getModelInjectName(),
  useFactory: () => initMongooseModel(ContractorSchema),
};
