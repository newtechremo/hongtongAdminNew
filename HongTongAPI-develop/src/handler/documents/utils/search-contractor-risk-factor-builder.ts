import { Equal, Like } from 'typeorm';

export class SearchContractorRiskFactorBuilder {
  private where;

  constructor() {
    this.where = {};
  }

  setContractorCondition(contractorUUID: string) {
    this.where['contractor'] = Equal(contractorUUID);
    return this;
  }

  setSubCategoryCondition(subCategoryUUID: string) {
    this.where['subCategory'] = Equal(subCategoryUUID);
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

export class SearchPartnerCompanyRiskFactorBuilder {
  private where;

  constructor() {
    this.where = {};
  }

  setTongPlaceCondition(tongPlaceUUID: string) {
    this.where['tongPlace'] = Equal(tongPlaceUUID);
    return this;
  }

  setSubCategoryCondition(subCategoryUUID: string) {
    this.where['subCategory'] = Equal(subCategoryUUID);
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

export class SearchTongPlaceRiskFactorBuilder {
  private where;

  constructor() {
    this.where = {};
  }

  setTongPlaceCondition(tongPlaceUUID: string) {
    this.where['tongPlace'] = Equal(tongPlaceUUID);
    return this;
  }

  setSubCategoryCondition(subCategoryUUID: string) {
    this.where['subCategory'] = Equal(subCategoryUUID);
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
