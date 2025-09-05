import { FindOptionsSelect } from 'typeorm';
import { PartnerCompanyJoinToTongPlace } from '../entities/partner-company-join-to-tong-place.entity';

export const PartnerCompanyJoinToTongPlaceDefaultSelect: FindOptionsSelect<PartnerCompanyJoinToTongPlace> =
  {
    uuid: true,
    tongPlace: true,
    partnerCompany: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };

export const PartnerCompanyJoinToTongPlaceForCheckPermissionSelect: FindOptionsSelect<PartnerCompanyJoinToTongPlace> =
  {
    tongPlace: true,
    partnerCompany: true,
    deletedAt: true,
  };
