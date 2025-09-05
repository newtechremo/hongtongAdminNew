import {
  DATA_SOURCE,
  SAFETY_EDUCATION_META_DATA_REPOSITORY,
  SAFETY_EDUCATION_META_DATA_TEMPLATES,
} from '../../constants/ProvideConstants';
import { DataSource, FindManyOptions, IsNull } from 'typeorm';
import { SafetyEducationMetaData } from './entities/safetyEducationMetaData.entity';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { SafetyEducationMetaDataDefaultSelect } from './constants/safety-education-meta-data.default-select';
import { Environment } from '../../utils/EnvValidator';
import * as process from 'process';
import { initMongooseModel } from '../../mongo-database/mongodb.module';
import { SafetyEducationSchema } from './schemas/safety-education.schema';
import { SafetyEducationTimeSchema } from './schemas/safety-education-time.schema';
import { SafetyEducationLatestUserSchema } from './schemas/safety-education-latest-user.schema';
import { SafetyEducationLatestConfirmSchema } from './schemas/safety-education-latest-confirm.schema';
import { SafetyEducationMetaDataSchema } from './schemas/safety-education-meta-data.schema';

export type SafetyEducationMetaDataProviderFactoryResultType = {
  get: () => {
    normalSafetyEducationMetaDataTemplates: SafetyEducationMetaData[];
    specialSafetyEducationMetaDataTemplate: SafetyEducationMetaData;
  };
};
export const NORMAL_SAFETY_META_DATA_TEMPLATE_FIND_MANY_OPTIONS: FindManyOptions<SafetyEducationMetaData> =
  {
    select: SafetyEducationMetaDataDefaultSelect,
    where: { isSpecial: false, deletedAt: IsNull() },
    order: {
      sortingIndex: 1,
    },
  };
export const SPECIAL_SAFETY_META_DATA_TEMPLATE_FIND_ONE_OPTIONS: FindOneOptions<SafetyEducationMetaData> =
  {
    select: SafetyEducationMetaDataDefaultSelect,
    where: { isSpecial: true, deletedAt: IsNull() },
  };
export const safetyEducationMetaDataTemplateProvider = {
  provide: SAFETY_EDUCATION_META_DATA_TEMPLATES,
  useFactory: async (
    dataSource: DataSource,
  ): Promise<SafetyEducationMetaDataProviderFactoryResultType> => {
    const timeLabel = `${SAFETY_EDUCATION_META_DATA_TEMPLATES}_TimeLabel`;
    // console.time(timeLabel);
    const [
      normalSafetyEducationMetaDataTemplates,
      specialSafetyEducationMetaDataTemplate,
    ] = await Promise.all([
      dataSource
        .getRepository(SafetyEducationMetaData)
        .find(NORMAL_SAFETY_META_DATA_TEMPLATE_FIND_MANY_OPTIONS),
      dataSource
        .getRepository(SafetyEducationMetaData)
        .findOne(SPECIAL_SAFETY_META_DATA_TEMPLATE_FIND_ONE_OPTIONS),
    ]);
    if (
      !(
        process.env.NODE_ENV === Environment.Test ||
        process.env.NODE_ENV === Environment.Local
      )
    ) {
      if (
        !specialSafetyEducationMetaDataTemplate ||
        normalSafetyEducationMetaDataTemplates.length === 0
      )
        throw new Error(
          'Something was wrong. SafetyEducationMetaData must be initialized before server start',
        );
    }

    const result = {
      normalSafetyEducationMetaDataTemplates,
      specialSafetyEducationMetaDataTemplate,
    };
    return {
      get: () => result,
    };
  },
  inject: [DATA_SOURCE],
};
export const safetyEducationMetaDataRepoProvider = {
  provide: SAFETY_EDUCATION_META_DATA_REPOSITORY,
  useFactory: async (dataSource: DataSource) =>
    dataSource.getRepository(SafetyEducationMetaData),
  inject: [DATA_SOURCE],
};
export const safetyEducationMetaDataModelProvider = [
  {
    provide: SafetyEducationSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(SafetyEducationSchema),
  },
  {
    provide: SafetyEducationMetaDataSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(SafetyEducationMetaDataSchema),
  },
  {
    provide: SafetyEducationTimeSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(SafetyEducationTimeSchema),
  },
  {
    provide: SafetyEducationLatestUserSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(SafetyEducationLatestUserSchema),
  },
  {
    provide: SafetyEducationLatestConfirmSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(SafetyEducationLatestConfirmSchema),
  },
];
