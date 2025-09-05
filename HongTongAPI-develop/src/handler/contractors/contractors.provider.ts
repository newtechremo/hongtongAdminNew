import { DataSource } from 'typeorm';
import {
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { Contractor } from './entities/contractor.entity';

export const contractorsProvider = [
  {
    provide: CONTRACTORS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(Contractor),
    inject: [DATA_SOURCE],
  },
];
