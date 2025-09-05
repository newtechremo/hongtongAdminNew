import { isAfter, isBefore, isEqual } from 'date-fns';

/**
 * date 가 dateToCompare 보다 이전 이거나 같은지 비교하는 함수.
 * 이전이거나 같으면 true
 * @param date
 * @param dateToCompare
 */
export const isBeforeOrEqual = (date: Date, dateToCompare: Date): boolean =>
  isBefore(date, dateToCompare) || isEqual(date, dateToCompare);
/**
 * date 가 dateToCompare 보다 이후 이거나 같은지 비교하는 함수.
 * 이후거나 같으면 true
 * @param date
 * @param dateToCompare
 */
export const isAfterOrEqual = (date: Date, dateToCompare: Date): boolean =>
  isAfter(date, dateToCompare) || isEqual(date, dateToCompare);
