import ValidatorJS from 'validator';

export interface IAdminProfileDefault {
  phone: string;
  locale: ValidatorJS.MobilePhoneLocale;
  email?: string | null;
  name?: string | null;
  nationality?: string | null;
  address?: string | null;
  addressDetail?: string | null;
  representativeIndustry?: string | null;
  isBlock: boolean;
}
export interface ISalesManagerProfile extends IAdminProfileDefault {
  salesPartnerCompanyName?: string | null;
  isSalesManger: boolean;
}

export interface IAdminProfile extends ISalesManagerProfile {
  isAdmin: boolean;
}
