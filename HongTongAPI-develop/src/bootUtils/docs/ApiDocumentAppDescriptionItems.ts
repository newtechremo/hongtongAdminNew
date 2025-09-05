import { APIPathAppRelationMapItemType } from '../../types/docs/docs-types';

const AgreeFolder: APIPathAppRelationMapItemType = {
  '/v1/users/terms-of-service-agreement': {
    path: '/v1/users/terms-of-service-agreement',
    description: '유저 이용약관 동의여부 변경',
  },
};
const AgreeDetailFolder: APIPathAppRelationMapItemType = {};
const DefaultProfileFolder: APIPathAppRelationMapItemType = {
  '/v1/profiles/me': {
    path: '/v1/profiles/me',
    description: '내 프로필 조회',
  },
  '/v1/profiles': {
    path: '/v1/profiles',
    description: '프로필 업데이트',
  },
};
const EmergencySirenFolder: APIPathAppRelationMapItemType = {
  '/v1/announcements/me/cursor': {
    path: '/v1/announcements/me/cursor',
    description: '내가 전달받아야 하거나 전달받은 전달사항 리스트 조회',
  },
};
const EmergencySirenDetailFolder: APIPathAppRelationMapItemType = {
  '/v1/announcements/me/cursor': {
    path: '/v1/announcements/me/cursor',
    description: '내가 전달받아야 하거나 전달받은 전달사항 리스트 조회',
  },
};
const EmergencySirenListFolder: APIPathAppRelationMapItemType = {
  '/v1/announcements/me/cursor': {
    path: '/v1/announcements/me/cursor',
    description: '내가 전달받아야 하거나 전달받은 전달사항 리스트 조회',
  },
};
const EmployeeRegisterDocFolder: APIPathAppRelationMapItemType = {
  '/v1/tong-place-permission-profiles/get-user-permission-profile': {
    path: '/v1/tong-place-permission-profiles/get-user-permission-profile',
    description: '유저의 특정 현장 permission profile 조회',
  },
};
const EmployeeRegisterDocDetailFolder: APIPathAppRelationMapItemType = {
  '/v1/tong-place-permission-profiles/agreement-form': {
    path: '/v1/tong-place-permission-profiles/agreement-form',
    description: '현장등록서류 동의 폼 조회',
  },
  '/v1/tong-place-permission-profiles/tong-place-file/{tongPlacePermissionProfileUUID}':
    {
      path: '/v1/tong-place-permission-profiles/tong-place-file/{tongPlacePermissionProfileUUID}',
      description: '현장 서류 등록',
    },
};
const ListeningOptionFolder: APIPathAppRelationMapItemType = {
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/all/list': {
    path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/all/list',
    description: '현장의 종사자 의견청취 리스트 조회',
  },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/public/list': {
    path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/public/list',
    description: '현장의 종사자 의견청취 리스트 조회',
  },
};
const ListeningOptionDetailFolder: APIPathAppRelationMapItemType = {
  '/v1/employee-feedback/contractors/{contractorUUID}/permission-profiles/me': {
    path: '/v1/employee-feedback/contractors/{contractorUUID}/permission-profiles/me',
    description:
      '종사자 의견청취 처리자, 신고자 세팅용 본인의 시공사 권한프로필 조회',
  },
  '/v1/employee-feedback/partner-companies/{partnerCompanyUUID}/permission-profiles/me':
    {
      path: '/v1/employee-feedback/partner-companies/{partnerCompanyUUID}/permission-profiles/me',
      description:
        '종사자 의견청취 처리자, 신고자 세팅용 본인의 협력사 권한프로필 조회',
    },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/all/list/{employeeFeedBackUUID}':
    {
      path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/all/list/{employeeFeedBackUUID}',
      description: '공개된 현장의 종사자 의견청취 단건 상세 조회',
    },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/public/list/{employeeFeedBackUUID}':
    {
      path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/public/list/{employeeFeedBackUUID}',
      description: '공개된 현장의 종사자 의견청취 단건 상세 조회',
    },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/{employeeFeedBackUUID}':
    {
      path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/{employeeFeedBackUUID}',
      description: '현장의 종사자 의견청취(처리전) 삭제',
    },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back': {
    path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back',
    description: '종사자 의견청취 작성(처리전, 처리후)',
  },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/{employeeFeedBackUUID}/is-public':
    {
      path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/{employeeFeedBackUUID}/is-public',
      description: '종사자 의견청취 공개 상태 수정(토글)',
    },
};
const ListeningOptionMakeFolder: APIPathAppRelationMapItemType = {
  '/v1/employee-feedback/contractors/{contractorUUID}/permission-profiles/me': {
    path: '/v1/employee-feedback/contractors/{contractorUUID}/permission-profiles/me',
    description:
      '종사자 의견청취 처리자, 신고자 세팅용 본인의 시공사 권한프로필 조회',
  },
  '/v1/employee-feedback/partner-companies/{partnerCompanyUUID}/permission-profiles/me':
    {
      path: '/v1/employee-feedback/partner-companies/{partnerCompanyUUID}/permission-profiles/me',
      description:
        '종사자 의견청취 처리자, 신고자 세팅용 본인의 협력사 권한프로필 조회',
    },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back': {
    path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back',
    description: '종사자 의견청취 작성(처리전, 처리후)',
  },
};
const PlaceAnnouncementDetailFolder: APIPathAppRelationMapItemType = {
  '/v1/announcements/contractors/{contractorUUID}/search/page': {
    path: '/v1/announcements/contractors/{contractorUUID}/search/page',
    description: '전달사항 리스트 검색',
  },
  '/v1/announcements/contractors/{contractorUUID}/search/cursor': {
    path: '/v1/announcements/contractors/{contractorUUID}/search/cursor',
    description: '전달사항 리스트 검색(cursor)',
  },
  '/v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page',
      description:
        '전달사항 단건 상세 조회(커서로 페이지네이션된 댓글 리스트와 함께)',
    },
  '/v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/cursor':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/cursor',
      description: '전달사항 단건 상세 조회(페이지네이션된 댓글 리스트와 함께)',
    },
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}',
      description: '전달사항 삭제',
    },
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcement}/comments':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcement}/comments',
      description: '전달사항 댓글 생성',
    },
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcement}/comments/{rootComment}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcement}/comments/{rootComment}',
      description: '전달사항 대댓글 생성',
    },
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/comments/{commentId}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/comments/{commentId}',
      description: '전달사항 댓글 수정',
    },
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/comments/{commentId}/reply-comments/{replyCommentId}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/comments/{commentId}/reply-comments/{replyCommentId}',
      description: '전달사항 대댓글 삭제',
    },
};
const PlaceAnnouncementFolder: APIPathAppRelationMapItemType = {
  '/v1/announcements/me/cursor': {
    path: '/v1/announcements/me/cursor',
    description: '내가 전달받아야 하거나 전달받은 전달사항 리스트 조회',
  },
  '/v1/announcements/contractors/{contractorUUID}/search/cursor': {
    path: '/v1/announcements/contractors/{contractorUUID}/search/cursor',
    description: '전달사항 리스트 검색',
  },
};
const PlaceProfileFolder: APIPathAppRelationMapItemType = {
  '/v1/tong-place-permission-profiles/get-user-permission-profile': {
    path: '/v1/tong-place-permission-profiles/get-user-permission-profile',
    description: '유저의 특정 현장 permission profile 조회',
  },
  '/v1/tong-place-permission-profiles/{tongPlacePermissionProfileUUID}': {
    path: '/v1/tong-place-permission-profiles/{tongPlacePermissionProfileUUID}',
    description: '현장 프로필 업데이트',
  },
  '/v1/team/search-contractor-team': {
    path: '/v1/team/search-contractor-team',
    description: '시공사 팀 검색',
  },
  '/v1/team/search-partner-company-team': {
    path: '/v1/team/search-partner-company-team',
    description: '협력사 팀 검색',
  },
  '/v1/tong-place-attendances/search-contractor-job-title': {
    path: '/v1/tong-place-attendances/search-contractor-job-title',
    description: '현장 시공사 직책/직종 검색',
  },
  '/v1/tong-place-attendances/search-tong-place-job-title': {
    path: '/v1/tong-place-attendances/search-tong-place-job-title',
    description: '현장 직책/직종 검색',
  },
  '/v1/job-titles/{creator}': {
    path: '/v1/job-titles/{creator}',
    description: 'job title 생성',
  },
};
const WriterPlaceAnnouncementFolder: APIPathAppRelationMapItemType = {
  '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}': {
    path: '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}',
    description: '현장 resource별 attendance count 조회',
  },
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}',
      description: '시공사 페이지에서 전달사항 생성',
    },
  '/v1/announcements/contractors/{contractorUUID}/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}',
      description: '협력사 페이지에서 전달사항 생성',
    },
};
const AddPartner: APIPathAppRelationMapItemType = {};
const AttendApply: APIPathAppRelationMapItemType = {
  '/v1/tong-places/accessible-with-infos/all': {
    path: '/v1/tong-places/accessible-with-infos/all',
    description:
      '로그인 한 유저의 허용, 대기중, 비허용된 tong place, contractor, attendance info 조회',
  },
  '/v1/tong-place-attendances/search-partner-company': {
    path: '/v1/tong-place-attendances/search-partner-company',
    description: '현장, 시공사 에 속한 협력사 검색',
  },
  '/v1/tong-place-attendances/search-contractor-job-title': {
    path: '/v1/tong-place-attendances/search-contractor-job-title',
    description: '현장, 시공사 직책/직종 검색',
  },
  '/v1/tong-place-attendances/search-tong-place-job-title': {
    path: '/v1/tong-place-attendances/search-tong-place-job-title',
    description: '현장 직책/직종 검색',
  },
  '/v1/team/search-contractor-team': {
    path: '/v1/team/search-contractor-team',
    description: '시공사 팀 검색',
  },
  '/v1/team/search-partner-company-team': {
    path: '/v1/team/search-partner-company-team',
    description: '협력사 팀 검색',
  },
  '/v1/team/search-tong-place-team': {
    path: '/v1/team/search-tong-place-team',
    description: '현장 팀 검색',
  },
  '/v1/partner-companies': {
    path: '/v1/partner-companies',
    description: '협력사 생성',
  },
  '/v1/job-titles/{creator}': {
    path: '/v1/job-titles/{creator}',
    description: 'job title 생성',
  },
  '/v1/tong-place-attendances': {
    path: '/v1/tong-place-attendances',
    description: '현장찾아 출근하기',
  },
  '/v1/tong-place-attendances/affiliation-change-attendance/{beforeTongPlaceUUID}':
    {
      path: '/v1/tong-place-attendances/affiliation-change-attendance/{beforeTongPlaceUUID}',
      description: '근로자용 소속변경 출근하기',
    },
};
const CertiNumber: APIPathAppRelationMapItemType = {
  '/v1/auth-temporary-authorization-code/request-code/{purpose}': {
    path: '/v1/auth-temporary-authorization-code/request-code/{purpose}',
    description: '임시 인증 코드 전송 요청',
  },
  '/v1/auth-temporary-authorization-code/certificate/{purpose}': {
    path: '/v1/auth-temporary-authorization-code/certificate/{purpose}',
    description: '임시 인증 코드 인증 요청',
  },
  '/v1/users/create-account': {
    path: '/v1/users/create-account',
    description: '유저 계정생성',
  },
};
const CheckParticipant: APIPathAppRelationMapItemType = {
  '/v1/tong-place-attendances/search-partner-company': {
    path: '/v1/tong-place-attendances/search-partner-company',
    description: '현장, 시공사 에 속한 협력사 검색',
  },
  '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}': {
    path: '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}',
    description: '현장 resource별 attendance count 조회',
  },
};
const CheckParticipantDetail: APIPathAppRelationMapItemType = {
  '/v1/partner-company-attendances/attendance-details/{tongPlaceUUID}': {
    path: '/v1/partner-company-attendances/attendance-details/{tongPlaceUUID}',
    description: '협력사 출퇴근 현황 조회',
  },
  '/v1/contractor-attendances/attendance-details/{tongPlaceUUID}': {
    path: '/v1/contractor-attendances/attendance-details/{tongPlaceUUID}',
    description: '시공사 출퇴근 현황 조회',
  },
  '/v1/partner-company-attendances/change-role/{role}': {
    path: '/v1/partner-company-attendances/change-role/{role}',
    description: '협력사 출근 상세보기에서 권한 변경',
  },
  '/v1/contractor-attendances/approve-attendance/{purpose}': {
    path: '/v1/contractor-attendances/approve-attendance/{purpose}',
    description:
      '하나의 현장에 대한 시공사 최초 출근, 권한 있는 출근 모두 승인',
  },
  '/v1/partner-company-attendances/approve-attendance/{purpose}': {
    path: '/v1/partner-company-attendances/approve-attendance/{purpose}',
    description:
      '하나의 현장에 대한 협력사 최초 출근, 권한 있는 출근 모두 승인',
  },
};
const DangerAddResult: APIPathAppRelationMapItemType = {};
const DangerCompanyType: APIPathAppRelationMapItemType = {
  '/v1/documents/organizations/{tongPlaceUUID}/aggregations/approve-data': {
    path: '/v1/documents/organizations/{tongPlaceUUID}/aggregations/approve-data',
    description: '위험성 평가 현장 협력사 목록, 협력사, 현장 조회',
  },
};
const DangerDetail: APIPathAppRelationMapItemType = {
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/take-action-results':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/take-action-results',
      description: '시공사 위험성평가 조치결과(이행확인) 삭제',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/take-action-results':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/take-action-results',
      description: '협력사 위험성평가 조치결과(이행확인) 삭제',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/additional-risk-factors':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/additional-risk-factors',
      description: '시공사 위험성평가 추가위험요인 삭제',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/additional-risk-factors':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/additional-risk-factors',
      description: '협력사 위험성평가 추가위험요인 삭제',
    },
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/confirm-list/{documentId}':
    {
      path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/confirm-list/{documentId}',
      description: '위험성 평가 및 TBM 문서 확인',
    },
  '/v1/documents/contractors/document/{documentId}/contractors/{contractorUUID}/approval-lines/approval-items/{approvalItemId}':
    {
      path: '/v1/documents/contractors/document/{documentId}/contractors/{contractorUUID}/approval-lines/approval-items/{approvalItemId}',
      description: '시공사 문서 서명',
    },
  '/v1/documents/partner-companies/document/{documentId}/partner-companies/{partnerCompanyUUID}/approval-lines/approval-items/{approvalItemId}':
    {
      path: '/v1/documents/partner-companies/document/{documentId}/partner-companies/{partnerCompanyUUID}/approval-lines/approval-items/{approvalItemId}',
      description: '협력사 문서 서명',
    },
};
const DangerList: APIPathAppRelationMapItemType = {
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}': {
    path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}',
    description: '위험성 평가 문서 리스트 조회',
  },
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}':
    {
      path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}',
      description: '위험성 평가 문서 상세 조회',
    },
};
const DangerLoad: APIPathAppRelationMapItemType = {};
const Detail: APIPathAppRelationMapItemType = {
  '/v1/tong-place-attendances/user-attendance-list': {
    path: '/v1/tong-place-attendances/user-attendance-list',
    description: '유저 현장 출근 내역 조회',
  },
};
const DetailParticipant: APIPathAppRelationMapItemType = {};
const EduMake: APIPathAppRelationMapItemType = {
  '/v1/safety-educations': {
    path: '/v1/safety-educations',
    description: '안전교육 교육 구분 및 교육내용 템플릿 데이터 조회',
  },
  '/v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}': {
    path: '/v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}',
    description: '안전교육 상세 조회',
  },
  '/v1/approval-lines/{tongPlaceUUID}': {
    path: '/v1/approval-lines/{tongPlaceUUID}',
    description: '현장 결재 라인 조회',
  },
  '/v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}':
    {
      path: '/v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}',
      description: '시공사 안전교육 생성',
    },
};
const EmployeeRegisterDocDetail: APIPathAppRelationMapItemType = {
  '/v1/tong-place-permission-profiles/agreement-form': {
    path: '/v1/tong-place-permission-profiles/agreement-form',
    description: '현장등록서류 동의 폼 조회',
  },
};
const FindSite: APIPathAppRelationMapItemType = {
  '/v1/tong-places/search-with-contractor': {
    path: '/v1/tong-places/search-with-contractor',
    description: '현장 키워드 검색',
  },
};
const Info: APIPathAppRelationMapItemType = {
  '/v1/users/profile-initialize': {
    path: '/v1/users/profile-initialize',
    description: '유저 프로필 생성',
  },
};
const Intro: APIPathAppRelationMapItemType = {
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}':
    {
      path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}',
      description: '위험성 평가 문서 상세 조회',
    },
  '/v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}': {
    path: '/v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}',
    description: 'TBM 문서 상세 조회',
  },
  '/v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}': {
    path: '/v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}',
    description: '안전교육 상세 조회',
  },
};
const Login: APIPathAppRelationMapItemType = {
  '/v1/users/sign-in': {
    path: '/v1/users/sign-in',
    description: '유저 로그인',
  },
  '/v1/users/recover': {
    path: '/v1/users/recover',
    description: '계정 복구',
  },
};
const Main: APIPathAppRelationMapItemType = {
  '/v1/tong-places/accessible-with-infos/all': {
    path: '/v1/tong-places/accessible-with-infos/all',
    description:
      '로그인 한 유저의 허용, 대기중, 비허용된 tong place, contractor, attendance info 조회',
  },
  '/v1/users/refresh-access-token': {
    path: '/v1/users/refresh-access-token',
    description: 'accessToken 리프레시',
  },
  '/v1/tong-place-attendances/with-latest-attendance-history': {
    path: '/v1/tong-place-attendances/with-latest-attendance-history',
    description: '내 현장 출근',
  },
};
const Makedanger: APIPathAppRelationMapItemType = {
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}':
    {
      path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}',
      description: '위험성 평가 문서 상세 조회',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/additional-accidents':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/additional-accidents',
      description: '시공사 위험성평가 추가위험요인 추가(post) / 수정(patch)',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/additional-accidents':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/additional-accidents',
      description: '협력사 위험성평가 추가위험요인 추가(post) / 수정(patch)',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/take-action-results':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/take-action-results',
      description:
        '시공사 위험성평가 조치결과(이행확인) 추가(post) / 수정(patch)',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/take-action-results':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/take-action-results',
      description:
        '협력사 위험성평가 조치결과(이행확인) 추가(post) / 수정(patch)',
    },
};
const MakeSite: APIPathAppRelationMapItemType = {
  '/v1/tong-places': {
    path: '/v1/tong-places',
    description: '현장 생성',
  },
  '/v1/tong-places/business-number-duplicate-check': {
    path: '/v1/tong-places/business-number-duplicate-check',
    description: '시공사 사업자 등록번호 중복 체크',
  },
  '/v1/tong-places/tong-place-number-duplicate-check': {
    path: '/v1/tong-places/tong-place-number-duplicate-check',
    description: '현장 전화번호 중복 체크',
  },
  '/v1/contractors/search-tong-place/{contractorUUID}': {
    path: '/v1/contractors/search-tong-place/{contractorUUID}',
    description: '시공사에 소속된 전체 현장 조회',
  },
};
const MyInfo: APIPathAppRelationMapItemType = {
  '/v1/users/profile-initialize': {
    path: '/v1/users/profile-initialize',
    description: '유저 프로필 생성',
  },
};
const MyInfoList: APIPathAppRelationMapItemType = {
  '/v1/users': {
    path: '/v1/users',
    description: '유저 회원탈퇴',
  },
};
const MyWork: APIPathAppRelationMapItemType = {
  '/v1/tong-places/business-number-duplicate-check': {
    path: '/v1/tong-places/business-number-duplicate-check',
    description: '시공사 사업자 등록번호 중복 체크',
  },
  '/v1/partner-companies': {
    path: '/v1/partner-companies',
    description: '협력사 생성',
  },
};
const MyWorkDetail: APIPathAppRelationMapItemType = {
  '/v1/tong-places/find-one/{tongPlaceUUID}': {
    path: '/v1/tong-places/find-one/{tongPlaceUUID}',
    description: '현장 검색',
  },
};
const MyWorkInfo: APIPathAppRelationMapItemType = {};
const MyWorkSetting: APIPathAppRelationMapItemType = {};
const Notice: APIPathAppRelationMapItemType = {};
const NoticeDetail: APIPathAppRelationMapItemType = {};
const OLD_Agree: APIPathAppRelationMapItemType = {
  '/v1/users/terms-of-service-agreement': {
    path: '/v1/users/terms-of-service-agreement',
    description: '유저 이용약관 동의여부 변경',
  },
};
const OLD_AgreeDetail: APIPathAppRelationMapItemType = {};
const Password: APIPathAppRelationMapItemType = {
  '/v1/users/set-password': {
    path: '/v1/users/set-password',
    description: '유저 비밀번호 업데이트',
  },
  '/v1/users/reset-password': {
    path: '/v1/users/reset-password',
    description: '비밀번호 reset',
  },
};
const QRCodes: APIPathAppRelationMapItemType = {};
const QRCodeScanner: APIPathAppRelationMapItemType = {
  '/v1/tong-place-attendances/qr-attendance': {
    path: '/v1/tong-place-attendances/qr-attendance',
    description: 'QR출근',
  },
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/confirm-list/{documentId}':
    {
      path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/confirm-list/{documentId}',
      description: '위험성 평가 및 TBM 문서 확인',
    },
  '/v1/safety-educations/document/{safetyEducationId}/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/confirm-list':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/confirm-list',
      description: '안전교육 확인',
    },
};
const RegisterDoc: APIPathAppRelationMapItemType = {
  '/v1/profiles/me': {
    path: '/v1/profiles/me',
    description: '내 프로필 조회',
  },
  '/v1/tong-places/accessible-with-infos/all': {
    path: '/v1/tong-places/accessible-with-infos/all',
    description:
      '로그인 한 유저의 허용, 대기중, 비허용된 tong place, contractor, attendance info 조회',
  },
  '/v1/profiles': {
    path: '/v1/profiles',
    description: '프로필 업데이트',
  },
  '/v1/profiles/basic-safety-and-health-training-certificate': {
    path: '/v1/profiles/basic-safety-and-health-training-certificate',
    description: '기초안전보건교육증 등록',
  },
  '/v1/profiles/remove-basic-safety-and-health-training-certificate/{userUUID}':
    {
      path: '/v1/profiles/remove-basic-safety-and-health-training-certificate/{userUUID}',
      description: '기초안전보건교육증 삭제',
    },
  '/v1/profiles/file-share-other-file-into-tong-place': {
    path: '/v1/profiles/file-share-other-file-into-tong-place',
    description: '기본 프로필의 OTHER_FILE 현장 공유',
  },
};
const SafeEduDetail: APIPathAppRelationMapItemType = {
  '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/safety-education-images':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/safety-education-images',
      description: '안전교육 교육 사진 추가(post) / 제거(delete)',
    },
  '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/notes':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/notes',
      description: '안전교육 비고 추가',
    },
  '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/education-times':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/education-times',
      description: '안전교육 교육시간 수정',
    },
  '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/notes/{noteId}':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/notes/{noteId}',
      description: '안전교육 비고 삭제',
    },
  '/v1/documents/contractors/document/{documentId}/contractors/{contractorUUID}/approval-lines/approval-items/{approvalItemId}':
    {
      path: '/v1/documents/contractors/document/{documentId}/contractors/{contractorUUID}/approval-lines/approval-items/{approvalItemId}',
      description: '시공사 문서 서명',
    },
  '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/education-date':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/education-date',
      description: '안전교육 교육일 수정',
    },
};
const SafeEduList: APIPathAppRelationMapItemType = {
  '/v1/approval-lines/{tongPlaceUUID}': {
    path: '/v1/approval-lines/{tongPlaceUUID}',
    description: '현장 결재라인 조회',
  },
  '/v1/safety-educations/list/{tongPlaceUUID}': {
    path: '/v1/safety-educations/list/{tongPlaceUUID}',
    description: '안전교육 리스트 조회',
  },
  '/v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}': {
    path: '/v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}',
    description: '안전교육 상세 조회',
  },
};
const Signature: APIPathAppRelationMapItemType = {
  '/v1/users/create-temporary-access-token': {
    path: '/v1/users/create-temporary-access-token',
    description: '유저 임시 토큰 생성 (회원가입시에만 사용)',
  },
  '/v1/users/signature-initialize': {
    path: '/v1/users/signature-initialize',
    description: '유저 서명 초기화',
  },
  '/v1/tong-place-attendances': {
    path: '/v1/tong-place-attendances',
    description: '현장찾아 출근하기',
  },
  '/v1/profiles': {
    path: '/v1/profiles',
    description: '프로필 업데이트',
  },
};
const SiteCheck: APIPathAppRelationMapItemType = {};
const SiteDetail: APIPathAppRelationMapItemType = {};
const SiteList: APIPathAppRelationMapItemType = {
  '/v1/tong-place-attendances/with-latest-attendance-history': {
    path: '/v1/tong-place-attendances/with-latest-attendance-history',
    description: '내 현장 출근',
  },
};
const TbmCompanyType: APIPathAppRelationMapItemType = {
  '/v1/documents/tbm-documents/organizations/{tongPlaceUUID}/aggregations/approve-data':
    {
      path: '/v1/documents/tbm-documents/organizations/{tongPlaceUUID}/aggregations/approve-data',
      description: 'TBM 현장 협력사 목록 협력사, 현장 조회',
    },
};
const TbmDetail: APIPathAppRelationMapItemType = {
  '/v1/documents/contractors/{contractorUUID}/tbm-assessments/{documentId}/tbm-images':
    {
      path: '/v1/documents/contractors/{contractorUUID}/tbm-assessments/{documentId}/tbm-images',
      description: '시공사 TBM 문서에 이미지 추가(patch) / 삭제(delete)',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments/{documentId}/tbm-images':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments/{documentId}/tbm-images',
      description: '협력사 TBM 문서에 이미지 추가(patch) / 삭제(delete)',
    },
  '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/notes/{noteId}':
    {
      path: '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/notes/{noteId}',
      description: '시공사 TBM 비고 삭제',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/notes/{noteId}':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/notes/{noteId}',
      description: '협력사 TBM 비고 삭제',
    },
  '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/a-cha-accidents/{aChaAccidentId}':
    {
      path: '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/a-cha-accidents/{aChaAccidentId}',
      description: '시공사 TBM 아차사고 삭제',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/a-cha-accidents/{aChaAccidentId}':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/a-cha-accidents/{aChaAccidentId}',
      description: '협력사 TBM 아차사고 삭제',
    },
  '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/notes':
    {
      path: '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/notes',
      description: '시공사 TBM 비고 추가',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/notes':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/notes',
      description: '협력사 TBM 비고 추가',
    },
  '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/a-cha-accidents':
    {
      path: '/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/a-cha-accidents',
      description: '시공사 TBM 아차사고 추가',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/a-cha-accidents':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/a-cha-accidents',
      description: '협력사 TBM 아차사고 추가',
    },
  '/v1/documents/contractors/document/{documentId}/contractors/{contractorUUID}/approval-lines/approval-items/{approvalItemId}':
    {
      path: '/v1/documents/contractors/document/{documentId}/contractors/{contractorUUID}/approval-lines/approval-items/{approvalItemId}',
      description: '시공사 문서 서명',
    },
  '/v1/documents/partner-companies/document/{documentId}/partner-companies/{partnerCompanyUUID}/approval-lines/approval-items/{approvalItemId}':
    {
      path: '/v1/documents/partner-companies/document/{documentId}/partner-companies/{partnerCompanyUUID}/approval-lines/approval-items/{approvalItemId}',
      description: '협력사 문서 서명',
    },
  '/v1/documents/contractors/{contractorUUID}/tbm-assessments/{documentId}': {
    path: '/v1/documents/contractors/{contractorUUID}/tbm-assessments/{documentId}',
    description: '시공사 TBM 문서 수정',
  },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments/{documentId}':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments/{documentId}',
      description: '협력사 TBM 문서 수정',
    },
};
const TbmList: APIPathAppRelationMapItemType = {
  '/v1/approval-lines/{tongPlaceUUID}': {
    path: '/v1/approval-lines/{tongPlaceUUID}',
    description: '현장 결재 라인 조회',
  },
  '/v1/documents/tbm-documents/{tongPlaceUUID}': {
    path: '/v1/documents/tbm-documents/{tongPlaceUUID}',
    description: 'TBM 문서 리스트 조회',
  },
  '/v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}': {
    path: '/v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}',
    description: 'TBM 문서 상세 조회',
  },
};
const TbmMake: APIPathAppRelationMapItemType = {
  '/v1/approval-lines/{tongPlaceUUID}': {
    path: '/v1/approval-lines/{tongPlaceUUID}',
    description: '현장 결재 라인 조회',
  },
  '/v1/documents/contractors/{contractorUUID}/tbm-assessments': {
    path: '/v1/documents/contractors/{contractorUUID}/tbm-assessments',
    description: '시공사 TBM 문서 생성',
  },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments': {
    path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments',
    description: '협력사 TBM 문서 생성',
  },
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}': {
    path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}',
    description: '위험성 평가 문서 리스트 조회',
  },
};
const WorkOut: APIPathAppRelationMapItemType = {
  '/v1/tong-place-attendances/user-attendance-list': {
    path: '/v1/tong-place-attendances/user-attendance-list',
    description: '유저 현장 출근 내역 조회',
  },
};
const WorkOutDetail: APIPathAppRelationMapItemType = {
  '/v1/tong-place-attendances/leave-work': {
    path: '/v1/tong-place-attendances/leave-work',
    description: '현장 퇴근',
  },
};
const WorkOutPower: APIPathAppRelationMapItemType = {
  '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}': {
    path: '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}',
    description: '현장 resource별 attendance count 조회',
  },
};
const WorkOutPowerDetailDay: APIPathAppRelationMapItemType = {
  '/v1/contractor-attendances/attendance-details/{tongPlaceUUID}': {
    path: '/v1/contractor-attendances/attendance-details/{tongPlaceUUID}',
    description: '시공사 출퇴근 현황 조회',
  },
  '/v1/partner-company-attendances/attendance-details/{tongPlaceUUID}': {
    path: '/v1/partner-company-attendances/attendance-details/{tongPlaceUUID}',
    description: '협력사 출퇴근 현황 조회',
  },
  '/v1/attendance-accidents/update-measure/{resource}/{resourceUUID}': {
    path: '/v1/attendance-accidents/update-measure/{resource}/{resourceUUID}',
    description: '사고 조치 내역 업데이트',
  },
  '/v1/attendance-accidents/modify/{resource}/{resourceUUID}': {
    path: '/v1/attendance-accidents/modify/{resource}/{resourceUUID}',
    description: '사고 조치 내역 수정',
  },
};
const WorkOutPowerDetailMonth: APIPathAppRelationMapItemType = {
  '/v1/contractor-attendance-counts/{tongPlaceUUID}/{contractorUUID}': {
    path: '/v1/contractor-attendance-counts/{tongPlaceUUID}/{contractorUUID}',
    description: '기간별 시공사 출근 카운트 조회',
  },
  '/v1/partner-company-attendance-counts/{tongPlaceUUID}/{partnerCompanyUUID}':
    {
      path: '/v1/partner-company-attendance-counts/{tongPlaceUUID}/{partnerCompanyUUID}',
      description: '기간별 협력사 출근 카운트 조회',
    },
  '/v1/tong-place-attendance-counts/{tongPlaceUUID}': {
    path: '/v1/tong-place-attendance-counts/{tongPlaceUUID}',
    description: '기간별 현장 출근 카운트 조회',
  },
};
const WriteComplain: APIPathAppRelationMapItemType = {};

export const ApiDocumentAppDescriptionItems = {
  AgreeFolder,
  AgreeDetailFolder,
  DefaultProfileFolder,
  EmergencySirenFolder,
  EmergencySirenDetailFolder,
  EmergencySirenListFolder,
  EmployeeRegisterDocFolder,
  EmployeeRegisterDocDetailFolder,
  ListeningOptionFolder,
  ListeningOptionDetailFolder,
  ListeningOptionMakeFolder,
  PlaceAnnouncementDetailFolder,
  PlaceAnnouncementFolder,
  PlaceProfileFolder,
  WriterPlaceAnnouncementFolder,
  AddPartner,
  AttendApply,
  CertiNumber,
  CheckParticipant,
  CheckParticipantDetail,
  DangerAddResult,
  DangerCompanyType,
  DangerDetail,
  DangerList,
  DangerLoad,
  Detail,
  DetailParticipant,
  EduMake,
  EmployeeRegisterDocDetail,
  FindSite,
  Info,
  Intro,
  Login,
  Main,
  Makedanger,
  MakeSite,
  MyInfo,
  MyInfoList,
  MyWork,
  MyWorkDetail,
  MyWorkInfo,
  MyWorkSetting,
  Notice,
  NoticeDetail,
  OLD_Agree,
  OLD_AgreeDetail,
  Password,
  QRCodes,
  QRCodeScanner,
  RegisterDoc,
  SafeEduDetail,
  SafeEduList,
  Signature,
  SiteCheck,
  SiteDetail,
  SiteList,
  TbmCompanyType,
  TbmDetail,
  TbmList,
  TbmMake,
  WorkOut,
  WorkOutDetail,
  WorkOutPower,
  WorkOutPowerDetailDay,
  WorkOutPowerDetailMonth,
  WriteComplain,
};
