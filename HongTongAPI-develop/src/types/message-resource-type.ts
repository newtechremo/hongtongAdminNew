import { OrganizationQuotaEnum } from '../handler/organization-quota/enums/organization-quota.enum';
import { PermissionProfileAndAttendanceInfoType } from '../handler/documents/schemas/review-item.schema';
import { RiskAssessmentDocumentKindType } from '../handler/documents/schemas/risk-assessment-document.schema';
import { AnnouncementType } from '../handler/announcements/enum/announcement-type.enum';
import { SafetyEducationResourceKeyType } from '../handler/safety-educations/enum/safety-education-category.enum';

export type AllResourceType =
  | keyof typeof OrganizationQuotaEnum
  | PermissionProfileAndAttendanceInfoType
  | AnnouncementType
  | RiskAssessmentDocumentKindType
  | SafetyEducationResourceKeyType
  | 'emergencysirensschemas';
