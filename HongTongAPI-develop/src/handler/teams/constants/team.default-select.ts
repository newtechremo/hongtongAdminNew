import { FindOptionsSelect } from 'typeorm';
import { Team } from '../entities/team.entity';

export const TeamDefaultSelect: FindOptionsSelect<Team> = {
  id: true,
  uuid: true,
  default: true,
  isTemplate: true,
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
  version: true,
};
