import { Like } from 'typeorm';

export class SearchContractorJobTitleByKeywordConditionBuilder {
  private where;
  constructor() {
    this.where = {};
  }

  setContractorCondition(contractorUUID: string) {
    this.where['contractor'] = { uuid: contractorUUID };
  }

  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [
      { jobTitle: { position: Like(`%${keyword}%`) } },
      { jobTitle: { occupation: Like(`%${keyword}%`) } },
    ];
    if (this.where) {
      const contractorJobTitleWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = contractorJobTitleWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}
