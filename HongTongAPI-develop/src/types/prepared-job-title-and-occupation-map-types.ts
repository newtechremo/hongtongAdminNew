import { TONG_PLACE_TYPE } from '../handler/tong-places/enum/tong-place-type.enum';

export type PreparedOccupationMapType = {
  [key in Partial<TONG_PLACE_TYPE>]: string[];
};
export type PreparedJobTitlesType = Array<string>;
export type PreparedJobTitleAndOccupationMapType = {
  jobPositions: PreparedJobTitlesType;
  occupationMap: PreparedOccupationMapType;
};
export type DefaultJobTitleTemplateType = {
  position: string | null;
  occupation: string | null;
  category: 0 | 1 | 2 | 3;
  default: boolean;
};
