import { FindOptionsSelect } from 'typeorm';
import { ApprovalLine } from '../entities/approval-line.entity';

export const ApprovalLineDefaultSelect: FindOptionsSelect<ApprovalLine> = {
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  category: true,
  name: true,
  pinState: true,
  contractorUUID: true,
  partnerCompanyUUID: true,
};

export const ApprovalLineWithPKSelect: FindOptionsSelect<ApprovalLine> = {
  ...ApprovalLineDefaultSelect,
  tongPlace: true,
};
