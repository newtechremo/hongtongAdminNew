import { ATTENDANCE_COMPANY_TYPE } from '../../tong-place-attendance-infos/enum/affiliated-company-type';

interface affiliatedCompanyTypeCheckFunction {
  (affiliatedCompanyType: keyof typeof ATTENDANCE_COMPANY_TYPE): boolean;
}

const isAffiliatedContractor = (
  affiliatedCompanyType: keyof typeof ATTENDANCE_COMPANY_TYPE,
): boolean => {
  return affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
};
const isAffiliatedPartnerCompany = (
  affiliatedCompanyType: keyof typeof ATTENDANCE_COMPANY_TYPE,
): boolean => {
  return affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
};
const isAffiliatedTongPlace = (
  affiliatedCompanyType: keyof typeof ATTENDANCE_COMPANY_TYPE,
): boolean => {
  return affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
};
