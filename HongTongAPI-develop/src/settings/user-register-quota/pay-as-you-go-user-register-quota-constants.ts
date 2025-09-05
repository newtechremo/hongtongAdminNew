import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultPayAsYouGoUserRegisterLengthToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'UserRegisterLengthQuota',
    value: 1000,
    unitOfValue: 'LENGTH',
  });
export const DefaultPayAsYouGoUserRegisterLengthToPartnerCompanyQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'UserRegisterLengthQuota',
    value: 1000,
    unitOfValue: 'LENGTH',
  });
export const DefaultPayAsYouGoUserRegisterLengthToContractorQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'UserRegisterLengthQuota',
    value: 1000,
    unitOfValue: 'LENGTH',
  });
export const DefaultPayAsYouGoUserRegisterToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultPayAsYouGoUserRegisterLengthToTongPlaceQuotaRecord,
  });
export const DefaultPayAsYouGoUserRegisterToPartnerCompanyQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultPayAsYouGoUserRegisterLengthToPartnerCompanyQuotaRecord,
  });
export const DefaultPayAsYouGoUserRegisterToContractorQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultPayAsYouGoUserRegisterLengthToContractorQuotaRecord,
  });
