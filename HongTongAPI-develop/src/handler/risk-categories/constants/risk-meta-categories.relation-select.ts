import { FindOptionsSelect } from 'typeorm';
import { RiskMetaMajorCategory } from '../entities/risk-meta-major-category.entity';
import {
  RiskMetaCounterMeasureCategoryDefaultSelect,
  RiskMetaMajorCategoryDefaultSelect,
  RiskMetaRiskFactorCategoryDefaultSelect,
  RiskMetaSubCategoryDefaultSelect,
} from './risk-meta-categories.default-select';
import { RiskMetaRiskFactorCategory } from '../entities/risk-meta-risk-factor-category.entity';
import { RiskMetaSubCategory } from '../entities/risk-meta-sub-category.entity';

export const RiskMetaRiskFactorCategoryChildRelationSelect: FindOptionsSelect<RiskMetaRiskFactorCategory> =
  {
    ...RiskMetaRiskFactorCategoryDefaultSelect,
    counterMeasures: RiskMetaCounterMeasureCategoryDefaultSelect,
  };
export const RiskMetaSubCategoryChildRelationSelect: FindOptionsSelect<RiskMetaSubCategory> =
  {
    ...RiskMetaSubCategoryDefaultSelect,
    riskFactors: RiskMetaRiskFactorCategoryChildRelationSelect,
  };
export const RiskMetaMajorCategoryChildRelationSelect: FindOptionsSelect<RiskMetaMajorCategory> =
  {
    ...RiskMetaMajorCategoryDefaultSelect,
    subCategories: RiskMetaSubCategoryChildRelationSelect,
  };
