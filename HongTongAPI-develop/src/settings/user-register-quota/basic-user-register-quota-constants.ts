import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultBasicUserRegisterLengthToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'UserRegisterLengthQuota',
    value: 1000,
    unitOfValue: 'LENGTH',
  });
export const DefaultBasicUserRegisterLengthToPartnerCompanyQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'UserRegisterLengthQuota',
    value: 1000,
    unitOfValue: 'LENGTH',
  });
export const DefaultBasicUserRegisterLengthToContractorQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'UserRegisterLengthQuota',
    value: 1000,
    unitOfValue: 'LENGTH',
  });
export const DefaultBasicUserRegisterToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultBasicUserRegisterLengthToTongPlaceQuotaRecord,
  });
export const DefaultBasicUserRegisterToPartnerCompanyQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultBasicUserRegisterLengthToPartnerCompanyQuotaRecord,
  });
export const DefaultBasicUserRegisterToContractorQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultBasicUserRegisterLengthToContractorQuotaRecord,
  });
