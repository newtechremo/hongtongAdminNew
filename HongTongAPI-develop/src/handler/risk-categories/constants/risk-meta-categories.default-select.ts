import { FindOptionsSelect } from 'typeorm';
import { RiskMetaMajorCategory } from '../entities/risk-meta-major-category.entity';
import { RiskMetaSubCategory } from '../entities/risk-meta-sub-category.entity';
import { RiskMetaRiskFactorCategory } from '../entities/risk-meta-risk-factor-category.entity';
import { RiskMetaCounterMeasureCategory } from '../entities/risk-meta-counter-measure-category.entity';

export const RiskMetaMajorCategoryDefaultSelect: FindOptionsSelect<RiskMetaMajorCategory> =
  {
    id: true,
    uuid: true,
    text: true,
    default: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
export const RiskMetaSubCategoryDefaultSelect: FindOptionsSelect<RiskMetaSubCategory> =
  {
    id: true,
    uuid: true,
    text: true,
    default: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
export const RiskMetaRiskFactorCategoryDefaultSelect: FindOptionsSelect<RiskMetaRiskFactorCategory> =
  {
    id: true,
    uuid: true,
    text: true,
    default: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
export const RiskMetaCounterMeasureCategoryDefaultSelect: FindOptionsSelect<RiskMetaCounterMeasureCategory> =
  {
    id: true,
    uuid: true,
    text: true,
    default: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
