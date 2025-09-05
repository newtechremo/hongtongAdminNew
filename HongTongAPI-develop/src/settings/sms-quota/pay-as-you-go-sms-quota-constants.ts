import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultPayAsYouGoSendNationalSMSCountToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 5000,
    unitOfValue: 'COUNT',
  });
export const DefaultPayAsYouGoSendNationalSMSCountToPartnerCompanyQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 5000,
    unitOfValue: 'COUNT',
  });
export const DefaultPayAsYouGoSendNationalSMSCountToContractorQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 5000,
    unitOfValue: 'COUNT',
  });
export const DefaultPayAsYouGoSendGlobalSMSCountToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 5000,
    unitOfValue: 'COUNT',
  });
export const DefaultPayAsYouGoSendGlobalSMSCountToPartnerCompanyQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 5000,
    unitOfValue: 'COUNT',
  });
export const DefaultPayAsYouGoSendGlobalSMSCountToContractorQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendGlobalSMSQuota',
    value: 5000,
    unitOfValue: 'COUNT',
  });
export const DefaultPayAsYouGoSendNationalSMSToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultPayAsYouGoSendNationalSMSCountToTongPlaceQuotaRecord,
  });
export const DefaultPayAsYouGoSendNationalSMSToPartnerCompanyQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota:
      DefaultPayAsYouGoSendNationalSMSCountToPartnerCompanyQuotaRecord,
  });
export const DefaultPayAsYouGoSendNationalSMSToContractorQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota:
      DefaultPayAsYouGoSendNationalSMSCountToContractorQuotaRecord,
  });
export const DefaultPayAsYouGoSendGlobalSMSToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultPayAsYouGoSendGlobalSMSCountToTongPlaceQuotaRecord,
  });
export const DefaultPayAsYouGoSendGlobalSMSToPartnerCompanyQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota:
      DefaultPayAsYouGoSendGlobalSMSCountToPartnerCompanyQuotaRecord,
  });
export const DefaultPayAsYouGoSendGlobalSMSToContractorQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultPayAsYouGoSendGlobalSMSCountToContractorQuotaRecord,
  });
