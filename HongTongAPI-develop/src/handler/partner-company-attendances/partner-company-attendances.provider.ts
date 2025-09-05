import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  PARTNER_COMPANY_ATTENDANCES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyAttendance } from './entities/partner-company-attendance.entity';

export const partnerCompanyAttendancesProvider = [
  {
    provide: PARTNER_COMPANY_ATTENDANCES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(PartnerCompanyAttendance),
    inject: [DATA_SOURCE],
  },
];
