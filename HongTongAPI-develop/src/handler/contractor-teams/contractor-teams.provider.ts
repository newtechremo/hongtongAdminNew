import { DataSource } from 'typeorm';
import {
  CONTRACTOR_TEAMS_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { ContractorTeam } from './entities/contractor-team.entity';

export const contractorTeamsProvider = [
  {
    provide: CONTRACTOR_TEAMS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ContractorTeam),
    inject: [DATA_SOURCE],
  },
];
