import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  TONG_PLACE_TEAMS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlaceTeam } from './entities/tong-place-team.entity';

export const tongPlaceTeamsProvider = [
  {
    provide: TONG_PLACE_TEAMS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TongPlaceTeam),
    inject: [DATA_SOURCE],
  },
];
