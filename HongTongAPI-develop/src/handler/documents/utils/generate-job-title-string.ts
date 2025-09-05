import {
  HongTongAttendanceInfoEntity,
  HongTongPermissionProfileEntity,
} from '../../../base/hongTongBaseEntity';
import { JobTitle } from '../../job-titles/entities/job-title.entity';
import { ContractorPermissionProfile } from '../../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { PartnerCompanyPermissionProfile } from '../../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';

/**
 *
 * @param permissionProfile relation으로 partnerCompany 혹은 contractor 이 같이 나온 permissionProfile이어야 한다.
 * @returns 협력사 혹은 시공사의 이름.
 */
export const generateAffiliatedCompanyWithPermissionProfile = (
  permissionProfile: HongTongPermissionProfileEntity,
) => {
  if (!permissionProfile) return '삭제된 유저';
  if (permissionProfile instanceof ContractorPermissionProfile) {
    if (permissionProfile.contractor instanceof Contractor)
      return permissionProfile.contractor.name;
  }
  if (permissionProfile instanceof PartnerCompanyPermissionProfile) {
    if (permissionProfile.partnerCompany instanceof PartnerCompany)
      return permissionProfile.partnerCompany.name;
  }
  throw new Error(
    'generateAffiliatedCompanyWithPermissionProfile invalid permission profile.',
  );
};
/**
 *
 * @param permissionProfile relation으로 jobTitle이 같이 나온 permissionProfile이어야 한다.
 * @returns jobTitle의 직책, 직종 string
 */
export const generateJobTitleStringWithPermissionProfile = (
  permissionProfile: HongTongPermissionProfileEntity,
) => {
  let jobTitle = '';
  if (!permissionProfile) return '없음';
  if (!permissionProfile.jobTitle) return '없음';
  if (permissionProfile.jobTitle.position) {
    if (permissionProfile.jobTitle.occupation) {
      jobTitle = jobTitle.concat(
        permissionProfile.jobTitle.position,
        '-',
        permissionProfile.jobTitle.occupation,
      );
    } else {
      jobTitle = jobTitle.concat(permissionProfile.jobTitle.position);
    }
  } else {
    jobTitle = jobTitle.concat(permissionProfile.jobTitle.occupation);
  }
  return jobTitle;
};
/**
 *
 * @param attendanceInfo relation 으로 jobTitle 이 같이 나온 attendanceInfo 이어야 한다.
 * @returns jobTitle 의 직책, 직종 string
 */
export const generateJobTitleStringWithAttendanceInfo = (
  attendanceInfo: HongTongAttendanceInfoEntity,
) => {
  let jobTitle = '';
  if (!attendanceInfo) return '없음';
  if (!attendanceInfo.jobTitle) return '없음';
  if (attendanceInfo.jobTitle.position) {
    if (attendanceInfo.jobTitle.occupation) {
      jobTitle = jobTitle.concat(
        attendanceInfo.jobTitle.position,
        '-',
        attendanceInfo.jobTitle.occupation,
      );
    } else {
      jobTitle = jobTitle.concat(attendanceInfo.jobTitle.position);
    }
  } else {
    jobTitle = jobTitle.concat(attendanceInfo.jobTitle.occupation);
  }
  return jobTitle;
};

export const generateJobTitleStringWithJobTitle = (
  jobTitleEntity: JobTitle,
) => {
  let jobTitle = '';
  if (!jobTitleEntity) return '없음';
  if (jobTitleEntity.position) {
    if (jobTitleEntity.occupation) {
      jobTitle = jobTitle.concat(
        jobTitleEntity.position,
        '-',
        jobTitleEntity.occupation,
      );
    } else {
      jobTitle = jobTitle.concat(jobTitleEntity.position);
    }
  } else {
    jobTitle = jobTitle.concat(jobTitleEntity.occupation);
  }
  return jobTitle;
};
