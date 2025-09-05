import { FindOptionsSelect } from 'typeorm';
import { ApprovalLine } from '../entities/approval-line.entity';
import {
  ApprovalItemWithProfileOwnerSelect,
  ApprovalItemWithProfileSelect,
} from '../../approval-items/constants/approval-item.relation-select';
import { ApprovalLineWithPKSelect } from './approval-line.default-select';

export const ApprovalLineWithRelationSelect: FindOptionsSelect<ApprovalLine> = {
  ...ApprovalLineWithPKSelect,
  approvalItemList: ApprovalItemWithProfileSelect,
};
export const ApprovalLineWithProfileOwnerRelationSelect: FindOptionsSelect<ApprovalLine> =
  {
    ...ApprovalLineWithPKSelect,
    approvalItemList: ApprovalItemWithProfileOwnerSelect,
  };
