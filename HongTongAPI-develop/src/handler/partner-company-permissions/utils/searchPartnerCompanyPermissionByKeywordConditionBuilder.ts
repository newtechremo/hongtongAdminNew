import { In, Like, Equal } from 'typeorm';
import { SEARCH_PERMISSION_USER_TYPE } from '../../permissions/enum/search-user-type';
import { USER_TYPE } from '../../users/enum/user-type.enum';

export class SearchPartnerCompanyPermissionByKeywordConditionBuilder {
  private where;
  constructor() {
    this.where = {};
  }

  setPartnerCompanyCondition(partnerCompanyUUID: string) {
    this.where['partnerCompany'] = Equal(partnerCompanyUUID);
  }

  setSearchUserTypeCondition(searchUserType: SEARCH_PERMISSION_USER_TYPE) {
    if (searchUserType === SEARCH_PERMISSION_USER_TYPE.ADMINISTRATOR) {
      this.where['role'] = In([
        USER_TYPE.OWNER,
        USER_TYPE.CO_OWNER,
        USER_TYPE.MANAGER,
      ]);
    } else if (searchUserType === SEARCH_PERMISSION_USER_TYPE.COMMON_MEMBER) {
      this.where['role'] = USER_TYPE.COMMON_MEMBER;
    }
  }

  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [
      { user: { name: Like(`%${keyword}%`) } },
      { team: { name: Like(`%${keyword}%`) } },
      { jobTitle: { position: Like(`%${keyword}%`) } },
      { jobTitle: { occupation: Like(`%${keyword}%`) } },
    ];
    if (this.where) {
      const partnerCompanyPermissionWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = partnerCompanyPermissionWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}
