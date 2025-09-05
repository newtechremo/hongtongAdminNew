import { getKeysFromEnum } from '../../../utils/EnumUtil';
import { USER_TYPE } from '../../users/enum/user-type.enum';

export const AnnouncementTargetAudienceEnum = {
  TONG_PLACE_ALL_MEMBER: 'TONG_PLACE_ALL_MEMBER',
  TONG_PLACE_ALL_MANAGER: 'TONG_PLACE_ALL_MANAGER',
  EACH_AGENCY: 'EACH_AGENCY',
  ALL_TONG_PLACE: 'ALL_TONG_PLACE',
} as const;
export type AnnouncementTargetAudienceType =
  keyof typeof AnnouncementTargetAudienceEnum;
export const AnnouncementTargetAudienceSwaggerEnum = {
  TONG_PLACE_ALL_MEMBER: `해당현장 모든 역할대상(${getKeysFromEnum(USER_TYPE)
    .filter((key) => key !== USER_TYPE.ADMIN)
    .join(',')})`,
  TONG_PLACE_ALL_MANAGER: `해당현장 모든 관리자 역할대상(${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER})`,
  EACH_AGENCY: `해당 현장의 업체별(협력사, 시공사) 전송이며 선택된 대상조직에 대해서 전체, 관리자, 근로자 전달이 가능.`,
  ALL_TONG_PLACE:
    '모든 현장 전달사항으로 시공사의 현장들에 있는 모든 유저에게 전달.',
} as const;

export const AnnouncementTargetPermission = Object.freeze({
  allManager: [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER],
  commonMember: [USER_TYPE.COMMON_MEMBER],
  allMember: [
    USER_TYPE.OWNER,
    USER_TYPE.CO_OWNER,
    USER_TYPE.MANAGER,
    USER_TYPE.COMMON_MEMBER,
    USER_TYPE.VIEWER,
  ],
});
export const AnnouncementTypeEnum = {
  CONTRACTOR_ANNOUNCEMENT: 'CONTRACTOR_ANNOUNCEMENT',
  TONG_PLACE_ANNOUNCEMENT: 'TONG_PLACE_ANNOUNCEMENT',
  HEAD_QUARTERS_ANNOUNCEMENT: 'HEAD_QUARTERS_ANNOUNCEMENT',
} as const;
export const AnnouncementTypeSwaggerEnum = {
  CONTRACTOR_ANNOUNCEMENT: '전달사항(공지)',
  TONG_PLACE_ANNOUNCEMENT:
    '현장 전달사항(공지). 시공사 관리자만 생성하는 전달사항.',
  HEAD_QUARTERS_ANNOUNCEMENT:
    '본사 전달사항(공지). 시공사 관리자만 작성 가능하며 출근 여부와 상관 없이 볼 수 있으며 FCM 전송 또한 출근 여부와 상관없이 권한자에게 전부 전송.',
} as const;
export type AnnouncementType = keyof typeof AnnouncementTypeEnum;
export const AnnouncementEachAgencyTargetAudienceEnum = {
  ALL: 'ALL',
  ALL_MANAGER: 'ALL_MANAGER',
  COMMON_MEMBER: 'COMMON_MEMBER',
} as const;
export type AnnouncementEachAgencyTargetAudienceType =
  keyof typeof AnnouncementEachAgencyTargetAudienceEnum;
export const AnnouncementEachAgencyTargetAudienceSwaggerEnum = {
  ALL: `전체 ${AnnouncementTargetPermission.allMember}`,
  ALL_MANAGER: `관리자만 ${AnnouncementTargetPermission.allManager}`,
  COMMON_MEMBER: `근로자만 ${AnnouncementTargetPermission.commonMember}`,
} as const;
