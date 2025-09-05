import { FindOptionsSelect } from 'typeorm';
import { FileShareTongPlacePermissionProfile } from '../entities/file-share-tong-place-permission-profile.entity';

export const FileShareTongPlacePermissionProfileDefaultSelect: FindOptionsSelect<FileShareTongPlacePermissionProfile> =
  {
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    type: true,
    name: true,
    url: true,
    thumbnail_url: true,
    userUUID: true,
  };

export const FileShareTongPlacePermissionProfileWithPKSelect: FindOptionsSelect<FileShareTongPlacePermissionProfile> =
  {
    ...FileShareTongPlacePermissionProfileDefaultSelect,
    fileUUID: true,
    tongPlacePermissionProfileUUID: true,
  };
