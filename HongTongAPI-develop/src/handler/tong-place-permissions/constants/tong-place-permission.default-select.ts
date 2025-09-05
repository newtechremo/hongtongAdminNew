import { FindOptionsSelect } from 'typeorm';
import { TongPlacePermission } from '../entities/tong-place-permission.entity';

export const TongPlacePermissionDefaultSelect: FindOptionsSelect<TongPlacePermission> =
  {
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    state: true,
    role: true,
  };

export const TongPlacePermissionWithPKSelect: FindOptionsSelect<TongPlacePermission> =
  {
    ...TongPlacePermissionDefaultSelect,
    user: true,
    tongPlace: true,
  };

export const TongPlacePermissionTokenSelect: FindOptionsSelect<TongPlacePermission> =
  {
    role: true,
    tongPlace: {
      uuid: true,
    },
  };

export const TongPlacePermissionRoleCheckSelect: FindOptionsSelect<TongPlacePermission> =
  {
    uuid: true,
    role: true,
    user: true,
    state: true,
    tongPlace: true,
  };
