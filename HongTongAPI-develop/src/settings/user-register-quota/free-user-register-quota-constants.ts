import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultFreeUserRegisterLengthToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'UserRegisterLengthQuota',
    value: 1000,
    unitOfValue: 'LENGTH',
  });
export const DefaultFreeUserRegisterLengthToPartnerCompanyQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'UserRegisterLengthQuota',
    value: 1000,
    unitOfValue: 'LENGTH',
  });
export const DefaultFreeUserRegisterLengthToContractorQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'UserRegisterLengthQuota',
    value: 1000,
    unitOfValue: 'LENGTH',
  });
export const DefaultFreeUserRegisterToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultFreeUserRegisterLengthToTongPlaceQuotaRecord,
  });
export const DefaultFreeUserRegisterToPartnerCompanyQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultFreeUserRegisterLengthToPartnerCompanyQuotaRecord,
  });
export const DefaultFreeUserRegisterToContractorQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultFreeUserRegisterLengthToContractorQuotaRecord,
  });
