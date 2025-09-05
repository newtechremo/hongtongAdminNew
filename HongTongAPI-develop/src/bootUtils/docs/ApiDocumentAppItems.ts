import { APIPathComponentMapItemType } from '../../types/docs/docs-types';

const s3CognitoApiPlain: APIPathComponentMapItemType = {
  '/v1/{type}/access-tokens/cognito': {
    path: '/v1/{type}/access-tokens/cognito',
    web: 's3GetCognito',
  },
};
const statusApiPlain: APIPathComponentMapItemType = {
  '/v1/status/normal-announcements': {
    path: '/v1/status/normal-announcements',
    web: 'SelectPermission',
  },
};
const authTemporaryAuthorizationCodesApiPlain: APIPathComponentMapItemType = {
  '/v1/auth-temporary-authorization-code/request-code/{purpose}': {
    path: '/v1/auth-temporary-authorization-code/request-code/{purpose}',
    app: 'CertiNumber',
    web: 'registerFolder',
  },
  '/v1/auth-temporary-authorization-code/certificate/{purpose}': {
    path: '/v1/auth-temporary-authorization-code/certificate/{purpose}',
    app: 'CertiNumber',
    web: 'registerFolder',
  },
};
const usersApiPlain: APIPathComponentMapItemType = {
  '/v1/users/create-temporary-access-token': {
    path: '/v1/users/create-temporary-access-token',
    app: 'Signature',
    web: 'Register',
  },
  '/v1/users/create-account': {
    path: '/v1/users/create-account',
    app: 'CertiNumber',
    web: 'registerFolder',
  },
  '/v1/users/set-password': {
    path: '/v1/users/set-password',
    app: 'Password',
    web: 'Register',
  },
  '/v1/users/profile-initialize': {
    path: '/v1/users/profile-initialize',
    app: 'Info',
    web: 'Register',
  },
  '/v1/users/terms-of-service-agreement': {
    path: '/v1/users/terms-of-service-agreement',
    app: 'AgreementFolder, OLD_Agree',
    web: 'Register',
  },
  '/v1/users/signature-initialize': {
    path: '/v1/users/signature-initialize',
    app: 'Signature',
    web: 'Register',
  },
  '/v1/users/sign-in': {
    path: '/v1/users/sign-in',
    app: 'Login',
    web: 'Login, Register',
  },
  '/v1/users/reset-password': {
    path: '/v1/users/reset-password',
    app: 'Password',
    web: 'contractorManagementFolder, siteManagementFolder, Login, MyPage, ResetPassword',
  },
  '/v1/users': {
    path: '/v1/users',
    app: 'MyInfoList',
    web: 'MyPage',
  },
  '/v1/users/recover': {
    path: '/v1/users/recover',
    app: 'Login',
    web: 'Main',
  },
  '/v1/users/refresh-access-token': {
    path: '/v1/users/refresh-access-token',
    app: 'Main',
  },
  '/v1/users/create-short-url': {
    path: '/v1/users/create-short-url',
    web: 'workerListFolder',
  },
  '/v1/users/create-short-url-group': {
    path: '/v1/users/create-short-url-group',
    web: 'workerListFolder',
  },
};
const profilesApiPlain: APIPathComponentMapItemType = {
  '/v1/profiles': {
    path: '/v1/profiles',
    app: 'DefaultProfileFolder, RegisterDoc, Signature',
    web: 'MyPage',
  },
  '/v1/profiles/remove-profile-img': {
    path: '/v1/profiles/remove-profile-img',
    web: 'MyPage',
  },
  '/v1/profiles/basic-safety-and-health-training-certificate': {
    path: '/v1/profiles/basic-safety-and-health-training-certificate',
    app: 'RegisterDoc',
  },
  '/v1/profiles/remove-basic-safety-and-health-training-certificate/{userUUID}':
    {
      path: '/v1/profiles/remove-basic-safety-and-health-training-certificate/{userUUID}',
      app: 'RegisterDoc',
    },
  '/v1/profiles/me': {
    path: '/v1/profiles/me',
    app: 'DefaultProfileFolder, RegisterDoc',
    web: 'MyPage',
  },
  '/v1/profiles/file-share-other-file-into-tong-place': {
    path: '/v1/profiles/file-share-other-file-into-tong-place',
    app: 'RegisterDoc',
  },
};
const contractorsApiPlain: APIPathComponentMapItemType = {
  '/v1/contractors/infos': {
    path: '/v1/contractors/infos',
    web: 'workerListFolder, SelectPermission',
  },
  '/v1/contractors/logo-img/{contractorUUID}': {
    path: '/v1/contractors/logo-img/{contractorUUID}',
    web: 'contractorManagementFolder',
  },
  '/v1/contractors/update-infos': {
    path: '/v1/contractors/update-infos',
    web: 'contractorManagementFolder',
  },
  '/v1/contractors/search-tong-place/{contractorUUID}': {
    path: '/v1/contractors/search-tong-place/{contractorUUID}',
    app: 'MakeSite, commonFolder',
    web: 'contractorManagementFolder, partnerManagementFolder, mainFolder, tbmFolder, viewSiteListFolder, Main, SelectPermission',
  },
  '/v1/contractors/owner-and-co-owner/{contractorUUID}': {
    path: '/v1/contractors/owner-and-co-owner/{contractorUUID}',
    web: 'contractorManagementFolder, riskAssessmentFolder',
  },
  '/v1/contractors/owner-and-co-owner/{contractorUUID}/search': {
    path: '/v1/contractors/owner-and-co-owner/{contractorUUID}/search',
    web: 'riskAssessmentFolder',
  },
  '/v1/contractors/owner-and-co-owner/{contractorUUID}/users/{userUUID}': {
    path: '/v1/contractors/owner-and-co-owner/{contractorUUID}/users/{userUUID}',
    web: 'contractorManagementFolder, riskAssessmentFolder',
  },
  '/v1/contractors/owner-and-co-owner/participants/{userUUID}/tong-places/{contractorUUID}':
    {
      path: '/v1/contractors/owner-and-co-owner/participants/{userUUID}/tong-places/{contractorUUID}',
      web: 'contractorManagementFolder',
    },
  '/v1/contractors/{contractorUUID}/participants': {
    path: '/v1/contractors/{contractorUUID}/participants',
    web: 'commonFolder, siteManagementFolder, ConstructionOperationsManager',
  },
};
const contractorAttendancesApiPlain: APIPathComponentMapItemType = {
  '/v1/contractor-attendances/attendance-details/{tongPlaceUUID}': {
    path: '/v1/contractor-attendances/attendance-details/{tongPlaceUUID}',
    app: 'CheckParticipantDetail, WorkOutPowerDetailDay',
    web: 'commuteManagementFolder',
  },
  '/v1/contractor-attendances/approve-attendance/{purpose}': {
    path: '/v1/contractor-attendances/approve-attendance/{purpose}',
    app: 'CheckParticipantDetail',
    web: 'commuteManagementFolder',
  },
};
const contractorAttendanceCountsApiPlain: APIPathComponentMapItemType = {
  '/v1/contractor-attendance-counts/{tongPlaceUUID}/{contractorUUID}': {
    path: '/v1/contractor-attendance-counts/{tongPlaceUUID}/{contractorUUID}',
    app: 'WorkOutPowerDetailMonth',
    web: 'commuteManagementFolder',
  },
};
const contractorAttendanceInfosApiPlain: APIPathComponentMapItemType = {
  '/v1/contractor-attendance-infos/{tongPlaceUUID}': {
    path: '/v1/contractor-attendance-infos/{tongPlaceUUID}',
    web: 'commuteManagementFolder',
  },
};
const contractorPermissionsApiPlain: APIPathComponentMapItemType = {
  '/v1/contractor-permissions/manage/{contractorUUID}': {
    path: '/v1/contractor-permissions/manage/{contractorUUID}',
    web: 'commonFolder, contractorManagementFolder, ConstructionOperationsManager',
  },
};
const partnerCompaniesApiPlain: APIPathComponentMapItemType = {
  '/v1/partner-companies': {
    path: '/v1/partner-companies',
    app: 'AttendApply, MyWork',
    web: 'partnerStatusFolder, searchSiteFolder',
  },
  '/v1/partner-companies/infos': {
    path: '/v1/partner-companies/infos',
    web: 'workerListFolder',
  },
  '/v1/partner-companies/partnerCompany/{partnerCompanyUUID}/name': {
    path: '/v1/partner-companies/partnerCompany/{partnerCompanyUUID}/name',
    web: 'siteManagementFolder',
  },
  '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}': {
    path: '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}',
    web: 'commonFolder, contractorManagementFolder, partnerManagementFolder, mainFolder, tbmFolder, viewSiteListFolder, Main, SelectPermission',
  },
  '/v1/partner-companies/soft/{partnerCompanyUUID}': {
    path: '/v1/partner-companies/soft/{partnerCompanyUUID}',
    web: 'siteManagementFolder',
  },
  '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}': {
    path: '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}',
    web: 'riskAssessmentFolder, siteManagementFolder',
  },
  '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}/search': {
    path: '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}/search',
    web: 'riskAssessmentFolder',
  },
  '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}/users/{userUUID}':
    {
      path: '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}/users/{userUUID}',
      web: 'riskAssessmentFolder, siteManagementFolder',
    },
  '/v1/partner-companies/{partnerCompanyUUID}/participants': {
    path: '/v1/partner-companies/{partnerCompanyUUID}/participants',
    web: 'commonFolder, siteManagementFolder, ConstructionOperationsManager',
  },
};
const partnerCompanyAttendancesApiPlain: APIPathComponentMapItemType = {
  '/v1/partner-company-attendances/attendance-details/{tongPlaceUUID}': {
    path: '/v1/partner-company-attendances/attendance-details/{tongPlaceUUID}',
    app: 'CheckParticipantDetail, WorkOutPowerDetailDay',
    web: 'commuteManagementFolder',
  },
  '/v1/partner-company-attendances/approve-attendance/{purpose}': {
    path: '/v1/partner-company-attendances/approve-attendance/{purpose}',
    app: 'CheckParticipantDetail',
    web: 'commuteManagementFolder',
  },
  '/v1/partner-company-attendances/change-role/{role}': {
    path: '/v1/partner-company-attendances/change-role/{role}',
    app: 'CheckParticipantDetail',
    web: 'commuteManagementFolder',
  },
};
const partnerCompanyAttendanceCountsApiPlain: APIPathComponentMapItemType = {
  '/v1/partner-company-attendance-counts/{tongPlaceUUID}/{partnerCompanyUUID}':
    {
      path: '/v1/partner-company-attendance-counts/{tongPlaceUUID}/{partnerCompanyUUID}',
      app: 'WorkOutPowerDetailMonth',
      web: 'commuteManagementFolder',
    },
};
const partnerCompanyAttendanceInfosApiPlain: APIPathComponentMapItemType = {
  '/v1/partner-company-attendance-infos/{tongPlaceUUID}': {
    path: '/v1/partner-company-attendance-infos/{tongPlaceUUID}',
    web: 'commuteManagementFolder',
  },
};
const partnerCompanyPermissionsApiPlain: APIPathComponentMapItemType = {
  '/v1/partner-company-permissions/manage/{partnerCompanyUUID}': {
    path: '/v1/partner-company-permissions/manage/{partnerCompanyUUID}',
    web: 'commonFolder, siteManagementFolder',
  },
};
const createTongPlaceTransactionsApiPlain: APIPathComponentMapItemType = {
  '/v1/create-tong-places-transactions/contractor/find-count': {
    path: '/v1/create-tong-places-transactions/contractor/find-count',
    web: 'Main',
  },
  '/v1/create-tong-places-transactions/contractor/search': {
    path: '/v1/create-tong-places-transactions/contractor/search',
    web: 'mainFolder, viewSiteListFolder',
  },
  '/v1/create-tong-places-transactions/contractor/tong-places/allow-states': {
    path: '/v1/create-tong-places-transactions/contractor/tong-places/allow-states',
    web: 'viewSiteListFolder',
  },
  '/v1/create-tong-places-transactions/user/search': {
    path: '/v1/create-tong-places-transactions/user/search',
    web: 'Login, SelectPermission',
  },
};
const tongPlacesApiPlain: APIPathComponentMapItemType = {
  '/v1/tong-places': {
    path: '/v1/tong-places',
    app: 'MakeSite',
  },
  '/v1/tong-places/create-tong-place-transaction': {
    path: '/v1/tong-places/create-tong-place-transaction',
    web: 'commonFolder, searchSiteFolder, viewSiteListFolder, Login, Main, SelectPermission',
  },
  '/v1/tong-places/register-initialization/contractors/{resourceUUID}/job-type/{jobType}':
    {
      path: '/v1/tong-places/register-initialization/contractors/{resourceUUID}/job-type/{jobType}',
      web: 'commonFolder',
    },
  '/v1/tong-places/register-initialization/tong-places/{resourceUUID}/job-type/{jobType}':
    {
      path: '/v1/tong-places/register-initialization/tong-places/{resourceUUID}/job-type/{jobType}',
      web: 'commonFolder',
    },
  '/v1/tong-places/existing-contractor': {
    path: '/v1/tong-places/existing-contractor',
    web: 'searchSiteFolder',
  },
  '/v1/tong-places/business-number-duplicate-check': {
    path: '/v1/tong-places/business-number-duplicate-check',
    app: 'MakeSite, MyWork',
    web: 'commonFolder, partnerStatusFolder, searchSiteFolder',
  },
  '/v1/tong-places/tong-place-number-duplicate-check': {
    path: '/v1/tong-places/tong-place-number-duplicate-check',
    app: 'MakeSite',
    web: 'commonFolder, siteManagementFolder',
  },
  '/v1/tong-places/order/{tongPlaceUUID}/subscribe-plans/{subscribePlanUUID}': {
    path: '/v1/tong-places/order/{tongPlaceUUID}/subscribe-plans/{subscribePlanUUID}',
    web: 'paymentManagementFolder',
  },
  '/v1/tong-places/search-with-contractor': {
    path: '/v1/tong-places/search-with-contractor',
    app: 'FindSite',
    web: 'SearchSite',
  },
  '/v1/tong-places/find-one/{tongPlaceUUID}': {
    path: '/v1/tong-places/find-one/{tongPlaceUUID}',
    app: 'MyWorkDetail',
    web: 'announcementsFolder, contractorManagementFolder, riskAssessmentFolder, safetyEducationManagementFolder, siteManagementFolder, tbmFolder',
  },
  '/v1/tong-places/find-one-with-payment-method/{tongPlaceUUID}': {
    path: '/v1/tong-places/find-one-with-payment-method/{tongPlaceUUID}',
    web: 'paymentManagementFolder, Main',
  },
  '/v1/tong-places/manage/{tongPlaceUUID}/info': {
    path: '/v1/tong-places/manage/{tongPlaceUUID}/info',
    web: 'siteManagementFolder, workerManagementFolder',
  },
  '/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}': {
    path: '/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}',
    web: 'riskAssessmentFolder, siteManagementFolder',
  },
  '/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}/search': {
    path: '/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}/search',
    web: 'riskAssessmentFolder',
  },
  '/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}/users/{userUUID}': {
    path: '/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}/users/{userUUID}',
    web: 'siteManagementFolder',
  },
  '/v1/tong-places/accessible-with-infos/all': {
    path: '/v1/tong-places/accessible-with-infos/all',
    app: 'AttendApply, Main, RegisterDoc',
    web: 'commonFolder, Login, SearchSite, SettingSite',
  },
  '/v1/tong-places/{tongPlaceUUID}/participants': {
    path: '/v1/tong-places/{tongPlaceUUID}/participants',
    web: 'commonFolder, siteManagementFolder, ConstructionOperationsManager',
  },
};
const tongPlaceAttendancesApiPlain: APIPathComponentMapItemType = {
  '/v1/tong-place-attendances': {
    path: '/v1/tong-place-attendances',
    app: 'AttendApply, Signature',
    web: 'searchSiteFolder',
  },
  '/v1/tong-place-attendances/with-latest-attendance-history': {
    path: '/v1/tong-place-attendances/with-latest-attendance-history',
    app: 'Main, SiteList',
  },
  '/v1/tong-place-attendances/qr-attendance': {
    path: '/v1/tong-place-attendances/qr-attendance',
    app: 'QRCodeScanner',
  },
  '/v1/tong-place-attendances/search-contractor': {
    path: '/v1/tong-place-attendances/search-contractor',
    web: 'announcementsFolder, riskAssessmentFolder, siteManagementFolder, workerListFolder',
  },
  '/v1/tong-place-attendances/search-contractor-job-title': {
    path: '/v1/tong-place-attendances/search-contractor-job-title',
    app: 'PlaceProfileFolder, AttendApply',
    web: 'contractorManagementFolder, siteManagementFolder, workerListFolder, SearchSite',
  },
  '/v1/tong-place-attendances/search-partner-company': {
    path: '/v1/tong-place-attendances/search-partner-company',
    app: 'AttendApply, CheckParticipant',
    web: 'partnerManagementFolder, riskAssessmentFolder, searchSiteFolder, siteManagementFolder, workerListFolder',
  },
  '/v1/tong-place-attendances/search-tong-place-job-title': {
    path: '/v1/tong-place-attendances/search-tong-place-job-title',
    app: 'PlaceProfileFolder, AttendApply',
  },
  '/v1/tong-place-attendances/leave-work': {
    path: '/v1/tong-place-attendances/leave-work',
    app: 'WorkOutDetail',
  },
  '/v1/tong-place-attendances/attendance-details/{tongPlaceUUID}': {
    path: '/v1/tong-place-attendances/attendance-details/{tongPlaceUUID}',
    web: 'commuteManagementFolder',
  },
  '/v1/tong-place-attendances/approve-attendance/{purpose}': {
    path: '/v1/tong-place-attendances/approve-attendance/{purpose}',
    web: 'commuteManagementFolder',
  },
  '/v1/tong-place-attendances/user-attendance-list': {
    path: '/v1/tong-place-attendances/user-attendance-list',
    app: 'Detail, WorkOut',
  },
  '/v1/tong-place-attendances/affiliation-change-attendance/{beforeTongPlaceUUID}':
    {
      path: '/v1/tong-place-attendances/affiliation-change-attendance/{beforeTongPlaceUUID}',
      app: 'AttendApply',
    },
};
const tongPlaceAttendanceCountsApiPlain: APIPathComponentMapItemType = {
  '/v1/tong-place-attendance-counts/{tongPlaceUUID}': {
    path: '/v1/tong-place-attendance-counts/{tongPlaceUUID}',
    app: 'WorkOutPowerDetailMonth',
    web: 'commuteManagementFolder',
  },
};
const tongPlaceAttendanceInfosApiPlain: APIPathComponentMapItemType = {
  '/v1/tong-place-attendance-infos/{tongPlaceUUID}': {
    path: '/v1/tong-place-attendance-infos/{tongPlaceUUID}',
    web: 'commuteManagementFolder',
  },
};
const tongPlacePermissionsApiPlain: APIPathComponentMapItemType = {
  '/v1/tong-place-permissions/manage/{tongPlaceUUID}': {
    path: '/v1/tong-place-permissions/manage/{tongPlaceUUID}',
    web: 'commonFolder, contractorManagementFolder, siteManagementFolder',
  },
};
const tongPlacePermissionProfilesApiPlain: APIPathComponentMapItemType = {
  '/v1/tong-place-permission-profiles/search/workers': {
    path: '/v1/tong-place-permission-profiles/search/workers',
    web: 'workerManagementFolder, workerListFolder',
  },
  '/v1/tong-place-permission-profiles/search/workers-with-files': {
    path: '/v1/tong-place-permission-profiles/search/workers-with-files',
    web: 'workerManagementFolder',
  },
  '/v1/tong-place-permission-profiles/get-user-permission-profile': {
    path: '/v1/tong-place-permission-profiles/get-user-permission-profile',
    app: 'EmployeeRegisterDocFolder, PlaceProfileFolder',
    web: 'workerManagementFolder',
  },
  '/v1/tong-place-permission-profiles/{tongPlacePermissionProfileUUID}': {
    path: '/v1/tong-place-permission-profiles/{tongPlacePermissionProfileUUID}',
    app: 'PlaceProfileFolder',
    web: 'workerManagementFolder',
  },
  '/v1/tong-place-permission-profiles/agreement-form': {
    path: '/v1/tong-place-permission-profiles/agreement-form',
    app: 'EmployeeRegisterDocDetailFolder, EmployeeRegisterDocDetail',
  },
  '/v1/tong-place-permission-profiles/tong-place-file/{tongPlacePermissionProfileUUID}':
    {
      path: '/v1/tong-place-permission-profiles/tong-place-file/{tongPlacePermissionProfileUUID}',
      app: 'EmployeeRegisterDocDetailFolder',
    },
  '/v1/tong-place-permission-profiles/agreement/{fileUUID}': {
    path: '/v1/tong-place-permission-profiles/agreement/{fileUUID}',
    web: 'workerManagementFolder',
  },
};
const teamsApiPlain: APIPathComponentMapItemType = {
  '/v1/team/contractor-team': {
    path: '/v1/team/contractor-team',
    web: 'contractorManagementFolder',
  },
  '/v1/team/search-contractor-team': {
    path: '/v1/team/search-contractor-team',
    app: 'PlaceProfileFolder, AttendApply',
    web: 'commuteManagementFolder, contractorManagementFolder, partnerManagementFolder, riskAssessmentFolder, searchSiteFolder, siteManagementFolder, workerManagementFolder, workerListFolder',
  },
  '/v1/team/partner-company-team': {
    path: '/v1/team/partner-company-team',
    web: 'partnerManagementFolder',
  },
  '/v1/team/search-partner-company-team': {
    path: '/v1/team/search-partner-company-team',
    app: 'PlaceProfileFolder, AttendApply',
    web: 'commuteManagementFolder, contractorManagementFolder, partnerManagementFolder, riskAssessmentFolder, searchSiteFolder, siteManagementFolder, workerManagementFolder, workerListFolder',
  },
  '/v1/team/search-tong-place-team': {
    path: '/v1/team/search-tong-place-team',
    app: 'AttendApply',
  },
};
const attendanceCountsApiPlain: APIPathComponentMapItemType = {
  '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}': {
    path: '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}',
    app: 'WriterPlaceAnnouncementFolder, CheckParticipant, WorkOutPower',
    web: 'announcementsFolder, commuteManagementFolder, workerManagementFolder, Main',
  },
  '/v1/attendance-counts/resource-attendance-count-sum-infos/{tongPlaceUUID}': {
    path: '/v1/attendance-counts/resource-attendance-count-sum-infos/{tongPlaceUUID}',
    web: 'commuteManagementFolder',
  },
};
const attendanceAccidentsApiPlain: APIPathComponentMapItemType = {
  '/v1/attendance-accidents/{tongPlaceAttendanceUUID}': {
    path: '/v1/attendance-accidents/{tongPlaceAttendanceUUID}',
    web: 'departureSafeStatusFolder',
  },
  '/v1/attendance-accidents/responder-permission-profile/{resource}/{resourceUUID}':
    {
      path: '/v1/attendance-accidents/responder-permission-profile/{resource}/{resourceUUID}',
      web: 'departureSafeStatusFolder',
    },
  '/v1/attendance-accidents/update-measure/{resource}/{resourceUUID}': {
    path: '/v1/attendance-accidents/update-measure/{resource}/{resourceUUID}',
    app: 'WorkOutPowerDetailDay',
    web: 'departureSafeStatusFolder',
  },
  '/v1/attendance-accidents/modify/{resource}/{resourceUUID}': {
    path: '/v1/attendance-accidents/modify/{resource}/{resourceUUID}',
    app: 'WorkOutPowerDetailDay',
    web: 'departureSafeStatusFolder',
  },
};
const jobTitlesApiPlain: APIPathComponentMapItemType = {
  '/v1/job-titles/{creator}': {
    path: '/v1/job-titles/{creator}',
    app: 'PlaceProfileFolder, AttendApply',
    web: 'searchSiteFolder',
  },
};
const subscribePlansApiPlain: APIPathComponentMapItemType = {
  '/v1/subscribe-plans/available/list': {
    path: '/v1/subscribe-plans/available/list',
    web: 'paymentManagementFolder',
  },
};
const approvalLinesApiPlain: APIPathComponentMapItemType = {
  '/v1/approval-lines/tong-places/{tongPlaceUUID}/partner-companies': {
    path: '/v1/approval-lines/tong-places/{tongPlaceUUID}/partner-companies',
    web: 'riskAssessmentFolder, siteManagementFolder',
  },
  '/v1/approval-lines/{tongPlaceUUID}': {
    path: '/v1/approval-lines/{tongPlaceUUID}',
    app: 'EduMake, SafeEduList, TbmList, TbmMake',
    web: 'siteManagementFolder, tbmFolder',
  },
  '/v1/approval-lines/search/authorized-person': {
    path: '/v1/approval-lines/search/authorized-person',
    web: 'siteManagementFolder',
  },
  '/v1/approval-lines/update-pin-state': {
    path: '/v1/approval-lines/update-pin-state',
    web: 'siteManagementFolder',
  },
  '/v1/approval-lines/{tongPlaceUUID}/{approvalLineUUID}': {
    path: '/v1/approval-lines/{tongPlaceUUID}/{approvalLineUUID}',
    web: 'siteManagementFolder',
  },
};
const documentsApiPlain: APIPathComponentMapItemType = {
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}': {
    path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}',
    app: 'DangerList, TbmMake',
    web: 'riskAssessmentFolder, tbmFolder',
  },
  '/v1/documents/tbm-documents/{tongPlaceUUID}': {
    path: '/v1/documents/tbm-documents/{tongPlaceUUID}',
    app: 'TbmList',
    web: 'tbmFolder',
  },
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}':
    {
      path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}',
      app: 'DangerList, Intro, Makedanger',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}/confirm-list':
    {
      path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}/confirm-list',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}': {
    path: '/v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}',
    app: 'Intro, TbmList',
    web: 'tbmFolder',
  },
  '/v1/documents/organizations/{tongPlaceUUID}/aggregations/approve-data': {
    path: '/v1/documents/organizations/{tongPlaceUUID}/aggregations/approve-data',
    app: 'DangerCompanyType',
    web: 'riskAssessmentFolder',
  },
  '/v1/documents/tbm-documents/organizations/{tongPlaceUUID}/aggregations/approve-data':
    {
      path: '/v1/documents/tbm-documents/organizations/{tongPlaceUUID}/aggregations/approve-data',
      app: 'TbmCompanyType',
      web: 'tbmFolder',
    },
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/confirm-list/{documentId}':
    {
      path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/confirm-list/{documentId}',
      app: 'DangerDetail, QRCodeScanner',
      web: 'riskAssessmentFolder',
    },
};
const documentContractorsApiPlain: APIPathComponentMapItemType = {
  '/v1/documents/contractors/{contractorUUID}': {
    path: '/v1/documents/contractors/{contractorUUID}',
    web: 'riskAssessmentFolder',
  },
  '/v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-level':
    {
      path: '/v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-level',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-frequency':
    {
      path: '/v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-frequency',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/tbm-assessments': {
    path: '/v1/documents/contractors/{contractorUUID}/tbm-assessments',
    app: 'TbmMake',
    web: 'tbmFolder',
  },
  '/v1/documents/contractors/{contractorUUID}/tbm-assessments/{documentId}/tbm-images':
    {
      path: '/v1/documents/contractors/{contractorUUID}/tbm-assessments/{documentId}/tbm-images',
      app: 'TbmDetail',
      web: 'tbmFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/tbm-assessments/{documentId}': {
    path: '/v1/documents/contractors/{contractorUUID}/tbm-assessments/{documentId}',
    app: 'TbmDetail',
    web: 'tbmFolder',
  },
  '/v1/documents/contractors/{contractorUUID}/risk-categories/major': {
    path: '/v1/documents/contractors/{contractorUUID}/risk-categories/major',
    web: 'riskAssessmentFolder',
  },
  '/v1/documents/contractors/{contractorUUID}/risk-categories/major/{majorCategoryUUID}/sub/{subCategoryUUID}':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-categories/major/{majorCategoryUUID}/sub/{subCategoryUUID}',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-categories/major/{majorCategoryUUID}/sub':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-categories/major/{majorCategoryUUID}/sub',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-categories/risk-factor': {
    path: '/v1/documents/contractors/{contractorUUID}/risk-categories/risk-factor',
    web: 'riskAssessmentFolder',
  },
  '/v1/documents/contractors/document/{documentId}/contractors/{contractorUUID}/approval-lines/approval-items/{approvalItemId}':
    {
      path: '/v1/documents/contractors/document/{documentId}/contractors/{contractorUUID}/approval-lines/approval-items/{approvalItemId}',
      app: 'DangerDetail, SafeEduDetail, TbmDetail',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/review-items':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/review-items',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/optional-information/circuit-acceptable-points':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/optional-information/circuit-acceptable-points',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/optional-information/a-cha-accidents':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/optional-information/a-cha-accidents',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/a-cha-accidents':
    {
      path: '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/a-cha-accidents',
      app: 'TbmDetail',
      web: 'tbmFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/notes':
    {
      path: '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/notes',
      app: 'TbmDetail',
      web: 'tbmFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/a-cha-accidents/{aChaAccidentId}':
    {
      path: '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/a-cha-accidents/{aChaAccidentId}',
      app: 'TbmDetail',
      web: 'tbmFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/notes/{noteId}':
    {
      path: '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/notes/{noteId}',
      app: 'TbmDetail',
      web: 'tbmFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/additional-accidents':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/additional-accidents',
      app: 'Makedanger',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/additional-risk-factors':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/additional-risk-factors',
      app: 'DangerDetail',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/take-action-results':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/take-action-results',
      app: 'DangerDetail, Makedanger',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}',
      web: 'riskAssessmentFolder, tbmFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{documentId}/duration':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{documentId}/duration',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{documentId}/construction-types':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{documentId}/construction-types',
      web: 'riskAssessmentFolder',
    },
};
const documentPartnerCompaniesApiPlain: APIPathComponentMapItemType = {
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-categories/major':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-categories/major',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-categories/major/{majorCategoryUUID}/sub':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-categories/major/{majorCategoryUUID}/sub',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}': {
    path: '/v1/documents/partner-companies/{partnerCompanyUUID}',
    web: 'riskAssessmentFolder',
  },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-level':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-level',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-frequency':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-frequency',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments': {
    path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments',
    app: 'TbmMake',
    web: 'tbmFolder',
  },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments/{documentId}/tbm-images':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments/{documentId}/tbm-images',
      app: 'TbmDetail',
      web: 'tbmFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments/{documentId}':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments/{documentId}',
      app: 'TbmDetail',
      web: 'tbmFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/risk-categories/major':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/risk-categories/major',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/risk-categories/risk-factor':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/risk-categories/risk-factor',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/partner-companies/document/{documentId}/partner-companies/{partnerCompanyUUID}/approval-lines/approval-items/{approvalItemId}':
    {
      path: '/v1/documents/partner-companies/document/{documentId}/partner-companies/{partnerCompanyUUID}/approval-lines/approval-items/{approvalItemId}',
      app: 'DangerDetail, TbmDetail',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/review-items':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/review-items',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/optional-information/circuit-acceptable-points':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/optional-information/circuit-acceptable-points',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/optional-information/a-cha-accidents':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/optional-information/a-cha-accidents',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/additional-accidents':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/additional-accidents',
      app: 'Makedanger',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/additional-risk-factors':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/additional-risk-factors',
      app: 'DangerDetail',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/take-action-results':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/take-action-results',
      app: 'DangerDetail, Makedanger',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}',
      web: 'riskAssessmentFolder, tbmFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{documentId}/duration':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{documentId}/duration',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/a-cha-accidents':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/a-cha-accidents',
      app: 'TbmDetail',
      web: 'tbmFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/a-cha-accidents/{aChaAccidentId}':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/a-cha-accidents/{aChaAccidentId}',
      app: 'TbmDetail',
      web: 'tbmFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/notes':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/notes',
      app: 'TbmDetail',
      web: 'tbmFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/notes/{noteId}':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/notes/{noteId}',
      app: 'TbmDetail',
      web: 'tbmFolder',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{documentId}/construction-types':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{documentId}/construction-types',
      web: 'riskAssessmentFolder',
    },
};
const documentTongPlacesApiPlain: APIPathComponentMapItemType = {
  '/v1/documents/tong-places/{tongPlaceUUID}': {
    path: '/v1/documents/tong-places/{tongPlaceUUID}',
    web: 'riskAssessmentFolder',
  },
  '/v1/documents/tong-places/{tongPlaceUUID}/occasional-risk-assessments/risk-level':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/occasional-risk-assessments/risk-level',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/occasional-risk-assessments/risk-frequency':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/occasional-risk-assessments/risk-frequency',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/tbm-assessments': {
    path: '/v1/documents/tong-places/{tongPlaceUUID}/tbm-assessments',
    web: 'tbmFolder',
  },
  '/v1/documents/tong-places/{tongPlaceUUID}/tbm-assessments/{documentId}/tbm-images':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/tbm-assessments/{documentId}/tbm-images',
      web: 'tbmFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/tbm-assessments/{documentId}': {
    path: '/v1/documents/tong-places/{tongPlaceUUID}/tbm-assessments/{documentId}',
    web: 'tbmFolder',
  },
  '/v1/documents/tong-places/document/{documentId}/tong-places/{tongPlaceUUID}/approval-lines/approval-items/{approvalItemId}':
    {
      path: '/v1/documents/tong-places/document/{documentId}/tong-places/{tongPlaceUUID}/approval-lines/approval-items/{approvalItemId}',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/review-items':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/review-items',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/optional-information/circuit-acceptable-points':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/optional-information/circuit-acceptable-points',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/optional-information/a-cha-accidents':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/optional-information/a-cha-accidents',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/additional-accidents':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/additional-accidents',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/additional-risk-factors':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/additional-risk-factors',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/take-action-results':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/take-action-results',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}',
      web: 'riskAssessmentFolder, tbmFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{documentId}/duration':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{documentId}/duration',
      web: 'riskAssessmentFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/a-cha-accidents':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/a-cha-accidents',
      web: 'tbmFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/a-cha-accidents/{aChaAccidentId}':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/a-cha-accidents/{aChaAccidentId}',
      web: 'tbmFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/notes':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/notes',
      web: 'tbmFolder',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/notes/{noteId}':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/notes/{noteId}',
      web: 'tbmFolder',
    },
};
const safetyEducationsApiPlain: APIPathComponentMapItemType = {
  '/v1/safety-educations': {
    path: '/v1/safety-educations',
    app: 'EduMake',
    web: 'safetyEducationManagementFolder',
  },
  '/v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}':
    {
      path: '/v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}',
      app: 'EduMake',
      web: 'safetyEducationManagementFolder',
    },
  '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/safety-education-images':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/safety-education-images',
      app: 'SafeEduDetail',
    },
  '/v1/safety-educations/document/{documentId}/tong-places/{tongPlaceUUID}/approval-lines/approval-items/{approvalItemId}':
    {
      path: '/v1/safety-educations/document/{documentId}/tong-places/{tongPlaceUUID}/approval-lines/approval-items/{approvalItemId}',
      web: 'safetyEducationManagementFolder',
    },
  '/v1/safety-educations/list/{tongPlaceUUID}': {
    path: '/v1/safety-educations/list/{tongPlaceUUID}',
    app: 'SafeEduList',
    web: 'safetyEducationManagementFolder',
  },
  '/v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}': {
    path: '/v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}',
    app: 'EduMake, Intro, SafeEduList',
    web: 'safetyEducationManagementFolder',
  },
  '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/notes':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/notes',
      app: 'SafeEduDetail',
    },
  '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/notes/{noteId}':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/notes/{noteId}',
      app: 'SafeEduDetail',
    },
  '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/education-times':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/education-times',
      app: 'SafeEduDetail',
      web: 'safetyEducationManagementFolder',
    },
  '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/education-date':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/education-date',
      app: 'SafeEduDetail',
      web: 'safetyEducationManagementFolder',
    },
  '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/all-properties':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/all-properties',
      web: 'safetyEducationManagementFolder',
    },
  '/v1/safety-educations/document/{safetyEducationId}/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/confirm-list':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/confirm-list',
      app: 'QRCodeScanner',
    },
  '/v1/safety-educations/over-month/{monthCount}/list/{tongPlaceUUID}': {
    path: '/v1/safety-educations/over-month/{monthCount}/list/{tongPlaceUUID}',
    web: 'safetyEducationManagementFolder',
  },
  '/v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/{safetyEducationId}':
    {
      path: '/v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/{safetyEducationId}',
      web: 'safetyEducationManagementFolder',
    },
};
const announcementsApiPlain: APIPathComponentMapItemType = {
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}',
      app: 'WriterPlaceAnnouncementFolder',
      web: 'announcementsFolder',
    },
  '/v1/announcements/contractors/{contractorUUID}/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}',
      app: 'WriterPlaceAnnouncementFolder',
    },
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcement}/comments':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcement}/comments',
      app: 'PlaceAnnouncementDetailFolder',
      web: 'announcementsFolder',
    },
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcement}/comments/{rootComment}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcement}/comments/{rootComment}',
      app: 'PlaceAnnouncementDetailFolder',
      web: 'announcementsFolder',
    },
  '/v1/announcements/contractors/{contractorUUID}/search/page': {
    path: '/v1/announcements/contractors/{contractorUUID}/search/page',
    app: 'PlaceAnnouncementDetailFolder',
    web: 'announcementsFolder',
  },
  '/v1/announcements/contractors/{contractorUUID}/search/cursor': {
    path: '/v1/announcements/contractors/{contractorUUID}/search/cursor',
    app: 'PlaceAnnouncementDetailFolder, PlaceAnnouncementFolder',
  },
  '/v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page',
      app: 'PlaceAnnouncementDetailFolder',
      web: 'announcementsFolder',
    },
  '/v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/cursor':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/cursor',
      app: 'PlaceAnnouncementDetailFolder',
    },
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}',
      app: 'PlaceAnnouncementDetailFolder',
      web: 'announcementsFolder',
    },
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/comments/{commentId}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/comments/{commentId}',
      app: 'PlaceAnnouncementDetailFolder',
      web: 'announcementsFolder',
    },
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/comments/{commentId}/reply-comments/{replyCommentId}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/comments/{commentId}/reply-comments/{replyCommentId}',
      app: 'PlaceAnnouncementDetailFolder',
      web: 'announcementsFolder',
    },
  '/v1/announcements/me/cursor': {
    path: '/v1/announcements/me/cursor',
    app: 'EmergencySirenFolder, EmergencySirenDetailFolder, EmergencySirenListFolder, PlaceAnnouncementFolder',
  },
  '/v1/announcements/me/page': {
    path: '/v1/announcements/me/page',
    web: 'announcementsFolder',
  },
};
const filesApiPlain: APIPathComponentMapItemType = {
  '/v1/files/{fileUUID}': {
    path: '/v1/files/{fileUUID}',
    web: 'myPageFolder, workerManagementFolder',
  },
};

export const ApiDocumentAppItems = {
  s3CognitoApiPlain,
  statusApiPlain,
  authTemporaryAuthorizationCodesApiPlain,
  usersApiPlain,
  profilesApiPlain,
  contractorsApiPlain,
  contractorAttendancesApiPlain,
  contractorAttendanceCountsApiPlain,
  contractorAttendanceInfosApiPlain,
  contractorPermissionsApiPlain,
  partnerCompaniesApiPlain,
  partnerCompanyAttendancesApiPlain,
  partnerCompanyAttendanceCountsApiPlain,
  partnerCompanyAttendanceInfosApiPlain,
  partnerCompanyPermissionsApiPlain,
  createTongPlaceTransactionsApiPlain,
  tongPlacesApiPlain,
  tongPlaceAttendancesApiPlain,
  tongPlaceAttendanceCountsApiPlain,
  tongPlaceAttendanceInfosApiPlain,
  tongPlacePermissionsApiPlain,
  tongPlacePermissionProfilesApiPlain,
  teamsApiPlain,
  attendanceCountsApiPlain,
  attendanceAccidentsApiPlain,
  jobTitlesApiPlain,
  subscribePlansApiPlain,
  approvalLinesApiPlain,
  documentsApiPlain,
  documentContractorsApiPlain,
  documentPartnerCompaniesApiPlain,
  documentTongPlacesApiPlain,
  safetyEducationsApiPlain,
  announcementsApiPlain,
  filesApiPlain,
};
