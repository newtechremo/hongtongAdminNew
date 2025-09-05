import { CreateTongPlacesTransactionService } from '../handler/create-tong-places-transaction/create-tong-places-transaction.service';
import { ConfigService } from '@nestjs/config';
import { ContractorsService } from '../handler/contractors/contractors.service';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';
import { permissionsProviders } from './permissions.providers';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { ProfilesService } from '../handler/profiles/profiles.service';
import { referralCodesProviders } from './referral-codes.providers';

export const createTongPlacesTransactionProviders = [
  ...permissionsProviders,
  ...referralCodesProviders,
  ConfigService,
  CreateTongPlacesTransactionService,
  ContractorsService,
  TongPlacesService,
  PartnerCompanyJoinToTongPlacesService,
  ProfilesService,
];
