import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  TEAMS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Team } from './entities/team.entity';

export const teamsProvider = [
  {
    provide: TEAMS_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Team),
    inject: [DATA_SOURCE],
  },
];
