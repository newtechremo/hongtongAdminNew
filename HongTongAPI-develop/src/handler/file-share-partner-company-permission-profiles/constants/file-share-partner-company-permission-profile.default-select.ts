import { FindOptionsSelect } from 'typeorm';
import { FileSharePartnerCompanyPermissionProfile } from '../entities/file-share-partner-company-permission-profile.entity';

export const FileSharePartnerCompanyPermissionProfileDefaultSelect: FindOptionsSelect<FileSharePartnerCompanyPermissionProfile> =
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

export const FileSharePartnerCompanyPermissionProfileWithPKSelect: FindOptionsSelect<FileSharePartnerCompanyPermissionProfile> =
  {
    ...FileSharePartnerCompanyPermissionProfileDefaultSelect,
    fileUUID: true,
    partnerCompanyPermissionProfileUUID: true,
  };
