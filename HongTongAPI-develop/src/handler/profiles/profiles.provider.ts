import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  PROFILES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Profile } from './entities/profile.entity';

export const profilesProvider = [
  {
    provide: PROFILES_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Profile),
    inject: [DATA_SOURCE],
  },
];
