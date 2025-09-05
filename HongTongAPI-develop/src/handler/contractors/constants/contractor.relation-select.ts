import { FindOptionsSelect } from 'typeorm';
import { Contractor } from '../entities/contractor.entity';
import { UserWithoutPasswordSelect } from '../../users/constants/user.default-select';
import { UserWithProfileWithOutPasswordSelect } from '../../users/constants/user.relation-select';

export const ContractorWithOwnerSelect: FindOptionsSelect<Contractor> = {
  id: true,
  uuid: true,
  allowState: true,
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
  businessRegisterNumber: true,
  dunsNumber: true,
  timeZoneLocale: true,
  logoImg: true,
  businessRegisterNumberImg: true,
  version: true,
  owner: UserWithoutPasswordSelect,
};
export const ContractorWithOwnerWithProfileSelect: FindOptionsSelect<Contractor> =
  {
    id: true,
    uuid: true,
    allowState: true,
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
    businessRegisterNumber: true,
    dunsNumber: true,
    timeZoneLocale: true,
    logoImg: true,
    businessRegisterNumberImg: true,
    version: true,
    owner: UserWithProfileWithOutPasswordSelect,
  };
