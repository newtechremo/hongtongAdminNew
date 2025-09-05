import {
  TBySubscribePlanQuotaRecord,
  TOrganizationQuotaRecord,
  TServiceQuotaRecord,
} from '../types/quota-type';
import { DefaultBasicStorageQuotaRecord } from './storage-quota/basic-storage-quota-constants';
import { DefaultPromotionStorageQuotaRecord } from './storage-quota/promotion-storage-quota-constants';
import { DefaultFreeStorageQuotaRecord } from './storage-quota/free-storage-quota-constants';
import { DefaultProStorageQuotaRecord } from './storage-quota/pro-storage-quota-constants';
import { DefaultPayAsYouGoStorageQuotaRecord } from './storage-quota/pay-as-you-go-storage-quota-constants';
import { DefaultPromotionUserRegisterToTongPlaceQuotaRecord } from './user-register-quota/promotion-user-register-quota-constants';
import { DefaultBasicUserRegisterToTongPlaceQuotaRecord } from './user-register-quota/basic-user-register-quota-constants';
import { DefaultFreeUserRegisterToTongPlaceQuotaRecord } from './user-register-quota/free-user-register-quota-constants';
import { DefaultProUserRegisterToTongPlaceQuotaRecord } from './user-register-quota/pro-user-register-quota-constants';
import { DefaultPayAsYouGoUserRegisterToTongPlaceQuotaRecord } from './user-register-quota/pay-as-you-go-user-register-quota-constants';

export const DefaultStorageQuotaRecord: TBySubscribePlanQuotaRecord =
  Object.freeze<TBySubscribePlanQuotaRecord>({
    PROMOTION: DefaultPromotionStorageQuotaRecord,
    BASIC: DefaultBasicStorageQuotaRecord,
    FREE: DefaultFreeStorageQuotaRecord,
    PRO: DefaultProStorageQuotaRecord,
    'PAY-AS-YOU-GO': DefaultPayAsYouGoStorageQuotaRecord,
  });
export const DefaultRegisterUserToTongPlaceQuotaRecord: TBySubscribePlanQuotaRecord =
  Object.freeze<TBySubscribePlanQuotaRecord>({
    PROMOTION: DefaultPromotionUserRegisterToTongPlaceQuotaRecord,
    BASIC: DefaultBasicUserRegisterToTongPlaceQuotaRecord,
    FREE: DefaultFreeUserRegisterToTongPlaceQuotaRecord,
    PRO: DefaultProUserRegisterToTongPlaceQuotaRecord,
    'PAY-AS-YOU-GO': DefaultPayAsYouGoUserRegisterToTongPlaceQuotaRecord,
  });
export const DefaultRegisterUserToPartnerCompanyQuotaRecord: TBySubscribePlanQuotaRecord =
  Object.freeze<TBySubscribePlanQuotaRecord>({
    PROMOTION: DefaultPromotionUserRegisterToTongPlaceQuotaRecord,
    BASIC: DefaultBasicUserRegisterToTongPlaceQuotaRecord,
    FREE: DefaultFreeUserRegisterToTongPlaceQuotaRecord,
    PRO: DefaultProUserRegisterToTongPlaceQuotaRecord,
    'PAY-AS-YOU-GO': DefaultPayAsYouGoUserRegisterToTongPlaceQuotaRecord,
  });
export const DefaultRegisterUserToContractorQuotaRecord: TBySubscribePlanQuotaRecord =
  Object.freeze<TBySubscribePlanQuotaRecord>({
    PROMOTION: DefaultPromotionUserRegisterToTongPlaceQuotaRecord,
    BASIC: DefaultBasicUserRegisterToTongPlaceQuotaRecord,
    FREE: DefaultFreeUserRegisterToTongPlaceQuotaRecord,
    PRO: DefaultProUserRegisterToTongPlaceQuotaRecord,
    'PAY-AS-YOU-GO': DefaultPayAsYouGoUserRegisterToTongPlaceQuotaRecord,
  });
export const DefaultTongServiceQuotaRecord: TServiceQuotaRecord =
  Object.freeze<TServiceQuotaRecord>({
    Storage: DefaultStorageQuotaRecord,
    UserRegister: DefaultRegisterUserToTongPlaceQuotaRecord,
    SendSms: {} as any,
  });

export const DefaultQuotaRecord: TOrganizationQuotaRecord =
  Object.freeze<TOrganizationQuotaRecord>({
    Contractor: DefaultTongServiceQuotaRecord,
    PartnerCompany: DefaultTongServiceQuotaRecord,
    TongPlace: DefaultTongServiceQuotaRecord,
  });
