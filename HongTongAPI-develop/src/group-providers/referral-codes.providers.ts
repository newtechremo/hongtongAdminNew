import { ReferralCodesService } from '../handler/referral-codes/referral-codes.service';
import { ReferralCodesRegisterTongPlaceService } from '../handler/referral-codes/referral-codes-register-tong-place.service';
import { ReferralCodesRegisterContractorService } from '../handler/referral-codes/referral-codes-register-contractor.service';
import { AdminProfilesService } from '../handler/admin-profiles/admin-profiles.service';

export const referralCodesProviders = [
  ReferralCodesService,
  ReferralCodesRegisterTongPlaceService,
  ReferralCodesRegisterContractorService,
  AdminProfilesService,
];
