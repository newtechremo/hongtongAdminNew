import { DataSource } from 'typeorm';
import {
  APPROVAL_LINES_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { ApprovalLine } from './entities/approval-line.entity';

export const approvalLinesProvider = [
  {
    provide: APPROVAL_LINES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ApprovalLine),
    inject: [DATA_SOURCE],
  },
];
