import { FindOptionsSelect } from 'typeorm';
import { ReferralCodeEntity } from '../entities/referral-code.entity';
import { ReferralCodeRegisterTongPlace } from '../entities/referral-code-register-tong-place.entity';
import { ReferralCodeRegisterContractor } from '../entities/referral-code-register-contractor.entity';

export const ReferralCodeDefaultSelect: FindOptionsSelect<ReferralCodeEntity> =
  {
    uuid: true,
    code: true,
    isDiscarded: true,
    isRegister: true,
    expiredAt: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    issuerUUID: true,
    ownerUUID: true,
  };
export const ReferralCodeExpiredSelect: FindOptionsSelect<ReferralCodeEntity> =
  {
    uuid: true,
    code: true,
    expiredAt: true,
    deletedAt: true,
  };

export const ReferralCodeRegisterTongPlaceDefaultSelect: FindOptionsSelect<ReferralCodeRegisterTongPlace> =
  {
    referralCodeUUID: true,
    tongPlaceUUID: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
export const ReferralCodeRegisterContractorDefaultSelect: FindOptionsSelect<ReferralCodeRegisterContractor> =
  {
    uuid: true,
    referralCodeUUID: true,
    contractorUUID: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
