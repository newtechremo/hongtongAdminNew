import {
  DATA_SOURCE,
  DEFAULT_TEAM_TEMPLATES,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { Team } from './entities/team.entity';

export const teamDefaultTemplatesProvider = [
  {
    provide: DEFAULT_TEAM_TEMPLATES,
    useFactory: async (dataSource: DataSource) => {
      const DefaultTeams = await dataSource
        .getRepository(Team)
        .find({ where: { default: false, owner: null, isTemplate: true } });
      return DefaultTeams;
    },
    inject: [DATA_SOURCE],
  },
];
