import {
  TOrganizationQuotaRecord,
  TOrganizationResourceKey,
  TServiceCategoryKeyForQuota,
} from '../../../types/quota-type';
import { TRemoSubscribePlanType } from '../../../types/goods/subscribe-plan-type';
import { CreateSubscribePlanAtomicQuotaDto } from '../../subscribe-plan-atomic-quota/dto/create-subscribe-plan-atomic-quota.dto';
import { CreateAtomicQuotaDto } from '../../atomic-quota/dto/create-atomic-quota.dto';

export const createAtomicQuotaDTO = (
  DefaultQuotaRecord: TOrganizationQuotaRecord,
  targetOrganizationKey: TOrganizationResourceKey,
  targetServiceKey: TServiceCategoryKeyForQuota,
  targetPlanKey: TRemoSubscribePlanType,
) => {
  const [organizationKey, serviceRecord] = Object.entries(DefaultQuotaRecord)
    .filter(([key]) => key === targetOrganizationKey)
    .flat();
  if (serviceRecord === undefined) {
    throw new Error(
      'Something was wrong. not exist organization quota in DefaultQuotaRecord',
    );
  }
  const [serviceKey, subscribePlanQuotaRecord] = Object.entries(serviceRecord)
    .filter(([key]) => key === targetServiceKey)
    .flat();
  if (!subscribePlanQuotaRecord) return;
  const [planKey, planQuotaRecord] = Object.entries(subscribePlanQuotaRecord)
    .filter(([key]) => key === targetPlanKey)
    .flat();
  const createSubscribePlanAtomicQuotaDto =
    new CreateSubscribePlanAtomicQuotaDto();
  createSubscribePlanAtomicQuotaDto.type = planKey as TRemoSubscribePlanType;
  const childDTOList = Object.entries(planQuotaRecord).map(
    ([atomicQuotaKey, atomicQuotaRecord]) => {
      const createAtomicQuotaDto = new CreateAtomicQuotaDto();
      createAtomicQuotaDto.quotaType = atomicQuotaKey;
      createAtomicQuotaDto.type = atomicQuotaRecord.type;
      createAtomicQuotaDto.value = atomicQuotaRecord.value;
      createAtomicQuotaDto.unitOfValue = atomicQuotaRecord.unitOfValue;
      return createAtomicQuotaDto;
    },
  );
  return { createSubscribePlanAtomicQuotaDto, childDTOList };
};
