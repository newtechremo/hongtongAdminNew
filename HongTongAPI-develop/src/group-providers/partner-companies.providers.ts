import { ConfigService } from '@nestjs/config';
import { PartnerCompaniesService } from '../handler/partner-companies/partner-companies.service';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';
import { permissionsProviders } from './permissions.providers';
import { teamsProviders } from './teams.providers';
import { ProfilesService } from '../handler/profiles/profiles.service';

export const partnerCompaniesProviders = [
  PartnerCompaniesService,
  ...permissionsProviders,
  ...teamsProviders,
  ProfilesService,
  PartnerCompanyJoinToTongPlacesService,
  TongPlacesService,
  ConfigService,
];
