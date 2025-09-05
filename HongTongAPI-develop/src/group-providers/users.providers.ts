import { UsersService } from '../handler/users/users.service';
import { redisProviders } from '../redis/redis.provider';
import { ProfilesService } from '../handler/profiles/profiles.service';
import { RedisService } from '../redis/redis.service';
import { ConfigService } from '@nestjs/config';
import { permissionsProviders } from './permissions.providers';
import { FileShareContractorPermissionProfilesService } from '../handler/file-share-contractor-permission-profiles/file-share-contractor-permission-profiles.service';
import { FileSharePartnerCompanyPermissionProfilesService } from '../handler/file-share-partner-company-permission-profiles/file-share-partner-company-permission-profiles.service';
import { FileShareTongPlacePermissionProfilesService } from '../handler/file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { AnnouncementsService } from '../handler/announcements/announcements.service';
import { AuthTemporaryAuthorizationCodeService } from '../handler/auth-temporary-authorization-code/auth-temporary-authorization-code.service';
import { ConsentLinksService } from '../handler/consent-links/consent-links.service';
import { AdminProfilesService } from '../handler/admin-profiles/admin-profiles.service';
import { referralCodesProviders } from './referral-codes.providers';

export const usersProviders = [
  UsersService,
  ...redisProviders,
  ...permissionsProviders,
  ...referralCodesProviders,
  ConsentLinksService,
  ProfilesService,
  RedisService,
  ConfigService,
  FileShareContractorPermissionProfilesService,
  FileSharePartnerCompanyPermissionProfilesService,
  FileShareTongPlacePermissionProfilesService,
  AnnouncementsService,
  AuthTemporaryAuthorizationCodeService,
  AdminProfilesService,
];
