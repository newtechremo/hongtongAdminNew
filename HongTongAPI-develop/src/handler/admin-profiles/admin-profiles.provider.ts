import {
  ADMIN_PROFILES_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { AdminProfileEntity } from './entities/admin-profile.entity';

export const adminProfilesProvider = {
  provide: ADMIN_PROFILES_REPOSITORY,
  useFactory: (dataSource: DataSource) =>
    dataSource.getRepository(AdminProfileEntity),
  inject: [DATA_SOURCE],
};
