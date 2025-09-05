import { ConfigService } from '@nestjs/config';
import { FilesService } from '../handler/files/files.service';
import { FileShareContractorPermissionProfilesService } from '../handler/file-share-contractor-permission-profiles/file-share-contractor-permission-profiles.service';
import { FileSharePartnerCompanyPermissionProfilesService } from '../handler/file-share-partner-company-permission-profiles/file-share-partner-company-permission-profiles.service';
import { FileShareTongPlacePermissionProfilesService } from '../handler/file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { ProfilesService } from '../handler/profiles/profiles.service';
import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { TongPlaceAttendanceInfosService } from '../handler/tong-place-attendance-infos/tong-place-attendance-infos.service';

export const filesProviders = [
  FilesService,
  ConfigService,
  FileShareContractorPermissionProfilesService,
  FileSharePartnerCompanyPermissionProfilesService,
  FileShareTongPlacePermissionProfilesService,
  ProfilesService,
  TongPlacePermissionProfilesService,
  TongPlaceAttendanceInfosService,
];
