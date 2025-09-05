import { ApprovalLineCategoryType } from '../enum/approval-line-category.enum';

export interface IApprovalLine {
  category: ApprovalLineCategoryType;
  name: string;
  pinState: boolean;
  contractorUUID?: string;
  partnerCompanyUUID?: string;
}
