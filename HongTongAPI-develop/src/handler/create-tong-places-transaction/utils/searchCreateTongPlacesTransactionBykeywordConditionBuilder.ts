import { Like, Equal, Not, IsNull, In } from 'typeorm';
import { CreateTongPlaceBodyDto } from '../../tong-places/dto/create-tong-place.dto';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';

export class SearchCreateTongPlacesTransactionByKeywordConditionBuilder {
  private where;
  constructor() {
    this.where = {};
  }
  setTest() {
    this.where = { uuid: Not(IsNull()) };
  }
  setContractorFilterCondition(contractorUUID: string) {
    this.where['contractorUUID'] = contractorUUID;
  }
  setStateFilterCondition(state: PERMISSION_STATE[]) {
    this.where['allowState'] = In(state);
  }
  // setKeywordFilterCondition(keyword: string) {
  //   if (!keyword) return this;
  //   const keywordConditions = [{ createParams: Like(`%${keyword}%`) }];

  //   if (this.where) {
  //     const createTongPlaceTransactionWhere = keywordConditions
  //       .map((condition) => {
  //         return {
  //           ...this.where,
  //           ...condition,
  //         };
  //       })
  //       .flat();
  //     this.where = createTongPlaceTransactionWhere;
  //   } else {
  //     this.where = keywordConditions;
  //   }
  // }

  build() {
    return this.where;
  }
}
