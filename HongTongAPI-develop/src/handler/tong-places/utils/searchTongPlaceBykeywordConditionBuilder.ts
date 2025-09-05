import { Equal, In, Like } from 'typeorm';
import {
  SEARCH_TONG_PLACE_SORTING_KEY,
  searchOrganizationAllowStateParamType,
  searchOrganizationStateParamType,
} from '../dto/getTongPlaceByKeywordQuery.dto';
import { BadRequestException } from '@nestjs/common';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';

export class SearchTongPlaceByKeywordConditionBuilder {
  private where;
  constructor() {
    this.where = {};
  }
  setAllowStateFilterCondition(
    allowState?: searchOrganizationAllowStateParamType,
  ) {
    if (!allowState || allowState === 'ALL') {
      return this;
    }
    this.where['allowState'] = Equal(allowState);
    return this;
  }

  setStateFilterCondition(state: searchOrganizationStateParamType[]) {
    if (!state || state.includes('ALL')) {
      return this;
    }
    this.where['state'] = In(state);
  }

  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [
      { name: Like(`%${keyword}%`) },
      { address: Like(`%${keyword}%`) },
      { addressDetail: Like(`%${keyword}%`) },
      { tongPlaceNumber: Like(`%${keyword}%`) },
    ];
    if (this.where) {
      const tongPlaceWhere = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = tongPlaceWhere;
    } else {
      this.where = keywordConditions;
    }
  }

  setContractorFilterCondition(contractorUUID: string) {
    this.where['contractor'] = { uuid: contractorUUID };
  }

  setPartnerCompanyFilterCondition(partnerCompanyUUID: string) {
    this.where['partnerCompanyJoinToTongPlaceList'] = {
      partnerCompany: In([partnerCompanyUUID]),
    };
  }

  build() {
    return this.where;
  }
}

export class SearchTongPlaceOrderBuilder {
  private readonly order;
  constructor() {
    this.order = {};
  }
  build(sortingKey: string, sortDirection) {
    if (sortingKey) {
      if (!sortDirection)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} sortingKey must be with sortDirection.`,
        });
      if (
        sortingKey === SEARCH_TONG_PLACE_SORTING_KEY.name ||
        sortingKey === SEARCH_TONG_PLACE_SORTING_KEY.createdAt
      ) {
        this.order[sortingKey] = sortDirection;
      } else if (sortingKey === SEARCH_TONG_PLACE_SORTING_KEY.allowState) {
        this.order['allowStateSorting'] = sortDirection;
      } else {
        this.order['createdAt'] = 'DESC';
      }
    }
    return this.order;
  }
}
