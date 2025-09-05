import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultFreeSendNationalSMSCountToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 500,
    unitOfValue: 'COUNT',
  });
export const DefaultFreeSendNationalSMSCountToPartnerCompanyQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 500,
    unitOfValue: 'COUNT',
  });
export const DefaultFreeSendNationalSMSCountToContractorQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 500,
    unitOfValue: 'COUNT',
  });
export const DefaultFreeSendGlobalSMSCountToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 0,
    unitOfValue: 'COUNT',
  });
export const DefaultFreeSendGlobalSMSCountToPartnerCompanyQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 0,
    unitOfValue: 'COUNT',
  });
export const DefaultFreeSendGlobalSMSCountToContractorQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 0,
    unitOfValue: 'COUNT',
  });
export const DefaultFreeSendNationalSMSToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultFreeSendNationalSMSCountToTongPlaceQuotaRecord,
  });
export const DefaultFreeSendNationalSMSToPartnerCompanyQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultFreeSendNationalSMSCountToPartnerCompanyQuotaRecord,
  });
export const DefaultFreeSendNationalSMSToContractorQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultFreeSendNationalSMSCountToContractorQuotaRecord,
  });
export const DefaultFreeSendGlobalSMSToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultFreeSendGlobalSMSCountToTongPlaceQuotaRecord,
  });
export const DefaultFreeSendGlobalSMSToPartnerCompanyQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultFreeSendGlobalSMSCountToPartnerCompanyQuotaRecord,
  });
export const DefaultFreeSendGlobalSMSToContractorQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultFreeSendGlobalSMSCountToContractorQuotaRecord,
  });
