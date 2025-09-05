import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultBasicSendNationalSMSCountToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 2000,
    unitOfValue: 'COUNT',
  });
export const DefaultBasicSendNationalSMSCountToPartnerCompanyQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 2000,
    unitOfValue: 'COUNT',
  });
export const DefaultBasicSendNationalSMSCountToContractorQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 2000,
    unitOfValue: 'COUNT',
  });
export const DefaultBasicSendGlobalSMSCountToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 0,
    unitOfValue: 'COUNT',
  });
export const DefaultBasicSendGlobalSMSCountToPartnerCompanyQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 0,
    unitOfValue: 'COUNT',
  });
export const DefaultBasicSendGlobalSMSCountToContractorQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 0,
    unitOfValue: 'COUNT',
  });
export const DefaultBasicSendNationalSMSToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultBasicSendNationalSMSCountToTongPlaceQuotaRecord,
  });
export const DefaultBasicSendNationalSMSToPartnerCompanyQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultBasicSendNationalSMSCountToPartnerCompanyQuotaRecord,
  });
export const DefaultBasicSendNationalSMSToContractorQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultBasicSendNationalSMSCountToContractorQuotaRecord,
  });
export const DefaultBasicSendGlobalSMSToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultBasicSendGlobalSMSCountToTongPlaceQuotaRecord,
  });
export const DefaultBasicSendGlobalSMSToPartnerCompanyQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultBasicSendGlobalSMSCountToPartnerCompanyQuotaRecord,
  });
export const DefaultBasicSendGlobalSMSToContractorQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultBasicSendGlobalSMSCountToContractorQuotaRecord,
  });
