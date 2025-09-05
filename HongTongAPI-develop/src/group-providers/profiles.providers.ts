import { ProfilesService } from '../handler/profiles/profiles.service';
import { ContractorPermissionProfilesService } from '../handler/contractor-permission-profiles/contractor-permission-profiles.service';
import { PartnerCompanyPermissionProfilesService } from '../handler/partner-company-permission-profiles/partner-company-permission-profiles.service';
import { TeamPermissionProfilesService } from '../handler/team-permission-profiles/team-permission-profiles.service';
import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { permissionsProviders } from './permissions.providers';
import { ConfigService } from '@nestjs/config';
import { FilesService } from '../handler/files/files.service';
import { FileShareContractorPermissionProfilesService } from '../handler/file-share-contractor-permission-profiles/file-share-contractor-permission-profiles.service';
import { FileSharePartnerCompanyPermissionProfilesService } from '../handler/file-share-partner-company-permission-profiles/file-share-partner-company-permission-profiles.service';
import { FileShareTongPlacePermissionProfilesService } from '../handler/file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';

export const profilesProviders = [
  ProfilesService,
  ...permissionsProviders,
  ContractorPermissionProfilesService,
  PartnerCompanyPermissionProfilesService,
  TeamPermissionProfilesService,
  TongPlacePermissionProfilesService,
  FilesService,
  ConfigService,
  FileShareContractorPermissionProfilesService,
  FileSharePartnerCompanyPermissionProfilesService,
  FileShareTongPlacePermissionProfilesService,
];
