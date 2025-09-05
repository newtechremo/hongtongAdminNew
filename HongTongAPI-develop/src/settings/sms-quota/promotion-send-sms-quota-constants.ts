import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultPromotionSendNationalSMSCountToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 1000,
    unitOfValue: 'COUNT',
  });
export const DefaultPromotionSendNationalSMSCountToPartnerCompanyQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 1000,
    unitOfValue: 'COUNT',
  });
export const DefaultPromotionSendNationalSMSCountToContractorQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 1000,
    unitOfValue: 'COUNT',
  });
export const DefaultPromotionSendGlobalSMSCountToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 50,
    unitOfValue: 'COUNT',
  });
export const DefaultPromotionSendGlobalSMSCountToPartnerCompanyQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 50,
    unitOfValue: 'COUNT',
  });
export const DefaultPromotionSendGlobalSMSCountToContractorQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 50,
    unitOfValue: 'COUNT',
  });
export const DefaultPromotionSendNationalSMSToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultPromotionSendNationalSMSCountToTongPlaceQuotaRecord,
  });
export const DefaultPromotionSendNationalSMSToPartnerCompanyQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota:
      DefaultPromotionSendNationalSMSCountToPartnerCompanyQuotaRecord,
  });
export const DefaultPromotionSendNationalSMSToContractorQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultPromotionSendNationalSMSCountToContractorQuotaRecord,
  });
export const DefaultPromotionSendGlobalSMSToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultPromotionSendGlobalSMSCountToTongPlaceQuotaRecord,
  });
export const DefaultPromotionSendGlobalSMSToPartnerCompanyQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota:
      DefaultPromotionSendGlobalSMSCountToPartnerCompanyQuotaRecord,
  });
export const DefaultPromotionSendGlobalSMSToContractorQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultPromotionSendGlobalSMSCountToContractorQuotaRecord,
  });
