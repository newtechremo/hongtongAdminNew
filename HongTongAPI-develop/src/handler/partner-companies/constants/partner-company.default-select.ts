import { FindOptionsSelect } from 'typeorm';
import { PartnerCompany } from '../entities/partner-company.entity';

export const PartnerCompanyDefaultSelect: FindOptionsSelect<PartnerCompany> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  name: true,
  address: true,
  addressDetail: true,
  longitude: true,
  latitude: true,
  email: true,
  tel: true,
  phone: true,
  locale: true,
  businessRegisterNumber: true,
  dunsNumber: true,
  timeZoneLocale: true,
  logoImg: true,
  businessRegisterNumberImg: true,
  ownerUUID: true,
  version: true,
};
