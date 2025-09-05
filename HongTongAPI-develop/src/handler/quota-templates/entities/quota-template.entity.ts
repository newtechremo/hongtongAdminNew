import {
  TAtomicQuotaType,
  TOrganizationResourceKey,
  TResourceQuota,
  TServiceCategoryKeyForQuota,
} from '../../../types/quota-type';
import { TRemoSubscribePlanType } from '../../../types/goods/subscribe-plan-type';

export class QuotaTemplate {
  type: TResourceQuota;
  organization: TOrganizationResourceKey;
  serviceCategory: TServiceCategoryKeyForQuota;
  subscribePlan: TRemoSubscribePlanType;
  atomicQuotaType: TAtomicQuotaType;
}
