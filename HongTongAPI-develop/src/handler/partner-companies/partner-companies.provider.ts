import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  PARTNER_COMPANIES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompany } from './entities/partner-company.entity';

export const partnerCompaniesProvider = [
  {
    provide: PARTNER_COMPANIES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(PartnerCompany),
    inject: [DATA_SOURCE],
  },
];
