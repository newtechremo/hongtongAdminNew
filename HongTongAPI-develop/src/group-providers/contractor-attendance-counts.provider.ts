import { AttendanceAccidentsService } from '../handler/attendance-accidents/attendance-accidents.service';
import { ContractorAttendanceCountsService } from '../handler/contractor-attendance-counts/contractor-attendance-counts.service';
import { ContractorsService } from '../handler/contractors/contractors.service';
import { CheckDocumentsService } from '../handler/documents/check-documents.service';
import { DocumentsService } from '../handler/documents/documents.service';
import { EmployeeFeedbackService } from '../handler/employee-feedback/employee-feedback.service';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { TongPlaceAttendanceCountsService } from '../handler/tong-place-attendance-counts/tong-place-attendance-counts.service';
import { TongPlacePermissionsService } from '../handler/tong-place-permissions/tong-place-permissions.service';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';

export const contractorAttendanceCountsProviders = [
  ContractorAttendanceCountsService,
  PartnerCompanyJoinToTongPlacesService,
  AttendanceAccidentsService,
  ContractorsService,
  TongPlacesService,
  TongPlacePermissionsService,
  TongPlaceAttendanceCountsService,
  CheckDocumentsService,
  DocumentsService,
  EmployeeFeedbackService,
];
