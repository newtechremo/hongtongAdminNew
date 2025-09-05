import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { permissionsProviders } from './permissions.providers';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { TongPlaceAttendancesService } from '../handler/tong-place-attendances/tong-place-attendances.service';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';
import { filesProviders } from './files.providers';
import { FileShareContractorPermissionProfilesService } from '../handler/file-share-contractor-permission-profiles/file-share-contractor-permission-profiles.service';
import { FileShareTongPlacePermissionProfilesService } from '../handler/file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { FileSharePartnerCompanyPermissionProfilesService } from '../handler/file-share-partner-company-permission-profiles/file-share-partner-company-permission-profiles.service';
import { TongPlaceAttendanceInfosService } from '../handler/tong-place-attendance-infos/tong-place-attendance-infos.service';
import { AgreementsService } from '../handler/agreements/agreements.service';
import { agreementTemplateKRProvider } from '../handler/agreements/agreement-template.provider';
import { ContractorsService } from '../handler/contractors/contractors.service';

export const tongPlacePermissionProfilesProviders = [
  TongPlacePermissionProfilesService,
  ...permissionsProviders,
  ...filesProviders,
  ...agreementTemplateKRProvider,
  PartnerCompanyJoinToTongPlacesService,
  TongPlacesService,
  TongPlaceAttendancesService,
  TongPlaceAttendanceInfosService,
  FileShareContractorPermissionProfilesService,
  FileSharePartnerCompanyPermissionProfilesService,
  FileShareTongPlacePermissionProfilesService,
  AgreementsService,
  ContractorsService,
];
