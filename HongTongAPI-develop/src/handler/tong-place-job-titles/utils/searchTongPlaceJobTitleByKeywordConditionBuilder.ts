import { Like } from 'typeorm';

export class SearchTongPlaceJobTitleByKeywordConditionBuilder {
  private where;
  constructor() {
    this.where = {};
  }

  setTongPlaceCondition(tongPlaceUUID: string) {
    this.where['tongPlace'] = { uuid: tongPlaceUUID };
  }

  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [
      { jobTitle: { position: Like(`%${keyword}%`) } },
      { jobTitle: { occupation: Like(`%${keyword}%`) } },
    ];
    if (this.where) {
      const tongPlaceJobTitleWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = tongPlaceJobTitleWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}
