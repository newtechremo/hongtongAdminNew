import { Like } from 'typeorm';
import { PermissionStateType } from '../../../settings/QuotaManager';

export class SearchPartnerCompanyPermissionProfileConditionBuilder {
  private where;
  constructor() {
    this.where = {};
  }

  setPartnerCompanyCondition(partnerCompanyUUID: string) {
    this.where['partnerCompanyUUID'] = partnerCompanyUUID;
  }
  setPermissionStateCondition(state: PermissionStateType) {
    this.where['state'] = state;
  }
  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [{ name: Like(`%${keyword}%`) }];
    if (this.where) {
      const partnerCompanyPermissionProfileWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = partnerCompanyPermissionProfileWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}
