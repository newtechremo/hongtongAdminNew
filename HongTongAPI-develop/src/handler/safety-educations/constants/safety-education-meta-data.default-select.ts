import { FindOptionsSelect } from 'typeorm';
import { SafetyEducationMetaData } from '../entities/safetyEducationMetaData.entity';

export const SafetyEducationMetaDataDefaultSelect: FindOptionsSelect<SafetyEducationMetaData> =
  {
    uuid: true,
    isSpecial: true,
    sortingIndex: true,
    title: true,
    content: true,
    version: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
