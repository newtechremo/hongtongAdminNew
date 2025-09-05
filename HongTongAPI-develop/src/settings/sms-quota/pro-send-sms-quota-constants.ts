import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultProSendNationalSMSCountToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 3000,
    unitOfValue: 'COUNT',
  });
export const DefaultProSendNationalSMSCountToPartnerCompanyQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 3000,
    unitOfValue: 'COUNT',
  });
export const DefaultProSendNationalSMSCountToContractorQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 3000,
    unitOfValue: 'COUNT',
  });
export const DefaultProSendGlobalSMSCountToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 100,
    unitOfValue: 'COUNT',
  });
export const DefaultProSendGlobalSMSCountToPartnerCompanyQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 100,
    unitOfValue: 'COUNT',
  });
export const DefaultProSendGlobalSMSCountToContractorQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 100,
    unitOfValue: 'COUNT',
  });
export const DefaultProSendNationalSMSToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultProSendNationalSMSCountToTongPlaceQuotaRecord,
  });
export const DefaultProSendNationalSMSToPartnerCompanyQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultProSendNationalSMSCountToPartnerCompanyQuotaRecord,
  });
export const DefaultProSendNationalSMSToContractorQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultProSendNationalSMSCountToContractorQuotaRecord,
  });
export const DefaultProSendGlobalSMSToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultProSendGlobalSMSCountToTongPlaceQuotaRecord,
  });
export const DefaultProSendGlobalSMSToPartnerCompanyQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultProSendGlobalSMSCountToPartnerCompanyQuotaRecord,
  });
export const DefaultProSendGlobalSMSToContractorQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultProSendGlobalSMSCountToContractorQuotaRecord,
  });
