import { ProfileDefaultSelect } from './profile.default-select';
import { FindOptionsSelect } from 'typeorm';
import { Profile } from '../entities/profile.entity';
import { UserWithoutPasswordSelect } from '../../users/constants/user.default-select';
import { FileDefaultSelect } from '../../files/constants/file.default-select';

export const ProfileWithUserSelect: FindOptionsSelect<Profile> = {
  ...ProfileDefaultSelect,
  owner: UserWithoutPasswordSelect,
};

export const ProfileWithFileSelect: FindOptionsSelect<Profile> = {
  ...ProfileDefaultSelect,
  fileList: FileDefaultSelect,
};
