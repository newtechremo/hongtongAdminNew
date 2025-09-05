import { announcementsModelProvider } from '../handler/announcements/announcements-model.provider';
import { contractorModelProvider } from '../handler/contractors/contractors-model.provider';
import { partnerCompanyModelProvider } from '../handler/partner-companies/partner-company-model.provider';
import { tongPlacesModelProvider } from '../handler/tong-places/tong-places-model.provider';
import { approvalItemsModelProvider } from '../handler/approval-items/approval-items-model.provider';
import { approvalLinesModelProvider } from '../handler/approval-lines/approval-lines-model.provider';
import { fcmDeviceGroupModelProvider } from '../handler/emergency-sirens/fcm-device-group-model.provider';
import { checkDocumentsProvider } from '../handler/documents/check-documents.provider';
import { riskAssessmentDocumentModelProvider } from '../handler/documents/risk-assessment-document-model.provider';
import { safetyEducationMetaDataModelProvider } from '../handler/safety-educations/safety-education-meta-data-model.provider';
import { emergencySirensModelProvider } from '../handler/emergency-sirens/emergency-sirens-model.provider';

export const modelsProviders = [
  contractorModelProvider,
  partnerCompanyModelProvider,
  tongPlacesModelProvider,
  approvalItemsModelProvider,
  approvalLinesModelProvider,
  ...announcementsModelProvider,
  ...fcmDeviceGroupModelProvider,
  ...checkDocumentsProvider,
  ...riskAssessmentDocumentModelProvider,
  ...safetyEducationMetaDataModelProvider,
  ...emergencySirensModelProvider,
];
