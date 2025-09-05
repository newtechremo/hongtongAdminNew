import { FindOptionsSelect } from 'typeorm';
import { User } from '../entities/user.entity';

export const UserDeviceTokenDefaultSelect: FindOptionsSelect<User> = {
  deviceToken: true,
  appleDeviceToken: true,
  webDeviceToken: true,
};
export const UserDefaultSelect: FindOptionsSelect<User> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  phone: true,
  password: true,
  locale: true,
  state: true,
  ...UserDeviceTokenDefaultSelect,
};

export const UserWithoutPasswordSelect: FindOptionsSelect<User> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  phone: true,
  locale: true,
  state: true,
  ...UserDeviceTokenDefaultSelect,
};

export const UserAuthTemporaryCodeNotNeedSelect: FindOptionsSelect<User> = {
  uuid: true,
  phone: true,
  locale: true,
  state: true,
  deletedAt: true,
};

export const UserWithoutPasswordWhenAdminSelect: FindOptionsSelect<User> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  phone: true,
  locale: true,
  state: true,
  ...UserDeviceTokenDefaultSelect,
  isAdmin: true,
};

export const UserOnlyDeviceTokenForSendFCMSelect: FindOptionsSelect<User> = {
  id: true,
  uuid: true,
  deletedAt: true,
  ...UserDeviceTokenDefaultSelect,
};
