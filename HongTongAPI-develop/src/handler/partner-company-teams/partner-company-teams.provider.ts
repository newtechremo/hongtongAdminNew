import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyTeam } from './entities/partner-company-team.entity';

export const partnerCompanyTeamsProvider = [
  {
    provide: PARTNER_COMPANY_TEAMS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(PartnerCompanyTeam),
    inject: [DATA_SOURCE],
  },
];
