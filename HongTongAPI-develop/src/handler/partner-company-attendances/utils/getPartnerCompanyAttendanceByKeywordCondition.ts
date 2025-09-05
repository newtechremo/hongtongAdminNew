import { Equal, In, Like } from 'typeorm';
import { SEARCH_ATTENDANCE_USER_TYPE } from '../../attendances/enum/attendance-search-user-type.enum';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { format } from 'date-fns';

export class SearchPartnerCompanyAttendanceByKeywordCondition {
  private where;
  constructor() {
    this.where = {};
  }

  setPartnerCompanyCondition(partnerCompanyUUID: string) {
    this.where['partnerCompany'] = Equal(partnerCompanyUUID);
  }

  setTargetDayCondition(targetDay: Date) {
    this.where['attendanceDateUTC'] = targetDay;
  }

  setSearchUserTypeCondition(searchUserType: SEARCH_ATTENDANCE_USER_TYPE) {
    if (searchUserType === SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR) {
      this.where['role'] = In([
        USER_TYPE.OWNER,
        USER_TYPE.CO_OWNER,
        USER_TYPE.MANAGER,
      ]);
    } else if (searchUserType === SEARCH_ATTENDANCE_USER_TYPE.COMMON_MEMBER) {
      this.where['role'] = USER_TYPE.COMMON_MEMBER;
    } else if (searchUserType === SEARCH_ATTENDANCE_USER_TYPE.ALL) {
      this.where['role'] = In([
        USER_TYPE.OWNER,
        USER_TYPE.COMMON_MEMBER,
        USER_TYPE.MANAGER,
        USER_TYPE.VIEWER,
        USER_TYPE.COMMON_MEMBER,
      ]);
    }
  }

  setTeamFilterCondition(teamUUID: string[]) {
    this.where['team'] = { uuid: In(teamUUID) };
  }

  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [{ team: { name: Like(`%${keyword}%`) } }];
    if (this.where) {
      const partnerCompanyAttendanceWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = partnerCompanyAttendanceWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}
