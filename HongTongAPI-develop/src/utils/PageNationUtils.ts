import { DEFAULT_PAGE_ITEM_COUNT } from '../base/pageNation';

export const GetPageNo = (page: number) =>
  page <= 0 || page === undefined || page === null
    ? 0
    : parseInt(page.toString(), 10) - 1;
export const GetTakeNo = (count: number) =>
  count <= 0 || count === undefined || count === null
    ? DEFAULT_PAGE_ITEM_COUNT
    : parseInt(count.toString(), 10);
