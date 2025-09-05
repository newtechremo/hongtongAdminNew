import { FindOptionsSelect } from 'typeorm';
import { TeamPermission } from '../entities/team-permission.entity';

export const TeamPermissionDefaultSelect: FindOptionsSelect<TeamPermission> = {
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  state: true,
  role: true,
};

export const TeamPermissionWithPKSelect: FindOptionsSelect<TeamPermission> = {
  ...TeamPermissionDefaultSelect,
  user: true,
  team: true,
};

export const TeamPermissionTokenSelect: FindOptionsSelect<TeamPermission> = {
  role: true,
  team: {
    uuid: true,
  },
};
