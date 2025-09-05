import { FindOptionsSelect } from 'typeorm';
import { UserWithoutPasswordSelect } from '../../users/constants/user.default-select';
import { AdminProfileDefaultSelect } from './admin-profile.default-select';
import { AdminProfileEntity } from '../entities/admin-profile.entity';

export const AdminProfileWithUserSelect: FindOptionsSelect<AdminProfileEntity> =
  {
    ...AdminProfileDefaultSelect,
    owner: UserWithoutPasswordSelect,
  };
