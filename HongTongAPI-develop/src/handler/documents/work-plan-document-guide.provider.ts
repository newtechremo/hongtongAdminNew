import { WORK_PLAN_GUIDE_DATA } from '../../constants/ProvideConstants';
import * as path from 'path';
import * as util from 'util';
import * as fs from 'fs';
import { WORK_PLAN_WORKING_CATEGORY_ENUM } from './enum/document-type.enum';

const readFile = util.promisify(fs.readFile);
export type checkGuideItemType = {
  categoryIndex: number;
  index: number;
  category: string;
  description: string;
  appropriateness: boolean;
  safetyActionDescription: string;
  counterMeasureDescription: string;
};
export type workplaceSafetyCheckGuideListType = Array<checkGuideItemType>;
export type operatingPathAndMethodGuideListType = {
  text?: Array<string>;
  list: workplaceSafetyCheckGuideListType;
};
export type workPlanDocumentGuideDataKeyType =
  keyof typeof WORK_PLAN_WORKING_CATEGORY_ENUM;
export type workPlanDocumentGuideDataPropertyType = {
  workplaceSafetyCheckList: workplaceSafetyCheckGuideListType;
  operatingPathAndMethod: operatingPathAndMethodGuideListType;
};
export type workPlanDocumentGuideDataType = Record<
  workPlanDocumentGuideDataKeyType,
  workPlanDocumentGuideDataPropertyType
>;
export const workPlanDocumentGuideProvider = {
  provide: WORK_PLAN_GUIDE_DATA,
  useFactory: async (): Promise<Readonly<workPlanDocumentGuideDataType>> => {
    const metaDataBuffer = await readFile(
      path.join(process.cwd(), 'work-plan-guide.json'),
    );
    const plain = JSON.parse(metaDataBuffer.toString());
    return Object.freeze(plain);
  },
};
