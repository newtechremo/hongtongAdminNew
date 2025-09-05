import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyAttendanceInfo } from './entities/partner-company-attendance-info.entity';

export const partnerCompanyAttendanceInfosProvider = [
  {
    provide: PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(PartnerCompanyAttendanceInfo),
    inject: [DATA_SOURCE],
  },
];
