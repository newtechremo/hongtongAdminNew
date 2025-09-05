import { Equal, Like } from 'typeorm';

export class SearchContractorMajorRiskBuilder {
  private where;

  constructor() {
    this.where = {};
  }

  setContractorCondition(contractorUUID: string) {
    this.where['contractor'] = Equal(contractorUUID);
    return this;
  }

  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [{ text: Like(`%${keyword}%`) }];
    if (this.where) {
      const riskCategoryWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = riskCategoryWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}

export class SearchTongPlaceMajorRiskBuilder {
  private where;

  constructor() {
    this.where = {};
  }

  setTongPlaceCondition(tongPlaceUUID: string) {
    this.where['tongPlace'] = Equal(tongPlaceUUID);
    return this;
  }

  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [{ text: Like(`%${keyword}%`) }];
    if (this.where) {
      const riskCategoryWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = riskCategoryWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}
