import { FindOptionsSelect } from 'typeorm';
import { ContractorRiskMajorCategory } from '../entities/contractor-risk-major-category.entity';
import { ContractorRiskSubCategory } from '../entities/contractor-risk-sub-category.entity';
import { ContractorRiskRiskFactorCategory } from '../entities/contractor-risk-risk-factor-category.entity';
import {
  ContractorRiskMetaCounterMeasureCategoryForDeleteDefaultSelect,
  ContractorRiskMetaMajorCategoryForDeleteDefaultSelect,
  ContractorRiskMetaRiskFactorCategoryForDeleteDefaultSelect,
  ContractorRiskMetaSubCategoryForDeleteDefaultSelect,
} from './contractor-risk-categories.default-select';

export const ContractorRiskMetaRiskFactorCategoryForDeleteRelationSelect: FindOptionsSelect<ContractorRiskRiskFactorCategory> =
  {
    ...ContractorRiskMetaRiskFactorCategoryForDeleteDefaultSelect,
    counterMeasures:
      ContractorRiskMetaCounterMeasureCategoryForDeleteDefaultSelect,
  };
export const ContractorRiskMetaSubCategoryForDeleteRelationSelect: FindOptionsSelect<ContractorRiskSubCategory> =
  {
    ...ContractorRiskMetaSubCategoryForDeleteDefaultSelect,
    riskFactors: ContractorRiskMetaRiskFactorCategoryForDeleteRelationSelect,
  };
export const ContractorRiskMetaMajorCategoryForDeleteRelationSelect: FindOptionsSelect<ContractorRiskMajorCategory> =
  {
    ...ContractorRiskMetaMajorCategoryForDeleteDefaultSelect,
    subCategories: ContractorRiskMetaSubCategoryForDeleteRelationSelect,
  };
