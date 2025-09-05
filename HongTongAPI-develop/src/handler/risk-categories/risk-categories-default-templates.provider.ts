import {
  DATA_SOURCE,
  DEFAULT_RISK_META_CATEGORY_TEMPLATES,
} from '../../constants/ProvideConstants';
import { DataSource, FindManyOptions, IsNull } from 'typeorm';
import { RiskMetaMajorCategory } from './entities/risk-meta-major-category.entity';
import { RiskMetaMajorCategoryChildRelationSelect } from './constants/risk-meta-categories.relation-select';

export type RiskCategoriesDefaultTemplatesProviderFactoryResultType = {
  get: () => RiskMetaMajorCategory[];
};
export const RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS: FindManyOptions<RiskMetaMajorCategory> =
  {
    select: RiskMetaMajorCategoryChildRelationSelect,
    where: { default: true, deletedAt: IsNull() },
    relations: {
      subCategories: {
        riskFactors: {
          counterMeasures: true,
        },
      },
    },
    withDeleted: false,
  };
export const riskCategoriesDefaultTemplatesProvider = [
  {
    provide: DEFAULT_RISK_META_CATEGORY_TEMPLATES,
    useFactory: async (
      dataSource: DataSource,
    ): Promise<RiskCategoriesDefaultTemplatesProviderFactoryResultType> => {
      const timeLabel = `${DEFAULT_RISK_META_CATEGORY_TEMPLATES}_TimeLabel`;
      // console.time(timeLabel);
      const DefaultRiskMetaCategoryTemplates = await dataSource
        .getRepository(RiskMetaMajorCategory)
        .find(RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS);
      // console.timeEnd(timeLabel);
      return { get: () => DefaultRiskMetaCategoryTemplates };
    },
    inject: [DATA_SOURCE],
  },
];
