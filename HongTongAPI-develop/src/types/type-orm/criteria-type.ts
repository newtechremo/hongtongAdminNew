import { ObjectId } from 'typeorm/driver/mongodb/typings';

export type criteriaType =
  | string
  | string[]
  | number
  | number[]
  | Date
  | Date[]
  | ObjectId
  | ObjectId[]
  | any;
