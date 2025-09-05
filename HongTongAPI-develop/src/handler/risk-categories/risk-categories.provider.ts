import {
  CONTRACTOR_RISK_COUNTER_MEASURE_CATEGORY_REPOSITORY,
  CONTRACTOR_RISK_MAJOR_CATEGORY_REPOSITORY,
  CONTRACTOR_RISK_RISK_FACTOR_CATEGORY_REPOSITORY,
  CONTRACTOR_RISK_SUB_CATEGORY_REPOSITORY,
  DATA_SOURCE,
  RISK_META_COUNTER_MEASURE_CATEGORY_REPOSITORY,
  RISK_META_MAJOR_CATEGORY_REPOSITORY,
  RISK_META_RISK_FACTOR_CATEGORY_REPOSITORY,
  RISK_META_SUB_CATEGORY_REPOSITORY,
  TONG_PLACE_RISK_COUNTER_MEASURE_CATEGORY_REPOSITORY,
  TONG_PLACE_RISK_MAJOR_CATEGORY_REPOSITORY,
  TONG_PLACE_RISK_RISK_FACTOR_CATEGORY_REPOSITORY,
  TONG_PLACE_RISK_SUB_CATEGORY_REPOSITORY,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { RiskMetaMajorCategory } from './entities/risk-meta-major-category.entity';
import { RiskMetaSubCategory } from './entities/risk-meta-sub-category.entity';
import { RiskMetaRiskFactorCategory } from './entities/risk-meta-risk-factor-category.entity';
import { RiskMetaCounterMeasureCategory } from './entities/risk-meta-counter-measure-category.entity';
import { ContractorRiskMajorCategory } from './entities/contractor-risk-major-category.entity';
import { ContractorRiskSubCategory } from './entities/contractor-risk-sub-category.entity';
import { ContractorRiskRiskFactorCategory } from './entities/contractor-risk-risk-factor-category.entity';
import { ContractorRiskCounterMeasureCategory } from './entities/contractor-risk-counter-measure-category.entity';
import { TongPlaceRiskMajorCategory } from './entities/tong-place-risk-major-category.entity';
import { TongPlaceRiskSubCategory } from './entities/tong-place-risk-sub-category.entity';
import { TongPlaceRiskRiskFactorCategory } from './entities/tong-place-risk-risk-factor-category.entity';
import { TongPlaceRiskCounterMeasureCategory } from './entities/tong-place-risk-counter-measure-category.entity';

export const riskMetaCategoriesProvider = [
  {
    provide: RISK_META_MAJOR_CATEGORY_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(RiskMetaMajorCategory),
    inject: [DATA_SOURCE],
  },
  {
    provide: RISK_META_SUB_CATEGORY_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(RiskMetaSubCategory),
    inject: [DATA_SOURCE],
  },
  {
    provide: RISK_META_RISK_FACTOR_CATEGORY_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(RiskMetaRiskFactorCategory),
    inject: [DATA_SOURCE],
  },
  {
    provide: RISK_META_COUNTER_MEASURE_CATEGORY_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(RiskMetaCounterMeasureCategory),
    inject: [DATA_SOURCE],
  },
];
export const riskContractorCategoriesProvider = [
  {
    provide: CONTRACTOR_RISK_MAJOR_CATEGORY_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ContractorRiskMajorCategory),
    inject: [DATA_SOURCE],
  },
  {
    provide: CONTRACTOR_RISK_SUB_CATEGORY_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ContractorRiskSubCategory),
    inject: [DATA_SOURCE],
  },
  {
    provide: CONTRACTOR_RISK_RISK_FACTOR_CATEGORY_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ContractorRiskRiskFactorCategory),
    inject: [DATA_SOURCE],
  },
  {
    provide: CONTRACTOR_RISK_COUNTER_MEASURE_CATEGORY_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ContractorRiskCounterMeasureCategory),
    inject: [DATA_SOURCE],
  },
];
export const riskTongPlaceCategoriesProvider = [
  {
    provide: TONG_PLACE_RISK_MAJOR_CATEGORY_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TongPlaceRiskMajorCategory),
    inject: [DATA_SOURCE],
  },
  {
    provide: TONG_PLACE_RISK_SUB_CATEGORY_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TongPlaceRiskSubCategory),
    inject: [DATA_SOURCE],
  },
  {
    provide: TONG_PLACE_RISK_RISK_FACTOR_CATEGORY_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TongPlaceRiskRiskFactorCategory),
    inject: [DATA_SOURCE],
  },
  {
    provide: TONG_PLACE_RISK_COUNTER_MEASURE_CATEGORY_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TongPlaceRiskCounterMeasureCategory),
    inject: [DATA_SOURCE],
  },
];
