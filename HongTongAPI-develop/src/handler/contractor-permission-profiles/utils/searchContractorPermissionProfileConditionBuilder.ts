import { Like } from 'typeorm';
import { PermissionStateType } from '../../../settings/QuotaManager';

export class SearchContractorPermissionProfileConditionBuilder {
  private where;
  constructor() {
    this.where = {};
  }

  setContractorCondition(contractorUUID: string) {
    this.where['contractorUUID'] = contractorUUID;
  }
  setPermissionStateCondition(state: PermissionStateType) {
    this.where['state'] = state;
  }
  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [{ name: Like(`%${keyword}%`) }];
    if (this.where) {
      const contractorPermissionProfileWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = contractorPermissionProfileWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}
