import { FindOptionsWhere, Like } from 'typeorm';
import { SubscribePlan } from '../entities/subscribe-plan.entity';

export class FindSubscribePlansByKeywordConditionBuilder {
  private where:
    | FindOptionsWhere<SubscribePlan>
    | FindOptionsWhere<SubscribePlan>[];
  constructor() {
    this.where = {};
  }

  setKeywordFilterCondition(keyword: string) {
    if (!keyword) return this;
    const keywordConditions = [
      { name: Like(`%${keyword}%`) },
      { description: Like(`%${keyword}%`) },
    ];
    if (this.where) {
      const where = keywordConditions
        .map((condition) => {
          return {
            ...this.where,
            ...condition,
          };
        })
        .flat();
      this.where = where;
    } else {
      this.where = keywordConditions;
    }
  }
  build() {
    return this.where;
  }
}
