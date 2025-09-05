export type RiskCounterMeasureType = string;

export type RiskFactorCategoryRecordType = Record<
  string,
  RiskCounterMeasureType
>;

export type RiskSubCategoryRecordType = Record<
  string,
  RiskFactorCategoryRecordType
>;
export type RiskMajorCategoryRecordType = Record<
  string,
  RiskSubCategoryRecordType
>;
