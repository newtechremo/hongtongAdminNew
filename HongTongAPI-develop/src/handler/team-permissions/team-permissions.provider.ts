import { DataSource } from 'typeorm';
import {
  TEAM_PERMISSIONS_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { TeamPermission } from './entities/team-permission.entity';

export const teamPermissionsProvider = [
  {
    provide: TEAM_PERMISSIONS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TeamPermission),
    inject: [DATA_SOURCE],
  },
];
