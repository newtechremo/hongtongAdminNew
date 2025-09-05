import { DataSource } from 'typeorm';
import {
  AGREEMENTS_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { Agreement } from './entities/agreement.entity';

export const agreementsProvider = [
  {
    provide: AGREEMENTS_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Agreement),
    inject: [DATA_SOURCE],
  },
];
