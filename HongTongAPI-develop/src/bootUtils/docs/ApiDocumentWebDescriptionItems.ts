import { APIPathWebRelationMapItemType } from '../../types/docs/docs-types';

const s3GetCognitoPlain: APIPathWebRelationMapItemType = {
  '/v1/{type}/access-tokens/cognito': {
    path: '/v1/{type}/access-tokens/cognito',
    description:
      'users, contractors, partner-companies, tong-places 타입별 Private File Resource 접근 토큰 발급(Cognito Token)',
  },
};
const announcementsFolderPlain: APIPathWebRelationMapItemType = {
  '/v1/tong-places/find-one/{tongPlaceUUID}': {
    path: '/v1/tong-places/find-one/{tongPlaceUUID}',
    description: '현장 검색',
  },
  '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}': {
    path: '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}',
    description: '현장 resource별 attendance count 조회',
  },
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}',
      description: '시공사 페이지에서 전달사항 생성',
    },
  '/v1/announcements/me/page': {
    path: '/v1/announcements/me/page',
    description:
      '내가 전달 받아야하거나 전달받은 전달사항 리스트 조회 (페이지네이션)',
  },
  '/v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page',
      description:
        '전달사항 단건 상세 조회(커서로 페이지네이션된 댓글 리스트와 함께)',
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
      description: '전달사항에 달린 댓글 수정, 삭제',
    },
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/comments/{commentId}/reply-comments/{replyCommentId}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/comments/{commentId}/reply-comments/{replyCommentId}',
      description: '전달사항 대댓글 삭제',
    },
  '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}':
    {
      path: '/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}',
      description: '전달사항 삭제',
    },
  '/v1/tong-place-attendances/search-contractor': {
    path: '/v1/tong-place-attendances/search-contractor',
    description: '현장 시공사 검색',
  },
  '/v1/announcements/contractors/{contractorUUID}/search/page': {
    path: '/v1/announcements/contractors/{contractorUUID}/search/page',
    description: '전달사항 리스트 검색 (PageNation)',
  },
};
const commonFolderPlain: APIPathWebRelationMapItemType = {
  '/v1/tong-places/create-tong-place-transaction': {
    path: '/v1/tong-places/create-tong-place-transaction',
    description: '현장 transaction 생성',
  },
  '/v1/tong-places/business-number-duplicate-check': {
    path: '/v1/tong-places/business-number-duplicate-check',
    description: '시공사 사업자 등록번호 중복 체크',
  },
  '/v1/tong-places/tong-place-number-duplicate-check': {
    path: '/v1/tong-places/tong-place-number-duplicate-check',
    description: '현장 전화번호 중복 체크',
  },
  '/v1/tong-places/accessible-with-infos/all': {
    path: '/v1/tong-places/accessible-with-infos/all',
    description:
      '로그인 한 유저의 허용, 대기중, 비허용된 tong place, contractor, attendance info 조회',
  },
  '/v1/contractor-permissions/manage/{contractorUUID}': {
    path: '/v1/contractor-permissions/manage/{contractorUUID}',
    description: '시공사 운영자 정보 관리(수정)',
  },
  '/v1/partner-company-permissions/manage/{partnerCompanyUUID}': {
    path: '/v1/partner-company-permissions/manage/{partnerCompanyUUID}',
    description: '협력사 운영자 정보 관리(수정)',
  },
  '/v1/tong-place-permissions/manage/{tongPlaceUUID}': {
    path: '/v1/tong-place-permissions/manage/{tongPlaceUUID}',
    description: '현장 운영자 정보 관리(수정)',
  },
  '/v1/contractors/{contractorUUID}/participants': {
    path: '/v1/contractors/{contractorUUID}/participants',
    description:
      '시공사에 소속된(출근한적이 있어서 Permission(권한)에 시공사 세팅된) 모든 유저 리스트 조회',
  },
  '/v1/partner-companies/{partnerCompanyUUID}/participants': {
    path: '/v1/partner-companies/{partnerCompanyUUID}/participants',
    description:
      '협력사에 소속된(출근한적이 있어서 Permission(권한)에 협력사 세팅된) 모든 유저 리스트 조회',
  },
  '/v1/tong-places/{tongPlaceUUID}/participants': {
    path: '/v1/tong-places/{tongPlaceUUID}/participants',
    description:
      '현장에 소속된(출근한적이 있어서 Permission(권한)에 현장 세팅된) 모든 유저 리스트 조회',
  },
  '/v1/contractors/search-tong-place/{contractorUUID}': {
    path: '/v1/contractors/search-tong-place/{contractorUUID}',
    description: '시공사에 소속된 전체 현장 조회',
  },
  '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}': {
    path: '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}',
    description: '협력사에 소속된 전체 현장 조회',
  },
  '/v1/tong-places/register-initialization/contractors/{resourceUUID}/job-type/{jobType}':
    {
      path: '/v1/tong-places/register-initialization/contractors/{resourceUUID}/job-type/{jobType}',
      description:
        '시공사, 현장 초기 메타데이터 초기화 작업 등록(팀,직책직종,위험요인등)',
    },
  '/v1/tong-places/register-initialization/tong-places/{resourceUUID}/job-type/{jobType}':
    {
      path: '/v1/tong-places/register-initialization/tong-places/{resourceUUID}/job-type/{jobType}',
      description:
        '시공사, 현장 초기 메타데이터 초기화 작업 등록(팀,직책직종,위험요인등)',
    },
};
const commuteManagementFolderPlain: APIPathWebRelationMapItemType = {
  '/v1/team/search-contractor-team': {
    path: '/v1/team/search-contractor-team',
    description: '시공사 팀 검색',
  },
  '/v1/team/search-partner-company-team': {
    path: '/v1/team/search-partner-company-team',
    description: '협력사 팀 검색',
  },
  '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}': {
    path: '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}',
    description: '현장 resource별 attendance count 조회',
  },
  '/v1/contractor-attendances/attendance-details/{tongPlaceUUID}': {
    path: '/v1/contractor-attendances/attendance-details/{tongPlaceUUID}',
    description: '시공사 출퇴근 현황 조회',
  },
  '/v1/partner-company-attendances/attendance-details/{tongPlaceUUID}': {
    path: '/v1/partner-company-attendances/attendance-details/{tongPlaceUUID}',
    description: '협력사 출퇴근 현황 조회',
  },
  '/v1/tong-place-attendances/attendance-details/{tongPlaceUUID}': {
    path: '/v1/tong-place-attendances/attendance-details/{tongPlaceUUID}',
    description: '현장 출퇴근 현황 조회',
  },
  '/v1/contractor-attendances/approve-attendance/{purpose}': {
    path: '/v1/contractor-attendances/approve-attendance/{purpose}',
    description:
      '하나의 현장에 대한 시공사 최초 출근(현장 찾아 출근하기), 권한 있는 출근(내 현장 출근) 모두 승인',
  },
  '/v1/partner-company-attendances/approve-attendance/{purpose}': {
    path: '/v1/partner-company-attendances/approve-attendance/{purpose}',
    description:
      '하나의 현장에 대한 협력사 최초 출근(현장 찾아 출근하기), 권한 있는 출근(내 현장 출근) 모두 승인',
  },
  '/v1/tong-place-attendances/approve-attendance/{purpose}': {
    path: '/v1/tong-place-attendances/approve-attendance/{purpose}',
    description:
      '하나의 현장에 대한 현장 최초 출근(현장 찾아 출근하기), 권한 있는 출근(내 현장 출근) 모두 승인',
  },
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
  '/v1/attendance-counts/resource-attendance-count-sum-infos/{tongPlaceUUID}': {
    path: '/v1/attendance-counts/resource-attendance-count-sum-infos/{tongPlaceUUID}',
    description: '현장 resource 기간별 attendance count 합계 조회',
  },
  '/v1/contractor-attendance-infos/{tongPlaceUUID}': {
    path: '/v1/contractor-attendance-infos/{tongPlaceUUID}',
    description: '시공사 출퇴근 내역 상세 조회',
  },
  '/v1/partner-company-attendance-infos/{tongPlaceUUID}': {
    path: '/v1/partner-company-attendance-infos/{tongPlaceUUID}',
    description: '협력사 출퇴근 내역 상세 조회',
  },
  '/v1/tong-place-attendance-infos/{tongPlaceUUID}': {
    path: '/v1/tong-place-attendance-infos/{tongPlaceUUID}',
    description: '현장 출퇴근 내역 상세 조회',
  },
  '/v1/partner-company-attendances/change-role/{role}': {
    path: '/v1/partner-company-attendances/change-role/{role}',
    description: '협력사 출근 상세보기에서 권한 변경',
  },
};
const commuteRecordsFolderPlain: APIPathWebRelationMapItemType = {};
const commuteStatusFolderPlain: APIPathWebRelationMapItemType = {};
const contractorManagementFolderPlain: APIPathWebRelationMapItemType = {
  '/v1/users/reset-password': {
    path: '/v1/users/reset-password',
    description: '비밀번호 reset',
  },
  '/v1/tong-places/find-one/{tongPlaceUUID}': {
    path: '/v1/tong-places/find-one/{tongPlaceUUID}',
    description: '현장 검색',
  },
  '/v1/tong-place-attendances/search-contractor-job-title': {
    path: '/v1/tong-place-attendances/search-contractor-job-title',
    description: '현장 시공사 직책/직종 검색',
  },
  '/v1/team/search-contractor-team': {
    path: '/v1/team/search-contractor-team',
    description: '시공사 팀 검색',
  },
  '/v1/team/search-partner-company-team': {
    path: '/v1/team/search-partner-company-team',
    description: '협력사 팀 검색',
  },
  '/v1/contractors/owner-and-co-owner/{contractorUUID}': {
    path: '/v1/contractors/owner-and-co-owner/{contractorUUID}',
    description:
      '시공사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 조회',
  },
  '/v1/contractors/owner-and-co-owner/{contractorUUID}/users/{userUUID}': {
    path: '/v1/contractors/owner-and-co-owner/{contractorUUID}/users/{userUUID}',
    description:
      '시공사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 중 특정 유저에 대한 단건 조회 API',
  },
  '/v1/tong-place-permissions/manage/{tongPlaceUUID}': {
    path: '/v1/tong-place-permissions/manage/{tongPlaceUUID}',
    description: '현장 운영자 정보 관리(수정)',
  },
  '/v1/contractor-permissions/manage/{contractorUUID}': {
    path: '/v1/contractor-permissions/manage/{contractorUUID}',
    description: '시공사 운영자 정보 관리(수정)',
  },
  '/v1/contractors/owner-and-co-owner/participants/{userUUID}/tong-places/{contractorUUID}':
    {
      path: '/v1/contractors/owner-and-co-owner/participants/{userUUID}/tong-places/{contractorUUID}',
      description:
        '시공사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager)의 참여 현장(모든 권한) 리스트 조회',
    },
  '/v1/team/contractor-team': {
    path: '/v1/team/contractor-team',
    description: '시공사 팀 생성(post) / 수정(patch)',
  },
  '/v1/contractors/search-tong-place/{contractorUUID}': {
    path: '/v1/contractors/search-tong-place/{contractorUUID}',
    description: '시공사에 소속된 전체 현장 조회',
  },
  '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}': {
    path: '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}',
    description: '협력사에 소속된 전체 현장 조회',
  },
  '/v1/contractors/logo-img/{contractorUUID}': {
    path: '/v1/contractors/logo-img/{contractorUUID}',
    description: '시공사 로고 이미지 업로드(post) / 삭제(delete)',
  },
  '/v1/contractors/update-infos': {
    path: '/v1/contractors/update-infos',
    description: '시공사 정보 수정',
  },
};
const partnerManagementFolderPlain: APIPathWebRelationMapItemType = {
  '/v1/tong-place-attendances/search-partner-company': {
    path: '/v1/tong-place-attendances/search-partner-company',
    description: '현장, 시공사 에 속한 협력사 검색',
  },
  '/v1/team/search-contractor-team': {
    path: '/v1/team/search-contractor-team',
    description: '시공사 팀 검색',
  },
  '/v1/team/search-partner-company-team': {
    path: '/v1/team/search-partner-company-team',
    description: '협력사 팀 검색',
  },
  '/v1/team/partner-company-team': {
    path: '/v1/team/partner-company-team',
    description: '협력사 팀 생성(post) / 수정(patch)',
  },
  '/v1/contractors/search-tong-place/{contractorUUID}': {
    path: '/v1/contractors/search-tong-place/{contractorUUID}',
    description: '시공사에 소속된 전체 현장 조회',
  },
  '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}': {
    path: '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}',
    description: '협력사에 소속된 전체 현장 조회',
  },
};

const departureSafeStatusFolderPlain: APIPathWebRelationMapItemType = {
  '/v1/attendance-accidents/{tongPlaceAttendanceUUID}': {
    path: '/v1/attendance-accidents/{tongPlaceAttendanceUUID}',
    description: '사고가 등록된 출근의 사고내용 조회',
  },
  '/v1/attendance-accidents/responder-permission-profile/{resource}/{resourceUUID}':
    {
      path: '/v1/attendance-accidents/responder-permission-profile/{resource}/{resourceUUID}',
      description:
        '사고 발생 조치란에서 관리자 정보를 표현할 permission profile 조회',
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
const emergencySirenFolderPlain: APIPathWebRelationMapItemType = {};
const loginFolderPlain: APIPathWebRelationMapItemType = {};
const mainFolderPlain: APIPathWebRelationMapItemType = {
  '/v1/contractors/search-tong-place/{contractorUUID}': {
    path: '/v1/contractors/search-tong-place/{contractorUUID}',
    description: '시공사에 소속된 전체 현장 조회',
  },
  '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}': {
    path: '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}',
    description: '협력사에 소속된 전체 현장 조회',
  },
  '/v1/create-tong-places-transactions/contractor/search': {
    path: '/v1/create-tong-places-transactions/contractor/search',
    description: '시공사용 현장 생성 요청 리스트 조회',
  },
};
const myPageFolderPlain: APIPathWebRelationMapItemType = {
  '/v1/files/{fileUUID}': {
    path: '/v1/files/{fileUUID}',
    description: '파일 업데이트',
  },
};
const partnerStatusFolderPlain: APIPathWebRelationMapItemType = {
  '/v1/partner-companies': {
    path: '/v1/partner-companies',
    description: '협력사 생성',
  },
  '/v1/tong-places/business-number-duplicate-check': {
    path: '/v1/tong-places/business-number-duplicate-check',
    description: '시공사 사업자 등록번호 중복 체크',
  },
};
const paymentManagementFolderPlain: APIPathWebRelationMapItemType = {
  '/v1/tong-places/find-one-with-payment-method/{tongPlaceUUID}': {
    path: '/v1/tong-places/find-one-with-payment-method/{tongPlaceUUID}',
    description: '현장 검색(결제 관리 화면에서 사용)',
  },
  '/v1/tong-places/order/{tongPlaceUUID}/subscribe-plans/{subscribePlanUUID}': {
    path: '/v1/tong-places/order/{tongPlaceUUID}/subscribe-plans/{subscribePlanUUID}',
    description: '현장 구독 결제 시작 요청',
  },
  '/v1/subscribe-plans/available/list': {
    path: '/v1/subscribe-plans/available/list',
    description: '주문 가능한 구독 플랜 조회',
  },
};
const registerFolderPlain: APIPathWebRelationMapItemType = {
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
const riskAssessmentFolderPlain: APIPathWebRelationMapItemType = {
  '/v1/tong-places/find-one/{tongPlaceUUID}': {
    path: '/v1/tong-places/find-one/{tongPlaceUUID}',
    description: '현장 검색',
  },
  '/v1/tong-place-attendances/search-partner-company': {
    path: '/v1/tong-place-attendances/search-partner-company',
    description: '현장, 시공사 에 속한 협력사 검색',
  },
  '/v1/team/search-contractor-team': {
    path: '/v1/team/search-contractor-team',
    description: '시공사 팀 검색',
  },
  '/v1/team/search-partner-company-team': {
    path: '/v1/team/search-partner-company-team',
    description: '협력사 팀 검색',
  },
  '/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}': {
    path: '/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}',
    description:
      '현장의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 조회',
  },
  '/v1/contractors/owner-and-co-owner/{contractorUUID}': {
    path: '/v1/contractors/owner-and-co-owner/{contractorUUID}',
    description:
      '시공사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 조회',
  },
  '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}': {
    path: '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}',
    description:
      '협력사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 조회',
  },
  '/v1/contractors/owner-and-co-owner/{contractorUUID}/users/{userUUID}': {
    path: '/v1/contractors/owner-and-co-owner/{contractorUUID}/users/{userUUID}',
    description:
      '시공사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 중 특정 유저에 대한 단건 조회 API',
  },
  '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}/users/{userUUID}':
    {
      path: '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}/users/{userUUID}',
      description:
        '협력사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 중 특정 유저에 대한 단건 조회 API',
    },
  '/v1/contractors/owner-and-co-owner/{contractorUUID}/search': {
    path: '/v1/contractors/owner-and-co-owner/{contractorUUID}/search',
    description:
      '시공사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 검색',
  },
  '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}/search': {
    path: '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}/search',
    description:
      '협력사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 검색',
  },
  '/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}/search': {
    path: '/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}/search',
    description:
      '현장의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 검색',
  },
  '/v1/documents/contractors/{contractorUUID}/risk-categories/major': {
    path: '/v1/documents/contractors/{contractorUUID}/risk-categories/major',
    description: '시공사 작업 공종(대분류) 검색',
  },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/risk-categories/major':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/risk-categories/major',
      description: '협력사 작업 공종(대분류) 검색',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-categories/risk-factor': {
    path: '/v1/documents/contractors/{contractorUUID}/risk-categories/risk-factor',
    description: '시공사 작업 공종(위험요인) 검색',
  },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/risk-categories/risk-factor':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/risk-categories/risk-factor',
      description: '협력사 작업 공종(위험요인) 검색',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-categories/major':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-categories/major',
      description: '협력사 작업공종 대분류 생성',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-categories/major/{majorCategoryUUID}/sub':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-categories/major/{majorCategoryUUID}/sub',
      description: '시공사 작업공종 소분류 생성',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-categories/major/{majorCategoryUUID}/sub':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-categories/major/{majorCategoryUUID}/sub',
      description: '협력사 작업공종 소분류 생성',
    },
  '/v1/documents/contractors/{contractorUUID}': {
    path: '/v1/documents/contractors/{contractorUUID}',
    description: '시공사 최초 위험성 평가 문서 생성',
  },
  '/v1/documents/partner-companies/{partnerCompanyUUID}': {
    path: '/v1/documents/partner-companies/{partnerCompanyUUID}',
    description: '협력사 최초 위험성 평가 문서 생성',
  },
  '/v1/documents/tong-places/{tongPlaceUUID}': {
    path: '/v1/documents/tong-places/{tongPlaceUUID}',
    description: '단독현장 최초 위험성 평가 문서 생성',
  },
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}': {
    path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}',
    description: '위험성 평가 문서 리스트 조회',
  },
  '/v1/documents/organizations/{tongPlaceUUID}/aggregations/approve-data': {
    path: '/v1/documents/organizations/{tongPlaceUUID}/aggregations/approve-data',
    description: '위험성 평가 현장 협력사 목록, 협력사, 현장 조회',
  },
  '/v1/documents/contractors/{contractorUUID}/risk-categories/major/{majorCategoryUUID}/sub/{subCategoryUUID}':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-categories/major/{majorCategoryUUID}/sub/{subCategoryUUID}',
      description:
        '시공사 작업공종 대분류 삭제(포함된 소분류, 위험요인, 개선대책까지)',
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
  '/v1/documents/tong-places/document/{documentId}/tong-places/{tongPlaceUUID}/approval-lines/approval-items/{approvalItemId}':
    {
      path: '/v1/documents/tong-places/document/{documentId}/tong-places/{tongPlaceUUID}/approval-lines/approval-items/{approvalItemId}',
      description: '현장 문서 서명',
    },
  '/v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-level':
    {
      path: '/v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-level',
      description: '시공사 수시 위험성 평가 문서(위험강도) 생성',
    },
  '/v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-frequency':
    {
      path: '/v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-frequency',
      description: '시공사 수시 위험성 평가 문서(위험빈도) 생성',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-level':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-level',
      description: '협력사 수시 위험성 평가 문서(위험강도) 생성',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-frequency':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-frequency',
      description: '협력사 수시 위험성 평가 문서(위험빈도) 생성',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/occasional-risk-assessments/risk-level':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/occasional-risk-assessments/risk-level',
      description: '단독현장 수시 위험성 평가 문서(위험강도) 생성',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/occasional-risk-assessments/risk-frequency':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/occasional-risk-assessments/risk-frequency',
      description: '단독현장 수시 위험성 평가 문서(위험빈도) 생성',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/review-items':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/review-items',
      description: '시공사 위험성평가 검토사항 추가(post) / 삭제(delete)',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/review-items':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/review-items',
      description: '협력사 위험성평가 검토사항 추가(post) / 삭제(delete)',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/review-items':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/review-items',
      description: '현장 위험성평가 검토사항 추가(post) / 삭제(delete)',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/optional-information/circuit-acceptable-points':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/optional-information/circuit-acceptable-points',
      description: '시공사 위험성평가 순회점검사항 추가(post) / 삭제(delete)',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/optional-information/circuit-acceptable-points':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/optional-information/circuit-acceptable-points',
      description: '협력사 위험성평가 순회점검사항 추가(post) / 삭제(delete)',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/optional-information/circuit-acceptable-points':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/optional-information/circuit-acceptable-points',
      description: '현장 위험성평가 순회점검사항 추가(post) / 삭제(delete)',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/optional-information/a-cha-accidents':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/optional-information/a-cha-accidents',
      description: '시공사 위험성평가 아차사고 추가(post) / 삭제 (delete)',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/optional-information/a-cha-accidents':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/optional-information/a-cha-accidents',
      description: '협력사 위험성평가 아차사고 추가(post) / 삭제 (delete)',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/optional-information/a-cha-accidents':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/optional-information/a-cha-accidents',
      description: '현장 위험성평가 아차사고 추가(post) / 삭제 (delete)',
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
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/additional-accidents':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/additional-accidents',
      description: '현장 위험성평가 추가위험요인 추가(post) / 수정(patch)',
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

  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/additional-risk-factors':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/additional-risk-factors',
      description: '현장 위험성평가 추가위험요인 삭제',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/take-action-results':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/take-action-results',
      description:
        '시공사 위험성평가 조치결과(이행확인) 추가(post) / 삭제(delete) / 수정(patch)',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/take-action-results':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}/take-action-results',
      description:
        '협력사 위험성평가 조치결과(이행확인) 추가(post) / 삭제(delete) / 수정(patch)',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/take-action-results':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/take-action-results',
      description:
        '현장 위험성평가 조치결과(이행확인) 추가(post) / 삭제(delete) / 수정(patch)',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}',
      description: '시공사 위험성평가, tbm 삭제(soft remove)',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}',
      description: '협력사 위험성평가, tbm 삭제(soft remove)',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}',
      description: '현장 위험성평가, tbm 삭제(soft remove)',
    },

  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}':
    {
      path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}',
      description: '위험성 평가 문서 상세 조회',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{documentId}/duration':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{documentId}/duration',
      description: '시공사 위험성 평가 문서 작업기간 수정',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{documentId}/duration':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{documentId}/duration',
      description: '협력사 위험성 평가 문서 작업기간 수정',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{documentId}/duration':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{documentId}/duration',
      description: '현장의 위험성 평가 문서 작업기간 수정',
    },
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/confirm-list/{documentId}':
    {
      path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/confirm-list/{documentId}',
      description: '위험성 평가 및 TBM 문서 확인',
    },
  '/v1/tong-place-attendances/search-contractor': {
    path: '/v1/tong-place-attendances/search-contractor',
    description: '현장 시공사 검색',
  },
  '/v1/approval-lines/tong-places/{tongPlaceUUID}/partner-companies': {
    path: '/v1/approval-lines/tong-places/{tongPlaceUUID}/partner-companies',
    description: '현장 결제라인 생성시 결제자 검색(협력사검색)',
  },
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}/confirm-list':
    {
      path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}/confirm-list',
      description:
        '종료된 위험성 평가 문서 기간에 따른 확인자&미확인자 리스트 조회',
    },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{documentId}/construction-types':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{documentId}/construction-types',
      description: '시공사 위험성 평가 문서 작업공종 수정(최초랑 정기만)',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{documentId}/construction-types':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{documentId}/construction-types',
      description: '협력사 위험성 평가 문서 작업공종 수정(최초랑 정기만)',
    },
};
const safetyEducationManagementFolder: APIPathWebRelationMapItemType = {
  '/v1/tong-places/find-one/{tongPlaceUUID}': {
    path: '/v1/tong-places/find-one/{tongPlaceUUID}',
    description: '현장 검색',
  },
  '/v1/safety-educations': {
    path: '/v1/safety-educations',
    description: '안전교육 교육 구분 및 교육내용 템플릿 데이터 조회',
  },
  '/v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}':
    {
      path: '/v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}',
      description: '시공사 안전교육 생성',
    },
  '/v1/safety-educations/list/{tongPlaceUUID}': {
    path: '/v1/safety-educations/list/{tongPlaceUUID}',
    description: '안전교육 리스트 조회',
  },
  '/v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}': {
    path: '/v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}',
    description: '안전교육 상세 조회',
  },
  '/v1/safety-educations/document/{documentId}/tong-places/{tongPlaceUUID}/approval-lines/approval-items/{approvalItemId}':
    {
      path: '/v1/safety-educations/document/{documentId}/tong-places/{tongPlaceUUID}/approval-lines/approval-items/{approvalItemId}',
      description: '안전교육 서명',
    },
  '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/education-times':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/education-times',
      description: '안전교육 교육시간 수정',
    },
  '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/education-date':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/education-date',
      description: '안전교육 교육일 수정',
    },
  '/v1/safety-educations/over-month/{monthCount}/list/{tongPlaceUUID}': {
    path: '/v1/safety-educations/over-month/{monthCount}/list/{tongPlaceUUID}',
    description: '안전교육(정기교육) 1개월 초과자 리스트 조회',
  },
  '/v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/{safetyEducationId}':
    {
      path: '/v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/{safetyEducationId}',
      description: '시공사 안전교육 삭제',
    },
  '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/all-properties':
    {
      path: '/v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/all-properties',
      description: '안전교육 전체 데이터 수정',
    },
};
const searchSiteFolder: APIPathWebRelationMapItemType = {
  '/v1/tong-place-attendances/search-partner-company': {
    path: '/v1/tong-place-attendances/search-partner-company',
    description: '현장, 시공사 에 속한 협력사 검색',
  },
  '/v1/tong-places/create-tong-place-transaction': {
    path: '/v1/tong-places/create-tong-place-transaction',
    description: '현장 transaction 생성',
  },
  '/v1/partner-companies': {
    path: '/v1/partner-companies',
    description: '협력사 생성',
  },
  '/v1/tong-place-attendances': {
    path: '/v1/tong-place-attendances',
    description: '현장찾아 출근하기',
  },
  '/v1/tong-places/business-number-duplicate-check': {
    path: '/v1/tong-places/business-number-duplicate-check',
    description: '시공사 사업자 등록번호 중복 체크',
  },
  '/v1/job-titles/{creator}': {
    path: '/v1/job-titles/{creator}',
    description: 'job title 생성',
  },
  '/v1/team/search-contractor-team': {
    path: '/v1/team/search-contractor-team',
    description: '시공사 팀 검색',
  },
  '/v1/team/search-partner-company-team': {
    path: '/v1/team/search-partner-company-team',
    description: '협력사 팀 검색',
  },
  '/v1/tong-places/existing-contractor': {
    path: '/v1/tong-places/existing-contractor',
    description: '현장 생성 기존 시공사 검색',
  },
};

const selectPermissionFolderPlain: APIPathWebRelationMapItemType = {};
const siteManagementFolder: APIPathWebRelationMapItemType = {
  '/v1/users/reset-password': {
    path: '/v1/users/reset-password',
    description: '비밀번호 reset',
  },
  '/v1/tong-places/find-one/{tongPlaceUUID}': {
    path: '/v1/tong-places/find-one/{tongPlaceUUID}',
    description: '현장 검색',
  },
  '/v1/tong-place-attendances/search-partner-company': {
    path: '/v1/tong-place-attendances/search-partner-company',
    description: '현장, 시공사 에 속한 협력사 검색',
  },
  '/v1/tong-places/manage/{tongPlaceUUID}/info': {
    path: '/v1/tong-places/manage/{tongPlaceUUID}/info',
    description: '기본 현장 정보 관리에서 현장 정보 수정',
  },
  '/v1/tong-place-attendances/search-contractor-job-title': {
    path: '/v1/tong-place-attendances/search-contractor-job-title',
    description: '현장 시공사 직책/직종 검색',
  },
  '/v1/tong-places/tong-place-number-duplicate-check': {
    path: '/v1/tong-places/tong-place-number-duplicate-check',
    description: '현장 전화번호 중복 체크',
  },
  '/v1/team/search-contractor-team': {
    path: '/v1/team/search-contractor-team',
    description: '시공사 팀 검색',
  },
  '/v1/team/search-partner-company-team': {
    path: '/v1/team/search-partner-company-team',
    description: '협력사 팀 검색',
  },
  '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}': {
    path: '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}',
    description:
      '협력사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 조회',
  },
  '/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}': {
    path: '/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}',
    description:
      '현장의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 조회',
  },
  '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}/users/{userUUID}':
    {
      path: '/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}/users/{userUUID}',
      description:
        '협력사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 중 특정 유저에 대한 단건 조회 API',
    },
  '/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}/users/{userUUID}': {
    path: '/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}/users/{userUUID}',
    description:
      '현장의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 중 특정 유저에 대한 단건 조회 API',
  },
  '/v1/partner-company-permissions/manage/{partnerCompanyUUID}': {
    path: '/v1/partner-company-permissions/manage/{partnerCompanyUUID}',
    description: '협력사 운영자 정보 관리(수정)',
  },
  '/v1/tong-place-permissions/manage/{tongPlaceUUID}': {
    path: '/v1/tong-place-permissions/manage/{tongPlaceUUID}',
    description: '현장 운영자 정보 관리(수정)',
  },
  '/v1/contractors/{contractorUUID}/participants': {
    path: '/v1/contractors/{contractorUUID}/participants',
    description:
      '시공사에 소속된(출근한적이 있어서 Permission(권한)에 시공사 세팅된) 모든 유저 리스트 조회',
  },
  '/v1/partner-companies/{partnerCompanyUUID}/participants': {
    path: '/v1/partner-companies/{partnerCompanyUUID}/participants',
    description:
      '협력사에 소속된(출근한적이 있어서 Permission(권한)에 협력사 세팅된) 모든 유저 리스트 조회',
  },
  '/v1/tong-places/{tongPlaceUUID}/participants': {
    path: '/v1/tong-places/{tongPlaceUUID}/participants',
    description:
      '현장에 소속된(출근한적이 있어서 Permission(권한)에 현장 세팅된) 모든 유저 리스트 조회',
  },
  '/v1/partner-companies/soft/{partnerCompanyUUID}': {
    path: '/v1/partner-companies/soft/{partnerCompanyUUID}',
    description: '협력사 제거(Soft Remove)',
  },
  '/v1/partner-companies/partnerCompany/{partnerCompanyUUID}/name': {
    path: '/v1/partner-companies/partnerCompany/{partnerCompanyUUID}/name',
    description: '협력사 이름 변경',
  },
  '/v1/approval-lines/search/authorized-person': {
    path: '/v1/approval-lines/search/authorized-person',
    description: '결재 라인 생성 결재자 조회',
  },
  '/v1/approval-lines/{tongPlaceUUID}': {
    path: '/v1/approval-lines/{tongPlaceUUID}',
    description: '현장 결재 라인 생성(post) / 조회(get)',
  },
  '/v1/approval-lines/update-pin-state': {
    path: '/v1/approval-lines/update-pin-state',
    description: '결재 라인 핀(고정) 상태 변경',
  },
  '/v1/approval-lines/{tongPlaceUUID}/{approvalLineUUID}': {
    path: '/v1/approval-lines/{tongPlaceUUID}/{approvalLineUUID}',
    description: '결재 라인 삭제',
  },
  '/v1/tong-place-attendances/search-contractor': {
    path: '/v1/tong-place-attendances/search-contractor',
    description: '현장 시공사 검색',
  },
  '/v1/approval-lines/tong-places/{tongPlaceUUID}/partner-companies': {
    path: '/v1/approval-lines/tong-places/{tongPlaceUUID}/partner-companies',
    description: '현장 결제라인 생성시 결제자 검색(협력사검색)',
  },
};
const tbmFolderPlain: APIPathWebRelationMapItemType = {
  '/v1/tong-places/find-one/{tongPlaceUUID}': {
    path: '/v1/tong-places/find-one/{tongPlaceUUID}',
    description: '현장 검색',
  },
  '/v1/contractors/search-tong-place/{contractorUUID}': {
    path: '/v1/contractors/search-tong-place/{contractorUUID}',
    description: '시공사에 소속된 전체 현장 조회',
  },
  '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}': {
    path: '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}',
    description: '협력사에 소속된 전체 현장 조회',
  },
  '/v1/approval-lines/{tongPlaceUUID}': {
    path: '/v1/approval-lines/{tongPlaceUUID}',
    description: '현장 결재 라인 조회(get)',
  },
  '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}': {
    path: '/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}',
    description: '위험성 평가 문서 리스트 조회',
  },
  '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}':
    {
      path: '/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}',
      description: '시공사 위험성평가, tbm 삭제(soft remove)',
    },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}',
      description: '협력사 위험성평가, tbm 삭제(soft remove)',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}',
      description: '현장 위험성평가, tbm 삭제(soft remove)',
    },
  '/v1/documents/tbm-documents/{tongPlaceUUID}': {
    path: '/v1/documents/tbm-documents/{tongPlaceUUID}',
    description: 'TBM 문서 리스트 조회',
  },
  '/v1/documents/tbm-documents/organizations/{tongPlaceUUID}/aggregations/approve-data':
    {
      path: '/v1/documents/tbm-documents/organizations/{tongPlaceUUID}/aggregations/approve-data',
      description: 'TBM 평가 현장 협력사 목록, 협력사, 현장 조회',
    },
  '/v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}': {
    path: '/v1/documents/tbm-documents/{tongPlaceUUID}/detail/{documentId}',
    description: 'TBM 문서 상세 조회',
  },
  '/v1/documents/contractors/{contractorUUID}/tbm-assessments': {
    path: '/v1/documents/contractors/{contractorUUID}/tbm-assessments',
    description: '시공사 TBM 문서 생성',
  },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments': {
    path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments',
    description: '협력사 TBM 문서 생성',
  },
  '/v1/documents/tong-places/{tongPlaceUUID}/tbm-assessments': {
    path: '/v1/documents/tong-places/{tongPlaceUUID}/tbm-assessments',
    description: '현장 TBM 문서 생성',
  },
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

  '/v1/documents/tong-places/{tongPlaceUUID}/tbm-assessments/{documentId}/tbm-images':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/tbm-assessments/{documentId}/tbm-images',
      description: '현장 TBM 문서에 이미지 추가(patch) / 삭제(delete)',
    },
  '/v1/documents/contractors/{contractorUUID}/tbm-assessments/{documentId}': {
    path: '/v1/documents/contractors/{contractorUUID}/tbm-assessments/{documentId}',
    description: '시공사 TBM 문서 수정(작업일,위험요인,개선대책,작업내용)',
  },
  '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments/{documentId}':
    {
      path: '/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments/{documentId}',
      description: '협력사 TBM 문서 수정(작업일,위험요인,개선대책,작업내용)',
    },
  '/v1/documents/tong-places/{tongPlaceUUID}/tbm-assessments/{documentId}': {
    path: '/v1/documents/tong-places/{tongPlaceUUID}/tbm-assessments/{documentId}',
    description: '현장 TBM 문서 수정(작업일,위험요인,개선대책,작업내용)',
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
  '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/a-cha-accidents':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/a-cha-accidents',
      description: '현장 TBM 아차사고 추가',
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
  '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/a-cha-accidents/{aChaAccidentId}':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/a-cha-accidents/{aChaAccidentId}',
      description: '현장 TBM 아차사고 삭제',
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
  '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/notes':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/notes',
      description: '현장 TBM 비고 추가',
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
  '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/notes/{noteId}':
    {
      path: '/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/notes/{noteId}',
      description: '현장 TBM 비고 삭제',
    },
};
const viewSiteListFolder: APIPathWebRelationMapItemType = {
  '/v1/tong-places/create-tong-place-transaction': {
    path: '/v1/tong-places/create-tong-place-transaction',
    description: '현장 transaction 생성',
  },
  '/v1/contractors/search-tong-place/{contractorUUID}': {
    path: '/v1/contractors/search-tong-place/{contractorUUID}',
    description: '시공사에 소속된 전체 현장 조회',
  },
  '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}': {
    path: '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}',
    description: '협력사에 소속된 전체 현장 조회',
  },
  '/v1/create-tong-places-transactions/contractor/tong-places/allow-states': {
    path: '/v1/create-tong-places-transactions/contractor/tong-places/allow-states',
    description: '시공사용 현장 허용',
  },
  '/v1/create-tong-places-transactions/contractor/search': {
    path: '/v1/create-tong-places-transactions/contractor/search',
    description: '시공사용 현장 생성 요청 리스트 조회',
  },
};

const workerFeedbackFolder: APIPathWebRelationMapItemType = {
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back': {
    path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back',
    description: '종사자 의견청취 작성(처리전, 처리후)',
  },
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
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/permission-profiles/me': {
    path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/permission-profiles/me',
    description:
      '종사자 의견청취 처리자, 신고자 세팅용 본인의 현장 권한프로필 조회',
  },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/public/list': {
    path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/public/list',
    description: '현장의 종사자 의견청취 리스트 조회',
  },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/all/list': {
    path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/all/list',
    description: '현장의 종사자 의견청취 리스트 조회',
  },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/{employeeFeedBackUUID}/is-public':
    {
      path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/{employeeFeedBackUUID}/is-public',
      description: '종사자 의견청취 공개 상태 수정(토글)',
    },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/before/{employeeFeedBackUUID}/infos':
    {
      path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/before/{employeeFeedBackUUID}/infos',
      description: '종사자 의견청취(처리전 의견청취) 수정',
    },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/after/{employeeFeedBackUUID}/infos':
    {
      path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/after/{employeeFeedBackUUID}/infos',
      description: '종사자 의견청취(처리후 의견청취) 수정',
    },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/{employeeFeedBackUUID}':
    {
      path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/{employeeFeedBackUUID}',
      description: '현장의 종사자 의견청취(처리전) 삭제',
    },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/public/list/{employeeFeedBackUUID}':
    {
      path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/public/list/{employeeFeedBackUUID}',
      description: '공개된 현장의 종사자 의견청취 단건 상세조회',
    },
  '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/all/list/{employeeFeedBackUUID}':
    {
      path: '/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/all/list/{employeeFeedBackUUID}',
      description: '공개된 현장의 종사자 의견청취 단건 상세조회',
    },
};

const workerManagementFolder: APIPathWebRelationMapItemType = {
  '/v1/tong-places/manage/{tongPlaceUUID}/info': {
    path: '/v1/tong-places/manage/{tongPlaceUUID}/info',
    description: '기본 현장 정보 관리에서 현장 정보 수정',
  },
  '/v1/team/search-contractor-team': {
    path: '/v1/team/search-contractor-team',
    description: '시공사 팀 검색',
  },
  '/v1/team/search-partner-company-team': {
    path: '/v1/team/search-partner-company-team',
    description: '협력사 팀 검색',
  },
  '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}': {
    path: '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}',
    description: '현장 resource별 attendance count 조회',
  },
  '/v1/tong-place-permission-profiles/search/workers': {
    path: '/v1/tong-place-permission-profiles/search/workers',
    description: '근로자 조회 (근로자 관리-근로자 목록)',
  },
  '/v1/tong-place-permission-profiles/get-user-permission-profile': {
    path: '/v1/tong-place-permission-profiles/get-user-permission-profile',
    description: '유저의 특정 현장 permission profile 조회',
  },
  '/v1/tong-place-permission-profiles/{tongPlacePermissionProfileUUID}': {
    path: '/v1/tong-place-permission-profiles/{tongPlacePermissionProfileUUID}',
    description: '현장 프로필 업데이트',
  },
  '/v1/files/{fileUUID}': {
    path: '/v1/files/{fileUUID}',
    description: '파일 업데이트',
  },
  '/v1/tong-place-permission-profiles/search/workers-with-files': {
    path: '/v1/tong-place-permission-profiles/search/workers-with-files',
    description: '근로자 조회 (근로자 관리-근로자 서류 관리)',
  },
  '/v1/tong-place-permission-profiles/agreement/{fileUUID}': {
    path: '/v1/tong-place-permission-profiles/agreement/{fileUUID}',
    description: '현장서류에 등록된 동의 항목 내용(agreementJson) 조회',
  },
};

const workerListFolder: APIPathWebRelationMapItemType = {
  '/v1/tong-place-attendances/search-partner-company': {
    path: '/v1/tong-place-attendances/search-partner-company',
    description: '현장, 시공사 에 속한 협력사 검색',
  },
  '/v1/tong-place-attendances/search-contractor-job-title': {
    path: '/v1/tong-place-attendances/search-contractor-job-title',
    description: '현장 시공사 직책/직종 검색',
  },
  '/v1/team/search-contractor-team': {
    path: '/v1/team/search-contractor-team',
    description: '시공사 팀 검색',
  },
  '/v1/team/search-partner-company-team': {
    path: '/v1/team/search-partner-company-team',
    description: '협력사 팀 검색',
  },
  '/v1/tong-place-permission-profiles/search/workers': {
    path: '/v1/tong-place-permission-profiles/search/workers',
    description: '근로자 조회 (근로자 관리-근로자 목록)',
  },
  '/v1/tong-place-attendances/search-contractor': {
    path: '/v1/tong-place-attendances/search-contractor',
    description: '현장 시공사 검색',
  },
  '/v1/users/create-short-url': {
    path: '/v1/users/create-short-url',
    description: '신규 동의 링크 발송',
  },
  '/v1/partner-companies/infos': {
    path: '/v1/partner-companies/infos',
    description: '협력사 정보 조회',
  },
  '/v1/users/create-short-url-group': {
    path: '/v1/users/create-short-url-group',
    description: '신규 동의 링크 단체 발송',
  },
  '/v1/contractors/infos': {
    path: '/v1/contractors/infos',
    description: '시공사 정보 조회',
  },
};
const ConstructionOperationsManager: APIPathWebRelationMapItemType = {
  '/v1/contractor-permissions/manage/{contractorUUID}': {
    path: '/v1/contractor-permissions/manage/{contractorUUID}',
    description: '시공사 운영자 정보 관리(수정)',
  },
  '/v1/contractors/{contractorUUID}/participants': {
    path: '/v1/contractors/{contractorUUID}/participants',
    description:
      '시공사에 소속된(출근한적이 있어서 Permission(권한)에 시공사 세팅된) 모든 유저 리스트 조회',
  },
  '/v1/partner-companies/{partnerCompanyUUID}/participants': {
    path: '/v1/partner-companies/{partnerCompanyUUID}/participants',
    description:
      '협력사에 소속된(출근한적이 있어서 Permission(권한)에 협력사 세팅된) 모든 유저 리스트 조회',
  },
  '/v1/tong-places/{tongPlaceUUID}/participants': {
    path: '/v1/tong-places/{tongPlaceUUID}/participants',
    description:
      '현장에 소속된(출근한적이 있어서 Permission(권한)에 현장 세팅된) 모든 유저 리스트 조회',
  },
};

const ContractorWithdrawalRequest: APIPathWebRelationMapItemType = {};
const EmergencySiren: APIPathWebRelationMapItemType = {
  '/v1/emergency-sirens/settings/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}':
    {
      path: '/v1/emergency-sirens/settings/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}',
      description: '위급 사이렌 생성',
    },
};

const HeadquartersNotifications: APIPathWebRelationMapItemType = {};
const Login = {
  '/v1/users/sign-in': {
    path: '/v1/users/sign-in',
    description: '유저 로그인',
  },
  '/v1/users/reset-password': {
    path: '/v1/users/reset-password',
    description: '비밀번호 reset',
  },
  '/v1/tong-places/create-tong-place-transaction': {
    path: '/v1/tong-places/create-tong-place-transaction',
    description: '현장 transaction 생성',
  },
  '/v1/tong-places/accessible-with-infos/all': {
    path: '/v1/tong-places/accessible-with-infos/all',
    description:
      '로그인 한 유저의 허용, 대기중, 비허용된 tong place, contractor, attendance info 조회',
  },
  '/v1/create-tong-places-transactions/user/search': {
    path: '/v1/create-tong-places-transactions/user/search',
    description: '로그인 한 유저의 현장 생성 요청 리스트 조회',
  },
};

const MachineManagement: APIPathWebRelationMapItemType = {};
const Main = {
  '/v1/tong-places/find-one-with-payment-method/{tongPlaceUUID}': {
    path: '/v1/tong-places/find-one-with-payment-method/{tongPlaceUUID}',
    description: '현장 검색(결제 관리 화면에서 사용)',
  },
  '/v1/tong-places/create-tong-place-transaction': {
    path: '/v1/tong-places/create-tong-place-transaction',
    description: '현장 transaction 생성',
  },
  '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}': {
    path: '/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}',
    description: '현장 resource별 attendance count 조회',
  },
  '/v1/contractors/search-tong-place/{contractorUUID}': {
    path: '/v1/contractors/search-tong-place/{contractorUUID}',
    description: '시공사에 소속된 전체 현장 조회',
  },
  '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}': {
    path: '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}',
    description: '협력사에 소속된 전체 현장 조회',
  },
  '/v1/users/recover': {
    path: '/v1/users/recover',
    description: '계정 복구',
  },
  '/v1/create-tong-places-transactions/contractor/find-count': {
    path: '/v1/create-tong-places-transactions/contractor/find-count',
    description: '시공사용 현장 생성 대기 카운트 조회',
  },
};

const MyPage: APIPathWebRelationMapItemType = {
  '/v1/users/reset-password': {
    path: '/v1/users/reset-password',
    description: '비밀번호 reset',
  },
  '/v1/profiles': {
    path: '/v1/profiles',
    description: '프로필 업데이트',
  },
  '/v1/profiles/remove-profile-img': {
    path: '/v1/profiles/remove-profile-img',
    description: '프로필 이미지 삭제',
  },
  '/v1/users': {
    path: '/v1/users',
    description: '유저 회원탈퇴',
  },
  '/v1/profiles/me': {
    path: '/v1/profiles/me',
    description: '내 프로필 조회(파일리스트와 함께)',
  },
};

const OverallAttendanceManagement: APIPathWebRelationMapItemType = {};
const OverallEmployeeManagement: APIPathWebRelationMapItemType = {};
const OverallRiskAssessment: APIPathWebRelationMapItemType = {};
const OverallSafetyEducationManagement: APIPathWebRelationMapItemType = {};
const OverallTBM: APIPathWebRelationMapItemType = {};
const PaymentTest: APIPathWebRelationMapItemType = {};
const Register: APIPathWebRelationMapItemType = {
  '/v1/users/sign-in': {
    path: '/v1/users/sign-in',
    description: '유저 로그인',
  },
  '/v1/users/set-password': {
    path: '/v1/users/set-password',
    description: '유저 비밀번호 업데이트',
  },
  '/v1/users/profile-initialize': {
    path: '/v1/users/profile-initialize',
    description: '유저 프로필 생성',
  },
  '/v1/users/terms-of-service-agreement': {
    path: '/v1/users/terms-of-service-agreement',
    description: '유저 이용약관 동의여부 변경',
  },
  '/v1/users/signature-initialize': {
    path: '/v1/users/signature-initialize',
    description: '유저 서명 초기화',
  },
  '/v1/users/create-temporary-access-token': {
    path: '/v1/users/create-temporary-access-token',
    description: '유저 임시 토큰 생성 (회원가입시에만 사용)',
  },
};

const ResetPassword: APIPathWebRelationMapItemType = {
  '/v1/users/reset-password': {
    path: '/v1/users/reset-password',
    description: '비밀번호 reset',
  },
};

const SafetyInspection: APIPathWebRelationMapItemType = {};
const SafetyWorkPermit: APIPathWebRelationMapItemType = {};
const SearchSite: APIPathWebRelationMapItemType = {
  '/v1/tong-places/search-with-contractor': {
    path: '/v1/tong-places/search-with-contractor',
    description: '현장 키워드 검색',
  },
  '/v1/tong-place-attendances/search-contractor-job-title': {
    path: '/v1/tong-place-attendances/search-contractor-job-title',
    description: '현장 시공사 직책/직종 검색',
  },
  '/v1/tong-places/accessible-with-infos/all': {
    path: '/v1/tong-places/accessible-with-infos/all',
    description:
      '로그인 한 유저의 허용, 대기중, 비허용된 tong place, contractor, attendance info 조회',
  },
};

const SelectPermission: APIPathWebRelationMapItemType = {
  '/v1/tong-places/create-tong-place-transaction': {
    path: '/v1/tong-places/create-tong-place-transaction',
    description: '현장 transaction 생성',
  },
  '/v1/contractors/search-tong-place/{contractorUUID}': {
    path: '/v1/contractors/search-tong-place/{contractorUUID}',
    description: '시공사에 소속된 전체 현장 조회',
  },
  '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}': {
    path: '/v1/partner-companies/search-tong-place/{partnerCompanyUUID}',
    description: '협력사에 소속된 전체 현장 조회',
  },
  '/v1/contractors/infos': {
    path: '/v1/contractors/infos',
    description: '시공사 정보 조회',
  },
  '/v1/create-tong-places-transactions/user/search': {
    path: '/v1/create-tong-places-transactions/user/search',
    description: '로그인 한 유저의 현장 생성 요청 리스트 조회',
  },
  '/v1/status/normal-announcements': {
    path: '/v1/status/normal-announcements',
    description: '서버 일반 공지 리스트 조회',
  },
};

const ServiceMaintenance: APIPathWebRelationMapItemType = {};

const SettingSite = {
  '/v1/tong-places/accessible-with-infos/all': {
    path: '/v1/tong-places/accessible-with-infos/all',
    description:
      '로그인 한 유저의 허용, 대기중, 비허용된 tong place, contractor, attendance info 조회',
  },
};

const SiteComparisonEvaluation: APIPathWebRelationMapItemType = {};
const SuccessPage: APIPathWebRelationMapItemType = {};
const WorkReport: APIPathWebRelationMapItemType = {};

export const ApiDocumentWebDescriptionItems = {
  s3GetCognitoPlain,
  announcementsFolderPlain,
  commonFolderPlain,
  commuteManagementFolderPlain,
  commuteRecordsFolderPlain,
  commuteStatusFolderPlain,
  contractorManagementFolderPlain,
  partnerManagementFolderPlain,
  departureSafeStatusFolderPlain,
  emergencySirenFolderPlain,
  loginFolderPlain,
  mainFolderPlain,
  myPageFolderPlain,
  partnerStatusFolderPlain,
  paymentManagementFolderPlain,
  registerFolderPlain,
  riskAssessmentFolderPlain,
  safetyEducationManagementFolder,
  searchSiteFolder,
  selectPermissionFolderPlain,
  siteManagementFolder,
  tbmFolderPlain,
  viewSiteListFolder,
  workerFeedbackFolder,
  workerManagementFolder,
  workerListFolder,
  ConstructionOperationsManager,
  ContractorWithdrawalRequest,
  EmergencySiren,
  HeadquartersNotifications,
  Login,
  MachineManagement,
  Main,
  MyPage,
  OverallAttendanceManagement,
  OverallEmployeeManagement,
  OverallRiskAssessment,
  OverallSafetyEducationManagement,
  OverallTBM,
  PaymentTest,
  Register,
  ResetPassword,
  SafetyInspection,
  SafetyWorkPermit,
  SearchSite,
  SelectPermission,
  ServiceMaintenance,
  SettingSite,
  SiteComparisonEvaluation,
  SuccessPage,
  WorkReport,
};
