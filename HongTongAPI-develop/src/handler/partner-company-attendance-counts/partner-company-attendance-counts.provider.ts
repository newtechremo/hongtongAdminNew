import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyAttendanceCount } from './entities/partner-company-attendance-count.entity';

export const partnerCompanyAttendanceCountsProvider = [
  {
    provide: PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(PartnerCompanyAttendanceCount),
    inject: [DATA_SOURCE],
  },
];
