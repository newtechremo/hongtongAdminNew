import { AdminsService } from '../handler/admins/admins.service';
import { redisProviders } from '../redis/redis.provider';
import { ProfilesService } from '../handler/profiles/profiles.service';
import { RedisService } from '../redis/redis.service';
import { ConfigService } from '@nestjs/config';
import { permissionsProviders } from './permissions.providers';
import { FileShareContractorPermissionProfilesService } from '../handler/file-share-contractor-permission-profiles/file-share-contractor-permission-profiles.service';
import { FileSharePartnerCompanyPermissionProfilesService } from '../handler/file-share-partner-company-permission-profiles/file-share-partner-company-permission-profiles.service';
import { FileShareTongPlacePermissionProfilesService } from '../handler/file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { announcementsModelProvider } from '../handler/announcements/announcements-model.provider';
import { AnnouncementsService } from '../handler/announcements/announcements.service';
import { AuthTemporaryAuthorizationCodeService } from '../handler/auth-temporary-authorization-code/auth-temporary-authorization-code.service';
import { ConsentLinksService } from '../handler/consent-links/consent-links.service';
import { RiskCategoriesService } from '../handler/risk-categories/risk-categories.service';

export const adminsProviders = [
  AdminsService,
  ...redisProviders,
  ...permissionsProviders,
  ...announcementsModelProvider,
  ConsentLinksService,
  ProfilesService,
  RedisService,
  RiskCategoriesService,
  ConfigService,
  FileShareContractorPermissionProfilesService,
  FileSharePartnerCompanyPermissionProfilesService,
  FileShareTongPlacePermissionProfilesService,
  AnnouncementsService,
  AuthTemporaryAuthorizationCodeService,
];
