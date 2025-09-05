import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  STATUS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Status } from './entities/status.entity';

export const statusProvider = [
  {
    provide: STATUS_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Status),
    inject: [DATA_SOURCE],
  },
];
