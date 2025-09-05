import {
  DATA_SOURCE,
  REFERRAL_CODES_REGISTER_CONTRACTOR_REPOSITORY,
  REFERRAL_CODES_REGISTER_TONG_PLACE_REPOSITORY,
  REFERRAL_CODES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { ReferralCodeEntity } from './entities/referral-code.entity';
import { ReferralCodeRegisterTongPlace } from './entities/referral-code-register-tong-place.entity';
import { ReferralCodeRegisterContractor } from './entities/referral-code-register-contractor.entity';

export const referralCodesProvider = {
  provide: REFERRAL_CODES_REPOSITORY,
  useFactory: (dataSource: DataSource) =>
    dataSource.getRepository(ReferralCodeEntity),
  inject: [DATA_SOURCE],
};
export const referralCodeRegisterTongPlaceProvider = {
  provide: REFERRAL_CODES_REGISTER_TONG_PLACE_REPOSITORY,
  useFactory: (dataSource: DataSource) =>
    dataSource.getRepository(ReferralCodeRegisterTongPlace),
  inject: [DATA_SOURCE],
};
export const referralCodeRegisterContractorProvider = {
  provide: REFERRAL_CODES_REGISTER_CONTRACTOR_REPOSITORY,
  useFactory: (dataSource: DataSource) =>
    dataSource.getRepository(ReferralCodeRegisterContractor),
  inject: [DATA_SOURCE],
};
