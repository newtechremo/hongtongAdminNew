import { Equal, In, Like } from 'typeorm';
import { SEARCH_ATTENDANCE_USER_TYPE } from '../../attendances/enum/attendance-search-user-type.enum';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { ATTENDANCE_NOTE } from '../../attendances/enum/attendance-note.enum';
import { BadRequestException } from '@nestjs/common';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';
import { SEARCH_ATTENDANCE_SORTING_KEY } from '../../attendances/dto/getAttendanceByKeywordQuery.dto';

export class SearchTongPlaceAttendanceByKeywordCondition {
  private where;
  constructor() {
    this.where = {};
  }

  setTongPlaceCondition(tongPlaceUUID: string) {
    this.where['tongPlace'] = Equal(tongPlaceUUID);
  }
  setContractorCondition(contractorUUID: string) {
    this.where['contractorUUID'] = contractorUUID;
  }
  setPartnerCompanyCondition(partnerCompanyUUID: string) {
    this.where['partnerCompanyUUID'] = partnerCompanyUUID;
  }

  setTargetDayCondition(targetDay: Date) {
    this.where['attendanceDateLocal'] = targetDay;
  }

  setAttendanceAccident(attendanceAccident: boolean) {
    if (attendanceAccident) {
      this.where['note'] = In([
        ATTENDANCE_NOTE.ACCIDENT_OUT,
        ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
      ]);
    }
  }

  setAttendanceApproved(attendanceApproved: boolean) {
    this.where['attendanceApproved'] = attendanceApproved;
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
        USER_TYPE.CO_OWNER,
        USER_TYPE.MANAGER,
        USER_TYPE.COMMON_MEMBER,
      ]);
    }
  }
  setSearchContractorUserTypeCondition(
    searchUserType: SEARCH_ATTENDANCE_USER_TYPE,
  ) {
    if (searchUserType === SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR) {
      this.where['contractorRole'] = In([
        USER_TYPE.OWNER,
        USER_TYPE.CO_OWNER,
        USER_TYPE.MANAGER,
      ]);
    } else if (searchUserType === SEARCH_ATTENDANCE_USER_TYPE.COMMON_MEMBER) {
      this.where['contractorRole'] = USER_TYPE.COMMON_MEMBER;
    } else if (searchUserType === SEARCH_ATTENDANCE_USER_TYPE.ALL) {
      this.where['contractorRole'] = In([
        USER_TYPE.OWNER,
        USER_TYPE.CO_OWNER,
        USER_TYPE.MANAGER,
        USER_TYPE.COMMON_MEMBER,
      ]);
    }
  }
  setSearchPartnerCompanyUserTypeCondition(
    searchUserType: SEARCH_ATTENDANCE_USER_TYPE,
  ) {
    if (searchUserType === SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR) {
      this.where['partnerCompanyRole'] = In([
        USER_TYPE.OWNER,
        USER_TYPE.CO_OWNER,
        USER_TYPE.MANAGER,
      ]);
    } else if (searchUserType === SEARCH_ATTENDANCE_USER_TYPE.COMMON_MEMBER) {
      this.where['partnerCompanyRole'] = USER_TYPE.COMMON_MEMBER;
    } else if (searchUserType === SEARCH_ATTENDANCE_USER_TYPE.ALL) {
      this.where['partnerCompanyRole'] = In([
        USER_TYPE.OWNER,
        USER_TYPE.CO_OWNER,
        USER_TYPE.MANAGER,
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
      const tongPlaceAttendanceWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = tongPlaceAttendanceWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}

export class SearchTongPlaceAttendanceOrderBuilder {
  private readonly order;
  constructor() {
    this.order = {};
  }
  build(sortingKey: string, sortDirection, contractorUUID, partnerCompanyUUID) {
    if (sortingKey) {
      if (!sortDirection)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} sortingKey must be with sortDirection.`,
        });
      if (sortingKey === SEARCH_ATTENDANCE_SORTING_KEY.attendanceTime) {
        this.order[sortingKey] = sortDirection;
      } else if (sortingKey === SEARCH_ATTENDANCE_SORTING_KEY.role) {
        if (contractorUUID !== null) {
          this.order['contractorRole'] = sortDirection;
        } else if (partnerCompanyUUID !== null) {
          this.order['partnerCompanyRole'] = sortDirection;
        } else {
          this.order[sortingKey] = sortDirection;
        }
      } else if (sortingKey === SEARCH_ATTENDANCE_SORTING_KEY.team) {
        this.order['team'] = {
          name: sortDirection,
        };
      } else if (sortingKey === SEARCH_ATTENDANCE_SORTING_KEY.note) {
        this.order['note'] = {
          note: sortDirection,
        };
      }
    }
    return this.order;
  }
}
