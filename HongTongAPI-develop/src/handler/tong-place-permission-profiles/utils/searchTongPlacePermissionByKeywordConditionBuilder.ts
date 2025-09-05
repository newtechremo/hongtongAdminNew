import { Equal, LessThanOrEqual, Like } from 'typeorm';
import { PermissionStateType } from '../../../settings/QuotaManager';
import { UserStateType } from '../../users/enum/user-state.enum';
import { addDays, addYears } from 'date-fns';

export class SearchTongPlacePermissionByKeywordConditionBuilder {
  private where;
  constructor() {
    this.where = {};
  }

  setTongPlaceCondition(tongPlaceUUID: string) {
    this.where['tongPlace'] = Equal(tongPlaceUUID);
  }
  setContractorCondition(contractorUUID: string) {
    this.where['contractorUUID'] = contractorUUID;
    this.where['partnerCompanyUUID'] = null;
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
      const tongPlacePermissionWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = tongPlacePermissionWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}

export class SearchWorkerTongPlacePermissionByKeywordConditionBuilder {
  private where;
  constructor() {
    this.where = {};
  }

  setTongPlaceCondition(tongPlaceUUID: string) {
    this.where['tongPlace'] = Equal(tongPlaceUUID);
  }

  // 소속 필터
  setContractorCondition(contractorUUID: string) {
    this.where['contractorUUID'] = contractorUUID;
  }
  setPartnerCompanyCondition(partnerCompanyUUID: string) {
    this.where['partnerCompanyUUID'] = partnerCompanyUUID;
  }

  // user 상태 필터
  setUserStateCondition(userState: UserStateType) {
    this.where['user'] = { state: userState };
  }
  // 기저 질환자 필터
  setUnderlyingDiseasesCondition(underlyingDiseases: boolean) {
    if (underlyingDiseases === true) {
      this.where['underlyingDiseases'] = underlyingDiseases;
    }
  }
  // 65세 이상 필터
  setElderlyCondition(elderly: boolean) {
    if (elderly === true) {
      this.where['birthDay'] = LessThanOrEqual(addYears(new Date(), -65));
    }
  }

  // 직책, 직종 필터
  setJobTitleCondition(jobTitleUUID: string) {
    this.where['jobTitle'] = { uuid: jobTitleUUID };
  }

  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [
      { name: Like(`%${keyword}%`) },
      { phone: Like(`%${keyword}%`) },
    ];
    if (this.where) {
      const tongPlacePermissionWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = tongPlacePermissionWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  build() {
    return this.where;
  }
}
