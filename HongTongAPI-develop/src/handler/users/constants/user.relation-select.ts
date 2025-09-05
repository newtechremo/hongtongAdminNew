import { FindOptionsSelect } from 'typeorm';
import { User } from '../entities/user.entity';
import {
  UserDefaultSelect,
  UserWithoutPasswordSelect,
} from './user.default-select';
import { ProfileDefaultSelect } from '../../profiles/constants/profile.default-select';
import { ProfileWithFileSelect } from '../../profiles/constants/profile.relation-select';

export const UserWithProfileSelect: FindOptionsSelect<User> = {
  ...UserDefaultSelect,
  profile: ProfileDefaultSelect,
};

export const UserWithProfileWithOutPasswordSelect: FindOptionsSelect<User> = {
  ...UserWithoutPasswordSelect,
  profile: ProfileDefaultSelect,
};

export const UserWithProfileAndFileSelect: FindOptionsSelect<User> = {
  ...UserDefaultSelect,
  profile: ProfileWithFileSelect,
};

export const UserWithProfileAndFileWhenAdminSelect: FindOptionsSelect<User> = {
  ...UserDefaultSelect,
  isAdmin: true,
  adminRole: true,
};

export const UserWithoutPasswordAndWithProfileAndFileSelect: FindOptionsSelect<User> =
  {
    ...UserWithoutPasswordSelect,
    profile: ProfileWithFileSelect,
  };

export const UserCreateTokenSelect: FindOptionsSelect<User> = {
  id: true,
  uuid: true,
  updatedAt: true,
  deletedAt: true,
  phone: true,
  locale: true,
  state: true,
  deviceToken: true,
  appleDeviceToken: true,
  webDeviceToken: true,
  profile: {
    id: true,
    uuid: true,
    updatedAt: true,
    deletedAt: true,
    phone: true,
    signature: true,
    signature_thumbnail: true,
    name: true,
    birthDay: true,
  },
};
