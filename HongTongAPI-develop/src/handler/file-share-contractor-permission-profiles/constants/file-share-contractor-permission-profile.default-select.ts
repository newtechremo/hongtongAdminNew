import { FindOptionsSelect } from 'typeorm';
import { FileShareContractorPermissionProfile } from '../entities/file-share-contractor-permission-profile.entity';

export const FileShareContractorPermissionProfileDefaultSelect: FindOptionsSelect<FileShareContractorPermissionProfile> =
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

export const FileShareContractorPermissionProfileWithPKSelect: FindOptionsSelect<FileShareContractorPermissionProfile> =
  {
    ...FileShareContractorPermissionProfileDefaultSelect,
    fileUUID: true,
    contractorPermissionProfileUUID: true,
  };
