import { ApprovalItemsService } from '../handler/approval-items/approval-items.service';
import { ApprovalLinesService } from '../handler/approval-lines/approval-lines.service';
import { ContractorsService } from '../handler/contractors/contractors.service';
import { PartnerCompaniesService } from '../handler/partner-companies/partner-companies.service';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { partnerCompanyJoinToTongPlacesProviders } from './partner-company-join-to-tong-places.providers';
import { permissionsProviders } from './permissions.providers';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';

export const approvalLinesProviders = [
  ...partnerCompanyJoinToTongPlacesProviders,
  ...permissionsProviders,
  ApprovalLinesService,
  ApprovalItemsService,
  ContractorsService,
  PartnerCompaniesService,
  PartnerCompanyJoinToTongPlacesService,
  TongPlacesService,
  TongPlacePermissionProfilesService,
];
