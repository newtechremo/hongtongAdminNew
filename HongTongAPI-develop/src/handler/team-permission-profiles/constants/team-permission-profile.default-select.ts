import { FindOptionsSelect } from 'typeorm';
import { TeamPermissionProfile } from '../entities/team-permission-profile.entity';

export const TeamPermissionProfileDefaultSelect: FindOptionsSelect<TeamPermissionProfile> =
  {
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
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
    emergencyContactRelation: true,
    emergencyContactPhone: true,
    bloodType: true,
    dailySmoking: true,
    weeklyDrinking: true,
    oneTimeAlcoholDrink: true,
    careerDisclosureStatus: true,
    profileImg: true,
    signature: true,
    userUUID: true,
    teamUUID: true,
  };
