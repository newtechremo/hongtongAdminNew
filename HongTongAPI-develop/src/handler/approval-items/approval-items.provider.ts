import { DataSource } from 'typeorm';
import {
  APPROVAL_ITEMS_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { ApprovalItem } from './entities/approval-item.entity';

export const approvalItemsProvider = [
  {
    provide: APPROVAL_ITEMS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ApprovalItem),
    inject: [DATA_SOURCE],
  },
];
