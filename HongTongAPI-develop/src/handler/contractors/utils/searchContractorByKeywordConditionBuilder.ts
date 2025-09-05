import { Like } from 'typeorm';
import { PermissionStateType } from '../../../settings/QuotaManager';

export class SearchContractorByKeywordConditionBuilder {
  private where;

  constructor() {
    this.where = {};
  }

  setAllowState(allowState: PermissionStateType) {
    this.where['allowState'] = allowState;
  }

  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [{ name: Like(`%${keyword}%`) }];
    if (this.where) {
      const contractorWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = contractorWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}
