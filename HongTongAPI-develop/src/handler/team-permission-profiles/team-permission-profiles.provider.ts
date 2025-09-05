import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  TEAM_PERMISSION_PROFILES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TeamPermissionProfile } from './entities/team-permission-profile.entity';

export const teamPermissionProfilesProvider = [
  {
    provide: TEAM_PERMISSION_PROFILES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TeamPermissionProfile),
    inject: [DATA_SOURCE],
  },
];
