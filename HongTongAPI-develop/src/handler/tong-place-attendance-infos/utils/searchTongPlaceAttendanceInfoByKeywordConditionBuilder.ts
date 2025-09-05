import {
  And,
  Between,
  Equal,
  LessThanOrEqual,
  Like,
  MoreThanOrEqual,
} from 'typeorm';

export class SearchTongPlaceAttendanceInfoByKeywordConditionBuilder {
  private where;
  constructor() {
    this.where = {};
  }

  setTongPlaceCondition(tongPlaceUUID: string) {
    this.where['tongPlace'] = Equal(tongPlaceUUID);
  }
  setContractorCondition(contractorUUID: string) {
    this.where['contractorUUID'] = contractorUUID;
  }
  setPartnerCompanyCondition(partnerCompanyUUID: string) {
    this.where['partnerCompanyUUID'] = partnerCompanyUUID;
  }

  setLastAttendanceCondition(startDate: Date, endDate: Date) {
    this.where['lastAttendanceTime'] = And(
      MoreThanOrEqual(startDate),
      LessThanOrEqual(endDate),
    );
  }
  setFirstAttendanceCondition(
    firstAttendanceStartDate: Date,
    firstAttendanceEndDate: Date,
  ) {
    this.where['firstAttendanceTime'] = And(
      MoreThanOrEqual(firstAttendanceStartDate),
      LessThanOrEqual(firstAttendanceEndDate),
    );
  }

  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [
      { user: { profile: { name: Like(`%${keyword}%`) } } },
      { user: { profile: { phone: Like(`%${keyword}%`) } } },
    ];
    if (this.where) {
      const tongPlaceAttendanceInfoWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = tongPlaceAttendanceInfoWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}
