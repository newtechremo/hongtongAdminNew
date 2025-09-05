import { RiskAssessmentDocument } from './schemas/risk-assessment-document.schema';
import { FirstRiskAssessmentDocument } from './schemas/first-risk-assessment-document.schema';
import { initMongooseModel } from '../../mongo-database/mongodb.module';
import { FirstConstructionRiskLevelTypeItemSchema } from './schemas/first-construction-risk-level-type-item.schema';
import { ConstructionFrequencyTypeItemSchema } from './schemas/construction-frequency-type-item.schema';
import { RiskCategoryItemSchema } from '../risk-categories/schemas/risk-category-item.schema';
import { OccasionalRiskAssessmentDocument } from './schemas/occasional-risk-assessment-document.schema';
import { OccasionalRiskLevelConstructionTypeItemSchema } from './schemas/occasioanl-risk-level-construction-type-item.schema';
import { ConstructionTypeItemSchema } from './schemas/construction-type-item.schema';
import { ReviewItemSchema } from './schemas/review-item.schema';
import { TakeActorSchema } from './schemas/take-actor.schema';
import { AcceptTargetItemSchema } from './schemas/accept-target-item.schema';
import { SimpleTextItemSchema } from './schemas/simple-text-item-schema';
import { OptionalInformationItemSchema } from './schemas/optional-information-item.schema';
import { MajorRiskCategoryItemSchema } from '../risk-categories/schemas/major-risk-category-item.schema';
import { SubRiskCategoryItemSchema } from '../risk-categories/schemas/sub-risk-category-item.schema';
import { RiskCounterMeasureCategoryItemSchema } from '../risk-categories/schemas/risk-counter-measure-category-item.schema';
import { FirstAssessmentRiskFactorCategoryItemSchema } from '../risk-categories/schemas/first-assessment-risk-factor-category-item.schema';
import { OccasionalAssessmentLevelRiskFactorCategoryItemSchema } from '../risk-categories/schemas/occasional-assessment-level-risk-factor-category-item.schema';
import { OccasionalAssessmentFrequencyRiskFactorCategoryItemSchema } from '../risk-categories/schemas/occasional-assessment-frequency-risk-factor-category-item.schema';
import { RiskFactorCategoryItemSchema } from '../risk-categories/schemas/risk-factor-category-item.schema';
import { OccasionalSubRiskCategoryItemSchema } from '../risk-categories/schemas/occasional-sub-risk-category-item.schema';
import { FirstSubRiskCategoryItemSchema } from '../risk-categories/schemas/first-sub-risk-category-item.schema';
import { RiskFrequencyDataSchema } from './schemas/risk-frequency-data.schema';
import { RiskAssessmentCheckUserSchema } from './schemas/risk-assessment-check-user.schema';
import { RiskAssessmentConfirmedListSchema } from './schemas/risk-assessment-confirmed-list.schema';
import { RiskAssessmentUnConfirmedListSchema } from './schemas/risk-assessment-unconfirmed-list.schema';
import { TakeActionResultItemSchema } from './schemas/take-action-result-item.schema';
import { TakeActionRiskCategoryItemSchema } from '../risk-categories/schemas/take-action-risk-category-item.schema';
import { AdditionalRiskFactorItemSchema } from './schemas/additional-risk-factor-item.schema';
import { RegularRiskAssessmentDocument } from './schemas/regular-risk-assessment-document.schema';
import { TBMDocumentSchema } from './schemas/tbm-document.schema';
import { WorkPlanForVehicleOperationsDocumentSchema } from './schemas/work-plan-for-vehicle-operation-document.schema';
import { PreliminaryResearchItemSchema } from './schemas/preliminary-research-item.schema';
import { WorkSafetyCheckItemSchema } from './schemas/work-safety-check-item.schema';
import { WorkPlanActorSchema } from './schemas/work-plan-actor.schema';
import { DefaultFileSchema } from '../files/schemas/default-file.schema';
import { WorkSafetyCheckListSchema } from './schemas/work-safety-check-list.schema';
import { RiskAssessmentMeetingRecordDocumentSchema } from './schemas/risk-assessment-meeting-record.schema';

export const riskAssessmentDocumentModelProvider = [
  {
    provide: RiskAssessmentDocument.getModelInjectName(),
    useFactory: () => initMongooseModel(RiskAssessmentDocument),
  },
  {
    provide: FirstRiskAssessmentDocument.getModelInjectName(),
    useFactory: () => initMongooseModel(FirstRiskAssessmentDocument),
  },
  {
    provide: RegularRiskAssessmentDocument.getModelInjectName(),
    useFactory: () => initMongooseModel(RegularRiskAssessmentDocument),
  },
  {
    provide: TBMDocumentSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(TBMDocumentSchema),
  },
  {
    provide: WorkPlanForVehicleOperationsDocumentSchema.getModelInjectName(),
    useFactory: () =>
      initMongooseModel(WorkPlanForVehicleOperationsDocumentSchema),
  },
  {
    provide: FirstConstructionRiskLevelTypeItemSchema.getModelInjectName(),
    useFactory: () =>
      initMongooseModel(FirstConstructionRiskLevelTypeItemSchema),
  },
  {
    provide: ConstructionFrequencyTypeItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(ConstructionFrequencyTypeItemSchema),
  },
  {
    provide: RiskCategoryItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(RiskCategoryItemSchema),
  },
  {
    provide: MajorRiskCategoryItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(MajorRiskCategoryItemSchema),
  },
  {
    provide: SubRiskCategoryItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(SubRiskCategoryItemSchema),
  },

  {
    provide: OccasionalSubRiskCategoryItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(OccasionalSubRiskCategoryItemSchema),
  },
  {
    provide: FirstSubRiskCategoryItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(FirstSubRiskCategoryItemSchema),
  },

  {
    provide: RiskFactorCategoryItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(RiskFactorCategoryItemSchema),
  },
  {
    provide: FirstAssessmentRiskFactorCategoryItemSchema.getModelInjectName(),
    useFactory: () =>
      initMongooseModel(FirstAssessmentRiskFactorCategoryItemSchema),
  },
  {
    provide:
      OccasionalAssessmentLevelRiskFactorCategoryItemSchema.getModelInjectName(),
    useFactory: () =>
      initMongooseModel(OccasionalAssessmentLevelRiskFactorCategoryItemSchema),
  },
  {
    provide:
      OccasionalAssessmentFrequencyRiskFactorCategoryItemSchema.getModelInjectName(),
    useFactory: () =>
      initMongooseModel(
        OccasionalAssessmentFrequencyRiskFactorCategoryItemSchema,
      ),
  },
  {
    provide: RiskFrequencyDataSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(RiskFrequencyDataSchema),
  },
  {
    provide: RiskCounterMeasureCategoryItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(RiskCounterMeasureCategoryItemSchema),
  },

  {
    provide: ConstructionTypeItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(ConstructionTypeItemSchema),
  },
  {
    provide: OccasionalRiskAssessmentDocument.getModelInjectName(),
    useFactory: () => initMongooseModel(OccasionalRiskAssessmentDocument),
  },
  {
    provide: OccasionalRiskLevelConstructionTypeItemSchema.getModelInjectName(),
    useFactory: () =>
      initMongooseModel(OccasionalRiskLevelConstructionTypeItemSchema),
  },
  {
    provide: ReviewItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(ReviewItemSchema),
  },
  {
    provide: TakeActorSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(TakeActorSchema),
  },
  {
    provide: AcceptTargetItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(AcceptTargetItemSchema),
  },
  {
    provide: SimpleTextItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(SimpleTextItemSchema),
  },
  {
    provide: OptionalInformationItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(OptionalInformationItemSchema),
  },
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
  {
    provide: TakeActionResultItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(TakeActionResultItemSchema),
  },
  {
    provide: TakeActionRiskCategoryItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(TakeActionRiskCategoryItemSchema),
  },
  {
    provide: AdditionalRiskFactorItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(AdditionalRiskFactorItemSchema),
  },
  {
    provide: PreliminaryResearchItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(PreliminaryResearchItemSchema),
  },
  {
    provide: WorkSafetyCheckListSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(WorkSafetyCheckListSchema),
  },
  {
    provide: WorkSafetyCheckItemSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(WorkSafetyCheckItemSchema),
  },
  {
    provide: WorkPlanActorSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(WorkPlanActorSchema),
  },
  {
    provide: DefaultFileSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(DefaultFileSchema),
  },
  {
    provide: RiskAssessmentMeetingRecordDocumentSchema.getModelInjectName(),
    useFactory: () =>
      initMongooseModel(RiskAssessmentMeetingRecordDocumentSchema),
  },
];
