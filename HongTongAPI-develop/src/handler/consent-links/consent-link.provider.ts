import {
  CONSENT_LINKS_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { ConsentLink } from './entities/consent-link.entity';

export const consentLinkProvider = [
  {
    provide: CONSENT_LINKS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ConsentLink),
    inject: [DATA_SOURCE],
  },
];
