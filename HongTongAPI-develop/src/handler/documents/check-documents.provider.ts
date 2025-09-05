import { RiskAssessmentCheckUserSchema } from './schemas/risk-assessment-check-user.schema';
import { initMongooseModel } from '../../mongo-database/mongodb.module';
import { RiskAssessmentConfirmedListSchema } from './schemas/risk-assessment-confirmed-list.schema';
import { RiskAssessmentUnConfirmedListSchema } from './schemas/risk-assessment-unconfirmed-list.schema';

export const checkDocumentsProvider = [
  {
    provide: RiskAssessmentCheckUserSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(RiskAssessmentCheckUserSchema),
  },
  {
    provide: RiskAssessmentConfirmedListSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(RiskAssessmentConfirmedListSchema),
  },
  {
    provide: RiskAssessmentUnConfirmedListSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(RiskAssessmentUnConfirmedListSchema),
  },
];
