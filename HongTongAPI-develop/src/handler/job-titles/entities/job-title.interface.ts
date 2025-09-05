import { JOB_TITLE_CATEGORY } from '../enum/job-title-category.enum';

/**
 * category
 * 0: 직책
 * 1: 직종-건축
 * 2: 직종-토목
 * 3: 직종-플랜트
 */
export interface IJobTitle {
  position: string; // 직책
  occupation: string; // 직종
  category: JOB_TITLE_CATEGORY;
}
