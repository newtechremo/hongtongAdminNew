import { format } from 'date-fns';
import { In } from 'typeorm';
import { SEARCH_ATTENDANCE_USER_TYPE } from '../../attendances/enum/attendance-search-user-type.enum';
import { USER_TYPE } from '../../users/enum/user-type.enum';

export class GetAttendanceAccidentConditionBuilder {
  private where;
  constructor() {
    this.where = {};
    this.where['tongPlaceAttendance'] = {};
  }

  setTargetDayCondition(targetDay: Date) {
    this.where['attendanceDateUTC'] = targetDay;
  }
  setTongPlaceCondition(tongPlaceUUID: string) {
    Object.assign(this.where['tongPlaceAttendance'], {
      tongPlace: tongPlaceUUID,
    });
  }
  setContractorCondition(contractorUUID: string) {
    Object.assign(this.where['tongPlaceAttendance'], {
      contractorUUID: contractorUUID,
    });
  }
  setPartnerCompanyCondition(partnerCompanyUUID: string) {
    Object.assign(this.where['tongPlaceAttendance'], {
      partnerCompanyUUID: partnerCompanyUUID,
    });
  }
  setTeamCondition(teamUUID: string) {
    Object.assign(this.where['tongPlaceAttendance'], {
      team: { uuid: teamUUID },
    });
  }
  setSearchUserTypeCondition(
    searchUserType: SEARCH_ATTENDANCE_USER_TYPE,
    contractorUUID?: string,
    partnerCompanyUUID?: string,
  ) {
    if (searchUserType === SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR) {
      if (contractorUUID) {
        Object.assign(this.where['tongPlaceAttendance'], {
          contractorRole: In([
            USER_TYPE.OWNER,
            USER_TYPE.CO_OWNER,
            USER_TYPE.MANAGER,
          ]),
        });
      } else if (partnerCompanyUUID) {
        Object.assign(this.where['tongPlaceAttendance'], {
          partnerCompanyRole: In([
            USER_TYPE.OWNER,
            USER_TYPE.CO_OWNER,
            USER_TYPE.MANAGER,
          ]),
        });
      } else {
        Object.assign(this.where['tongPlaceAttendance'], {
          role: In([USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER]),
        });
      }
    } else if (searchUserType === SEARCH_ATTENDANCE_USER_TYPE.COMMON_MEMBER) {
      if (contractorUUID) {
        Object.assign(this.where['tongPlaceAttendance'], {
          contractorRole: USER_TYPE.COMMON_MEMBER,
        });
      } else if (partnerCompanyUUID) {
        Object.assign(this.where['tongPlaceAttendance'], {
          partnerCompanyRole: USER_TYPE.COMMON_MEMBER,
        });
      } else {
        Object.assign(this.where['tongPlaceAttendance'], {
          role: USER_TYPE.COMMON_MEMBER,
        });
      }
    } else if (searchUserType === SEARCH_ATTENDANCE_USER_TYPE.ALL) {
      if (contractorUUID) {
        Object.assign(this.where['tongPlaceAttendance'], {
          contractorRole: In([
            USER_TYPE.OWNER,
            USER_TYPE.CO_OWNER,
            USER_TYPE.MANAGER,
            USER_TYPE.VIEWER,
            USER_TYPE.COMMON_MEMBER,
          ]),
        });
      } else if (partnerCompanyUUID) {
        Object.assign(this.where['tongPlaceAttendance'], {
          partnerCompanyRole: In([
            USER_TYPE.OWNER,
            USER_TYPE.CO_OWNER,
            USER_TYPE.MANAGER,
            USER_TYPE.VIEWER,
            USER_TYPE.COMMON_MEMBER,
          ]),
        });
      } else {
        Object.assign(this.where['tongPlaceAttendance'], {
          role: In([
            USER_TYPE.OWNER,
            USER_TYPE.CO_OWNER,
            USER_TYPE.MANAGER,
            USER_TYPE.VIEWER,
            USER_TYPE.COMMON_MEMBER,
          ]),
        });
      }
    }
  }

  build() {
    return this.where;
  }
}
