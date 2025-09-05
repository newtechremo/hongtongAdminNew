import { PartnerCompanySchema } from './schemas/partner-company.schema';
import { initMongooseModel } from '../../mongo-database/mongodb.module';

export const partnerCompanyModelProvider = {
  provide: PartnerCompanySchema.getModelInjectName(),
  useFactory: () => initMongooseModel(PartnerCompanySchema),
};
