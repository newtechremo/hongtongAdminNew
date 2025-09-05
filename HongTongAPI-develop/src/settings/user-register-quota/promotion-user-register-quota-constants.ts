import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultPromotionUserRegisterLengthToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'UserRegisterLengthQuota',
    value: 1000,
    unitOfValue: 'LENGTH',
  });
export const DefaultPromotionUserRegisterLengthToPartnerCompanyQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'UserRegisterLengthQuota',
    value: 1000,
    unitOfValue: 'LENGTH',
  });
export const DefaultPromotionUserRegisterLengthToContractorQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'UserRegisterLengthQuota',
    value: 1000,
    unitOfValue: 'LENGTH',
  });
export const DefaultPromotionUserRegisterToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultPromotionUserRegisterLengthToTongPlaceQuotaRecord,
  });
export const DefaultPromotionUserRegisterToPartnerCompanyQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultPromotionUserRegisterLengthToPartnerCompanyQuotaRecord,
  });
export const DefaultPromotionUserRegisterToContractorQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultPromotionUserRegisterLengthToContractorQuotaRecord,
  });
