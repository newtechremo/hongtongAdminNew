import { FindOptionsSelect } from 'typeorm';
import { ReferralCodeEntity } from '../entities/referral-code.entity';
import {
  ReferralCodeDefaultSelect,
  ReferralCodeRegisterContractorDefaultSelect,
  ReferralCodeRegisterTongPlaceDefaultSelect,
} from './referral-code.default-select';
import { UserWithoutPasswordSelect } from '../../users/constants/user.default-select';
import { ReferralCodeRegisterTongPlace } from '../entities/referral-code-register-tong-place.entity';
import { ReferralCodeRegisterContractor } from '../entities/referral-code-register-contractor.entity';
import { TongPlaceWithOwnerAndProfileSelect } from '../../tong-places/constants/tong-place.relation-select';
import { ContractorWithOwnerWithProfileSelect } from '../../contractors/constants/contractor.relation-select';

export const ReferralCodeAllRelationSelect: FindOptionsSelect<ReferralCodeEntity> =
  {
    ...ReferralCodeDefaultSelect,
    issuer: UserWithoutPasswordSelect,
    owner: UserWithoutPasswordSelect,
    registerTongPlaceList: true,
    registerContractorList: true,
  };

export const ReferralCodeIssuerRelationSelect: FindOptionsSelect<ReferralCodeEntity> =
  {
    ...ReferralCodeDefaultSelect,
    issuer: UserWithoutPasswordSelect,
  };
export const ReferralCodeTongPlaceRelationSelect: FindOptionsSelect<ReferralCodeEntity> =
  {
    ...ReferralCodeDefaultSelect,
    registerTongPlaceList: true,
  };
export const ReferralCodeContractorRelationSelect: FindOptionsSelect<ReferralCodeEntity> =
  {
    ...ReferralCodeDefaultSelect,
    registerContractorList: true,
  };

export const ReferralCodeRegisterTongPlaceRelationSelect: FindOptionsSelect<ReferralCodeRegisterTongPlace> =
  {
    ...ReferralCodeRegisterTongPlaceDefaultSelect,
    referralCode: ReferralCodeDefaultSelect,
    tongPlace: TongPlaceWithOwnerAndProfileSelect,
  };
export const ReferralCodeRegisterContractorRelationSelect: FindOptionsSelect<ReferralCodeRegisterContractor> =
  {
    ...ReferralCodeRegisterContractorDefaultSelect,
    referralCode: ReferralCodeDefaultSelect,
    contractor: ContractorWithOwnerWithProfileSelect,
  };
