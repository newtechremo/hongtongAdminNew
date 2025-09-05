import { TRemoSubscribePlanType } from './goods/subscribe-plan-type';
import { ResourceStorageUnitOfValueEnum } from '../handler/atomic-quota/enums/resource-storage-unit-of-value.enum';
import {
  ResourceExcelQuotaEnum,
  ResourceQuotaEnum,
  ResourceStorageQuotaEnum,
  ResourceUserQuotaEnum,
} from '../handler/atomic-quota/enums/resource-quota.enum';
import { AtomicQuotaTypeEnum } from '../handler/subscribe-plan-atomic-quota/enums/atomic-quota-type.enum';
import { ServiceQuotaEnum } from '../handler/service-quota/enums/service-quota.enum';
import { OrganizationQuotaEnum } from '../handler/organization-quota/enums/organization-quota.enum';

export type TOrganizationResourceKey = keyof typeof OrganizationQuotaEnum;
export type TOrganizationResourcePartialKey = Partial<TOrganizationResourceKey>;
export type TResourceUserQuota = keyof typeof ResourceUserQuotaEnum;
export type TResourceStorageQuota = keyof typeof ResourceStorageQuotaEnum;
export type TResourceExcelPdfQuota = keyof typeof ResourceExcelQuotaEnum;
export type TServiceCategoryKeyForQuota =
  | keyof typeof ServiceQuotaEnum
  | string;
export type TResourceQuota = keyof typeof ResourceQuotaEnum | string;
/**
 * 리소트 Quota 의 단위를 나타내는 타입.
 *
 * 각각 용도에 맞게 표기하도록 한다.
 *
 * 용량: TB, GB, MB, B 각각 테라바이트, 기가바이트, 메가바이트, 바이트.
 *
 * 데이터(파일) 갯수: LENGTH
 *
 * 호출횟수: COUNT
 */
export type TResourceStorageUnitOfValue =
  keyof typeof ResourceStorageUnitOfValueEnum;
export type TAtomicQuotaType = keyof typeof AtomicQuotaTypeEnum | string;
export type TDefaultAtomicQuotaRecord = {
  type: TResourceQuota;
  value: number;
  unitOfValue: TResourceStorageUnitOfValue;
};
export type TDefaultSubscribePlanAtomicQuotaRecord = Record<
  TAtomicQuotaType,
  TDefaultAtomicQuotaRecord
>;
export type TBySubscribePlanQuotaRecord = Record<
  TRemoSubscribePlanType,
  TDefaultSubscribePlanAtomicQuotaRecord
>;
export type TServiceQuotaRecord = Record<
  TServiceCategoryKeyForQuota,
  TBySubscribePlanQuotaRecord
>;
export type TOrganizationQuotaRecord = Record<
  TOrganizationResourceKey,
  TServiceQuotaRecord
>;
