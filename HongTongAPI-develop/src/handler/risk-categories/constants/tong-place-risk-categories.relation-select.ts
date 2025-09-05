import { FindOptionsSelect } from 'typeorm';
import { TongPlaceRiskRiskFactorCategory } from '../entities/tong-place-risk-risk-factor-category.entity';
import {
  TongPlaceRiskMetaCounterMeasureCategoryForDeleteDefaultSelect,
  TongPlaceRiskMetaMajorCategoryForDeleteDefaultSelect,
  TongPlaceRiskMetaRiskFactorCategoryForDeleteDefaultSelect,
  TongPlaceRiskMetaSubCategoryForDeleteDefaultSelect,
} from './tong-place-risk-categories.default-select';
import { TongPlaceRiskSubCategory } from '../entities/tong-place-risk-sub-category.entity';
import { ContractorRiskMetaRiskFactorCategoryForDeleteRelationSelect } from './contractor-risk-categories.relation-select';
import { TongPlaceRiskMajorCategory } from '../entities/tong-place-risk-major-category.entity';

export const TongPlaceRiskMetaRiskFactorCategoryForDeleteRelationSelect: FindOptionsSelect<TongPlaceRiskRiskFactorCategory> =
  {
    ...TongPlaceRiskMetaRiskFactorCategoryForDeleteDefaultSelect,
    counterMeasures:
      TongPlaceRiskMetaCounterMeasureCategoryForDeleteDefaultSelect,
  };
export const TongPlaceRiskMetaSubCategoryForDeleteRelationSelect: FindOptionsSelect<TongPlaceRiskSubCategory> =
  {
    ...TongPlaceRiskMetaSubCategoryForDeleteDefaultSelect,
    riskFactors: ContractorRiskMetaRiskFactorCategoryForDeleteRelationSelect,
  };
export const TongPlaceRiskMetaMajorCategoryForDeleteRelationSelect: FindOptionsSelect<TongPlaceRiskMajorCategory> =
  {
    ...TongPlaceRiskMetaMajorCategoryForDeleteDefaultSelect,
    subCategories: TongPlaceRiskMetaSubCategoryForDeleteRelationSelect,
  };
