import { Like } from 'typeorm';

export class SearchTeamByKeywordConditionBuilder {
  private where;
  constructor() {
    this.where = {};
  }

  setContractorCondition(contractorUUID: string) {
    this.where['contractor'] = { uuid: contractorUUID };
  }

  setPartnerCompanyCondition(partnerCompanyUUID: string) {
    this.where['partnerCompany'] = { uuid: partnerCompanyUUID };
  }

  setTongPlaceCondition(tongPlaceUUID: string) {
    this.where['tongPlace'] = { uuid: tongPlaceUUID };
  }

  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [
      {
        team: {
          name: Like(`%${keyword}%`),
        },
      },
    ];
    if (this.where) {
      const teamWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = teamWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}
