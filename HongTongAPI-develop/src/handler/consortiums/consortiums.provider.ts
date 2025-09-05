import { DataSource } from 'typeorm';
import {
  CONSORTIUMS_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { Consortium } from './entities/consortium.entity';

export const consortiumsProvider = [
  {
    provide: CONSORTIUMS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(Consortium),
    inject: [DATA_SOURCE],
  },
];
