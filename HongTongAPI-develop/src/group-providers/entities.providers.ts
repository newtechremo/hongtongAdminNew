import { authTemporaryAuthorizationCodesProvider } from '../handler/auth-temporary-authorization-code/auth-temporary-authorization-code.provider';
import { usersProvider } from '../handler/users/users.provider';
import { profilesProvider } from '../handler/profiles/profiles.provider';
import { contractorPermissionsProvider } from '../handler/contractor-permissions/contractor-permissions.provider';
import { partnerCompanyPermissionsProvider } from '../handler/partner-company-permissions/partner-company-permissions.provider';
import { teamPermissionsProvider } from '../handler/team-permissions/team-permissions.provider';
import { tongPlacePermissionsProvider } from '../handler/tong-place-permissions/tong-place-permissions.provider';
import { contractorsProvider } from '../handler/contractors/contractors.provider';
import { contractorPermissionProfilesProvider } from '../handler/contractor-permission-profiles/contractor-permission-profiles.provider';
import { partnerCompaniesProvider } from '../handler/partner-companies/partner-companies.provider';
import { partnerCompanyPermissionProfilesProvider } from '../handler/partner-company-permission-profiles/partner-company-permission-profiles.provider';
import { tongPlacesProvider } from '../handler/tong-places/tong-places.provider';
import { tongPlacePermissionProfilesProvider } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.provider';
import { teamsProvider } from '../handler/teams/teams.provider';
import { teamPermissionProfilesProvider } from '../handler/team-permission-profiles/team-permission-profiles.provider';
import { jobTitlesProvider } from '../handler/job-titles/job-titles.provider';
import { fileShareContractorPermissionProfilesProvider } from '../handler/file-share-contractor-permission-profiles/file-share-contractor-permission-profiles.provider';
import { fileSharePartnerCompanyPermissionProfilesProvider } from '../handler/file-share-partner-company-permission-profiles/file-share-partner-company-permission-profiles.provider';
import { fileShareTongPlacePermissionProfilesProvider } from '../handler/file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.provider';
import { consentLinkProvider } from '../handler/consent-links/consent-link.provider';
import { agreementsProvider } from '../handler/agreements/agreements.provider';
import { fcmTransactionsProvider } from '../handler/emergency-sirens/fcm-transactions.provider';
import { teamDefaultTemplatesProvider } from '../handler/teams/team-default-templates.provider';
import { contractorTeamsProvider } from '../handler/contractor-teams/contractor-teams.provider';
import { partnerCompanyTeamsProvider } from '../handler/partner-company-teams/partner-company-teams.provider';
import { partnerCompanyJoinToTongPlaceProvider } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.provider';
import { tongPlaceTeamsProvider } from '../handler/tong-place-teams/tong-place-teams.provider';
import { contractorAttendancesProvider } from '../handler/contractor-attendances/contractor-attendances.provider';
import { contractorAttendanceInfosProvider } from '../handler/contractor-attendance-infos/contractor-attendance-infos.provider';
import { partnerCompanyAttendancesProvider } from '../handler/partner-company-attendances/partner-company-attendances.provider';
import { partnerCompanyAttendanceInfosProvider } from '../handler/partner-company-attendance-infos/partner-company-attendance-infos.provider';
import { tongPlaceAttendancesProvider } from '../handler/tong-place-attendances/tong-place-attendances.provider';
import { tongPlaceAttendanceInfosProvider } from '../handler/tong-place-attendance-infos/tong-place-attendance-infos.provider';
import { jobTitleDefaultTemplatesProvider } from '../handler/job-titles/job-title-default-templates.provider';
import { tongPlaceJobTitlesProvider } from '../handler/tong-place-job-titles/tong-place-job-titles.provider';
import { contractorJobTitlesProvider } from '../handler/contractor-job-titles/contractor-job-titles.provider';
import { createTongPlacesTransactionProvider } from '../handler/create-tong-places-transaction/create-tong-places-transaction.provider';
import { approvalItemsProvider } from '../handler/approval-items/approval-items.provider';
import { approvalLinesProvider } from '../handler/approval-lines/approval-lines.provider';
import { atomicQuotaProvider } from '../handler/atomic-quota/atomic-quota.provider';
import { subscribePlanAtomicQuotaProvider } from '../handler/subscribe-plan-atomic-quota/subscribe-plan-atomic-quota.provider';
import { attendanceAccidentsProvider } from '../handler/attendance-accidents/attendance-accidents.provider';
import { contractorAttendanceCountsProvider } from '../handler/contractor-attendance-counts/contractor-attendance-counts.provider';
import { partnerCompanyAttendanceCountsProvider } from '../handler/partner-company-attendance-counts/partner-company-attendance-counts.provider';
import { tongPlaceAttendanceCountsProvider } from '../handler/tong-place-attendance-counts/tong-place-attendance-counts.provider';
import { consortiumsProvider } from '../handler/consortiums/consortiums.provider';
import { documentsProvider } from '../handler/documents/documents.provider';
import { employeeFeedbackProvider } from '../handler/employee-feedback/employee-feedback.provider';
import {
  safetyEducationMetaDataRepoProvider,
  safetyEducationMetaDataTemplateProvider,
} from '../handler/safety-educations/safety-education-meta-data-model.provider';
import {
  riskContractorCategoriesProvider,
  riskMetaCategoriesProvider,
  riskTongPlaceCategoriesProvider,
} from '../handler/risk-categories/risk-categories.provider';
import { riskCategoriesDefaultTemplatesProvider } from '../handler/risk-categories/risk-categories-default-templates.provider';
import { nationalHolidaysProvider } from '../handler/national-holidays/national-holidays.provider';
import { filesProvider } from '../handler/files/files.provider';
import { emergencySirensSettingProvider } from '../handler/emergency-sirens/emergency-sirens-setting.provider';
import { serviceQuotaProvider } from '../handler/service-quota/service-quota.provider';
import { organizationQuotaProvider } from '../handler/organization-quota/organization-quota.provider';
import { paymentMethodProvider } from '../handler/payment-method/payment-method.provider';
import { paymentsProvider } from '../handler/payments/payments.provider';
import {
  referralCodeRegisterContractorProvider,
  referralCodeRegisterTongPlaceProvider,
  referralCodesProvider,
} from '../handler/referral-codes/referral-codes.provider';
import { statusProvider } from '../handler/status/status.provider';
import { subscribePlanProvider } from '../handler/subscribe-plans/subscribe-plan.provider';
import { teamAttendanceCountsProvider } from '../handler/team-attendance-counts/team-attendance-counts.provider';
import { teamAttendancesProvider } from '../handler/team-attendances/team-attendances.provider';
import { adminProfilesProvider } from '../handler/admin-profiles/admin-profiles.provider';
import { tongPlaceApproveProvider } from '../handler/tong-place-approve/tong-place-approve.provider';

export const entitiesProviders = [
  ...authTemporaryAuthorizationCodesProvider,
  ...usersProvider,
  ...profilesProvider,
  ...contractorsProvider,
  ...contractorPermissionsProvider,
  ...contractorPermissionProfilesProvider,
  ...contractorTeamsProvider,
  ...contractorAttendancesProvider,
  ...contractorAttendanceInfosProvider,
  ...contractorAttendanceCountsProvider,
  ...contractorJobTitlesProvider,
  ...fileShareContractorPermissionProfilesProvider,
  ...partnerCompaniesProvider,
  ...partnerCompanyPermissionsProvider,
  ...partnerCompanyPermissionProfilesProvider,
  ...partnerCompanyAttendancesProvider,
  ...partnerCompanyAttendanceInfosProvider,
  ...partnerCompanyAttendanceCountsProvider,
  ...partnerCompanyTeamsProvider,
  ...partnerCompanyJoinToTongPlaceProvider,
  ...fileSharePartnerCompanyPermissionProfilesProvider,
  ...tongPlacesProvider,
  ...tongPlacePermissionsProvider,
  ...tongPlacePermissionProfilesProvider,
  ...tongPlaceAttendancesProvider,
  ...tongPlaceAttendanceInfosProvider,
  ...tongPlaceAttendanceCountsProvider,
  ...tongPlaceTeamsProvider,
  ...tongPlaceJobTitlesProvider,
  ...fileShareTongPlacePermissionProfilesProvider,
  ...teamsProvider,
  ...teamPermissionsProvider,
  ...teamPermissionProfilesProvider,
  ...teamAttendancesProvider,
  ...teamAttendanceCountsProvider,
  ...teamDefaultTemplatesProvider,
  ...jobTitlesProvider,
  ...jobTitleDefaultTemplatesProvider,
  ...consentLinkProvider,
  ...agreementsProvider,
  ...createTongPlacesTransactionProvider,
  ...approvalLinesProvider,
  ...approvalItemsProvider,
  ...attendanceAccidentsProvider,
  ...authTemporaryAuthorizationCodesProvider,
  ...consortiumsProvider,
  ...documentsProvider,
  ...employeeFeedbackProvider,
  ...riskMetaCategoriesProvider,
  ...riskContractorCategoriesProvider,
  ...riskTongPlaceCategoriesProvider,
  ...riskCategoriesDefaultTemplatesProvider,
  ...nationalHolidaysProvider,
  ...filesProvider,
  ...emergencySirensSettingProvider,
  ...statusProvider,
  fcmTransactionsProvider,
  atomicQuotaProvider,
  subscribePlanAtomicQuotaProvider,
  serviceQuotaProvider,
  organizationQuotaProvider,
  safetyEducationMetaDataTemplateProvider,
  safetyEducationMetaDataRepoProvider,
  paymentMethodProvider,
  paymentsProvider,
  referralCodesProvider,
  subscribePlanProvider,
  adminProfilesProvider,
  referralCodeRegisterTongPlaceProvider,
  referralCodeRegisterContractorProvider,
  tongPlaceApproveProvider,
];
