import { FindOptionsSelect } from 'typeorm';
import { ContractorRiskMajorCategory } from '../entities/contractor-risk-major-category.entity';
import { ContractorRiskSubCategory } from '../entities/contractor-risk-sub-category.entity';
import { ContractorRiskRiskFactorCategory } from '../entities/contractor-risk-risk-factor-category.entity';
import { ContractorRiskCounterMeasureCategory } from '../entities/contractor-risk-counter-measure-category.entity';

export const ContractorRiskMetaMajorCategoryDefaultSelect: FindOptionsSelect<ContractorRiskMajorCategory> =
  {
    id: true,
    uuid: true,
    contractorUUID: true,
    text: true,
    default: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
export const ContractorRiskMetaSubCategoryDefaultSelect: FindOptionsSelect<ContractorRiskSubCategory> =
  {
    id: true,
    uuid: true,
    text: true,
    default: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
export const ContractorRiskMetaRiskFactorCategoryDefaultSelect: FindOptionsSelect<ContractorRiskRiskFactorCategory> =
  {
    id: true,
    uuid: true,
    text: true,
    default: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
export const ContractorRiskMetaCounterMeasureCategoryDefaultSelect: FindOptionsSelect<ContractorRiskCounterMeasureCategory> =
  {
    id: true,
    uuid: true,
    text: true,
    default: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };

export const ContractorRiskMetaMajorCategoryForDeleteDefaultSelect: FindOptionsSelect<ContractorRiskMajorCategory> =
  {
    id: true,
    uuid: true,
    contractorUUID: true,
    default: true,
    deletedAt: true,
  };
export const ContractorRiskMetaSubCategoryForDeleteDefaultSelect: FindOptionsSelect<ContractorRiskSubCategory> =
  {
    id: true,
    uuid: true,
    majorCategoryUUID: true,
    default: true,
    deletedAt: true,
  };
export const ContractorRiskMetaRiskFactorCategoryForDeleteDefaultSelect: FindOptionsSelect<ContractorRiskRiskFactorCategory> =
  {
    id: true,
    uuid: true,
    subCategoryUUID: true,
    default: true,
    deletedAt: true,
  };
export const ContractorRiskMetaCounterMeasureCategoryForDeleteDefaultSelect: FindOptionsSelect<ContractorRiskCounterMeasureCategory> =
  {
    id: true,
    uuid: true,
    riskFactorCategoryUUID: true,
    default: true,
    deletedAt: true,
  };
