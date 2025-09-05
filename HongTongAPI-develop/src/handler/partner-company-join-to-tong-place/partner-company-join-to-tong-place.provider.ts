import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyJoinToTongPlace } from './entities/partner-company-join-to-tong-place.entity';

export const partnerCompanyJoinToTongPlaceProvider = [
  {
    provide: PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(PartnerCompanyJoinToTongPlace),
    inject: [DATA_SOURCE],
  },
];
