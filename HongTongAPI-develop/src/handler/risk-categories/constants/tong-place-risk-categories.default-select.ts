import { FindOptionsSelect } from 'typeorm';
import { TongPlaceRiskMajorCategory } from '../entities/tong-place-risk-major-category.entity';
import { TongPlaceRiskSubCategory } from '../entities/tong-place-risk-sub-category.entity';
import { TongPlaceRiskRiskFactorCategory } from '../entities/tong-place-risk-risk-factor-category.entity';
import { TongPlaceRiskCounterMeasureCategory } from '../entities/tong-place-risk-counter-measure-category.entity';

export const TongPlaceRiskMetaMajorCategoryDefaultSelect: FindOptionsSelect<TongPlaceRiskMajorCategory> =
  {
    id: true,
    uuid: true,
    tongPlaceUUID: true,
    text: true,
    default: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
export const TongPlaceRiskMetaSubCategoryDefaultSelect: FindOptionsSelect<TongPlaceRiskSubCategory> =
  {
    id: true,
    uuid: true,
    text: true,
    default: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
export const TongPlaceRiskMetaRiskFactorCategoryDefaultSelect: FindOptionsSelect<TongPlaceRiskRiskFactorCategory> =
  {
    id: true,
    uuid: true,
    text: true,
    default: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
export const TongPlaceRiskMetaCounterMeasureCategoryDefaultSelect: FindOptionsSelect<TongPlaceRiskCounterMeasureCategory> =
  {
    id: true,
    uuid: true,
    text: true,
    default: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };

export const TongPlaceRiskMetaMajorCategoryForDeleteDefaultSelect: FindOptionsSelect<TongPlaceRiskMajorCategory> =
  {
    id: true,
    uuid: true,
    tongPlaceUUID: true,
    default: true,
    deletedAt: true,
  };
export const TongPlaceRiskMetaSubCategoryForDeleteDefaultSelect: FindOptionsSelect<TongPlaceRiskSubCategory> =
  {
    id: true,
    uuid: true,
    majorCategoryUUID: true,
    default: true,
    deletedAt: true,
  };
export const TongPlaceRiskMetaRiskFactorCategoryForDeleteDefaultSelect: FindOptionsSelect<TongPlaceRiskRiskFactorCategory> =
  {
    id: true,
    uuid: true,
    subCategoryUUID: true,
    default: true,
    deletedAt: true,
  };
export const TongPlaceRiskMetaCounterMeasureCategoryForDeleteDefaultSelect: FindOptionsSelect<TongPlaceRiskCounterMeasureCategory> =
  {
    id: true,
    uuid: true,
    riskFactorCategoryUUID: true,
    default: true,
    deletedAt: true,
  };
