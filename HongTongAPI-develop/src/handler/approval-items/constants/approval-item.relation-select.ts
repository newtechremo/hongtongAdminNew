import { ApprovalItemWithPKSelect } from './approval-item.default-select';
import { FindOptionsSelect } from 'typeorm';
import { ApprovalItem } from '../entities/approval-item.entity';
import { ProfileDefaultSelect } from '../../profiles/constants/profile.default-select';
import { ProfileWithUserSelect } from '../../profiles/constants/profile.relation-select';

export const ApprovalItemWithProfileSelect: FindOptionsSelect<ApprovalItem> = {
  ...ApprovalItemWithPKSelect,
  profile: ProfileDefaultSelect,
};
export const ApprovalItemWithProfileOwnerSelect: FindOptionsSelect<ApprovalItem> =
  {
    ...ApprovalItemWithPKSelect,
    profile: ProfileWithUserSelect,
  };
