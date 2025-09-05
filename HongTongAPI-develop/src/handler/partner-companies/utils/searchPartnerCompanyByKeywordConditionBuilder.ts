import { Equal, Like } from 'typeorm';

export class SearchPartnerCompanyByKeywordConditionBuilder {
  private where;

  constructor() {
    this.where = {};
  }

  setTongPlaceCondition(tongPlaceUUID: string) {
    this.where['partnerCompanyJoinToTongPlaceList'] = {
      tongPlace: Equal(tongPlaceUUID),
    };
  }

  setContractorCondition(tongPlaceUUID: string) {
    this.where['contractor'] = Equal(tongPlaceUUID);
  }

  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [{ name: Like(`%${keyword}%`) }];
    if (this.where) {
      const partnerCompanyWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = partnerCompanyWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}
