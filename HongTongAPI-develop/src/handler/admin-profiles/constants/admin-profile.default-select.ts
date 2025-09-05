import { FindOptionsSelect } from 'typeorm';
import { AdminProfileEntity } from '../entities/admin-profile.entity';

export const AdminProfileDefaultSelect: FindOptionsSelect<AdminProfileEntity> =
  {
    id: true,
    uuid: true,
    phone: true,
    locale: true,
    email: true,
    name: true,
    nationality: true,
    address: true,
    addressDetail: true,
    representativeIndustry: true,
    salesPartnerCompanyName: true,
    userUUID: true,
    isBlock: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
