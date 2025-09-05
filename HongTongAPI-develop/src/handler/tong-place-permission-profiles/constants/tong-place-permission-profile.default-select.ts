import { FindOptionsSelect } from 'typeorm';
import { TongPlacePermissionProfile } from '../entities/tong-place-permission-profile.entity';

export const TongPlacePermissionProfileDefaultSelect: FindOptionsSelect<TongPlacePermissionProfile> =
  {
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    contractorUUID: true,
    partnerCompanyUUID: true,
    state: true,
    affiliation: true,
    phone: true,
    locale: true,
    name: true,
    birthDay: true,
    gender: true,
    nationality: true,
    address: true,
    addressDetail: true,
    representativeIndustry: true,
    career: true,
    emergencyContactName: true,
    emergencyContactGender: true,
    emergencyContactRelation: true,
    emergencyContactPhone: true,
    emergencyContactLocale: true,
    bloodType: true,
    dailySmoking: true,
    weeklyDrinking: true,
    oneTimeAlcoholDrink: true,
    careerDisclosureStatus: true,
    highestBloodPressure: true,
    lowestBloodPressure: true,
    underlyingDiseases: true,
    profileImg: true,
    profileImg_thumbnail: true,
    signature: true,
    signature_thumbnail: true,
    userUUID: true,
    tongPlaceUUID: true,
  };

export const TongPlacePermissionProfileCheckPermissionSelect: FindOptionsSelect<TongPlacePermissionProfile> =
  {
    uuid: true,
    contractorUUID: true,
    partnerCompanyUUID: true,
    user: true,
    deletedAt: true,
  };
