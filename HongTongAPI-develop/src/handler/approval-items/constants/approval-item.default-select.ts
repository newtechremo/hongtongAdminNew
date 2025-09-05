import { FindOptionsSelect } from 'typeorm';
import { ApprovalItem } from '../entities/approval-item.entity';

export const ApprovalItemDefaultSelect: FindOptionsSelect<ApprovalItem> = {
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  sequenceNo: true,
  approvalState: true,
  approvalItemPosition: true,
  workersRepresentationStatus: true,
};

export const ApprovalItemWithPKSelect: FindOptionsSelect<ApprovalItem> = {
  ...ApprovalItemDefaultSelect,
  profile: true,
};
