import { FindOptionsSelect } from 'typeorm';
import { Status } from '../entities/status.entity';
import { StatusDefaultSelect } from './status.default-select';

export const SystemStatusDefaultSelect: FindOptionsSelect<Status> = {
  ...StatusDefaultSelect,
  childStatusHistoryList: {
    ...StatusDefaultSelect,
    parentStatus: {
      ...StatusDefaultSelect,
    },
  },
};
