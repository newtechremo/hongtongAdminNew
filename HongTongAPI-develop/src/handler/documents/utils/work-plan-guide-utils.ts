import * as ExcelJS from 'exceljs';
import { WORK_PLAN_WORKING_CATEGORY_ENUM_DEFAULT_SWAGGER } from '../enum/document-type.enum';
import { isArray } from 'class-validator';
import * as util from 'util';
import * as fs from 'fs';
import * as Path from 'path';
import { WORK_PLAN_GUIDE_TEMPLATE_JSON_FILE_NAME } from '../../../constants/PreparedTemplateFileConstants';

const writeFile = util.promisify(fs.writeFile);
export class WorkPlanGuideParser {
  private _isInit = false;
  private _isInitMap = false;
  private _workBook: ExcelJS.Workbook;
  private _dataMap: Map<string, any>;
  constructor() {
    this._isInit = false;
    this._isInitMap = false;
    this._dataMap = new Map<string, any>();
  }
  checkIsInit(): boolean {
    return this._isInit;
  }
  initWorkBook(workBook: ExcelJS.Workbook): WorkPlanGuideParser {
    if (this.checkIsInit())
      throw new Error(
        `${WorkPlanGuideParser.name}: already initialized. WorkPlanGuideParser need call only once initWorkBook`,
      );
    this._workBook = workBook;
    this._isInit = true;
    return this;
  }

  parse(version = 'v1'): WorkPlanGuideParser {
    if (!this.checkIsInit())
      throw new Error(
        `${WorkPlanGuideParser.name}: Not initialized. WorkPlanGuideParser must be call once initWorkBook`,
      );
    if (this._isInitMap)
      throw new Error(
        `${WorkPlanGuideParser.name}: already initialized. WorkPlanGuideParser must be call once parse`,
      );
    this._isInitMap = true;
    if (version === 'v1') {
      const replaceTargetString = '미입력';

      for (const sheet of this._workBook.worksheets) {
        const { numberKey, enumKey, propertyKey, childKey } =
          this.parseKey(sheet);
        if (!this._dataMap.has(enumKey)) {
          this._dataMap.set(enumKey, {});
        }
        const propertyData = this._dataMap.get(enumKey);
        if (!propertyData[propertyKey]) propertyData[propertyKey] = {};
        else {
          if (childKey) propertyData[propertyKey][childKey] = [];
        }
        let headers;
        const rowStartNumber = 1;
        const headerRowNumber = rowStartNumber + 1;
        if (childKey === 'list') {
          sheet.eachRow((row, rowNumber) => {
            if (rowNumber < headerRowNumber) return;
            if (rowNumber === headerRowNumber) {
              headers = row.values;
              return;
            }
            if (rowNumber > headerRowNumber) {
              const result = {};
              headers.forEach((value, index) => {
                if (index === 0) return;
                result[value] =
                  row.values[index] === replaceTargetString
                    ? row.values[index].replace(replaceTargetString, '')
                    : row.values[index];
              });
              if (propertyData[propertyKey][childKey]) {
                propertyData[propertyKey][childKey].push(result);
                return;
              }
              propertyData[propertyKey][childKey] = [result];
              return;
            }
          });
        } else if (childKey === 'text') {
          sheet.eachRow((row, rowNumber) => {
            if (rowNumber < headerRowNumber) return;
            if (isArray(propertyData[propertyKey][childKey])) {
              propertyData[propertyKey][childKey].push(row.values[1]);
              return;
            }
            propertyData[propertyKey][childKey] = [row.values[1]];
            return;
          });
        } else {
          sheet.eachRow((row, rowNumber) => {
            if (rowNumber < headerRowNumber) return;
            if (rowNumber === headerRowNumber) {
              headers = row.values;
              return;
            }
            const result = {};
            headers.forEach((value, index) => {
              if (index === 0) return;
              result[value] =
                row.values[index] === replaceTargetString
                  ? row.values[index].replace(replaceTargetString, '')
                  : row.values[index];
            });
            if (isArray(propertyData[propertyKey])) {
              propertyData[propertyKey].push(result);
              return;
            }
            propertyData[propertyKey] = [result];
            return;
          });
        }
        this._dataMap.set(enumKey, propertyData);
      }
      return this;
    }
    if (version === 'v2') {
      const replaceTargetString = '미입력';
      const listItemIndexToken = '_';

      const categoryIndexString = 'categoryIndex';
      for (const sheet of this._workBook.worksheets) {
        const { numberKey, enumKey, propertyKey, childKey } =
          this.parseKey(sheet);
        if (!this._dataMap.has(enumKey)) {
          this._dataMap.set(enumKey, {});
        }
        const propertyData = this._dataMap.get(enumKey);
        if (!propertyData[propertyKey]) propertyData[propertyKey] = {};
        else {
          if (childKey) propertyData[propertyKey][childKey] = [];
        }
        let headers;
        const rowStartNumber = 1;
        const headerRowNumber = rowStartNumber + 1;
        let previousItemIndexValue = 0;
        let previousRowNumber = 0;
        if (childKey === 'list') {
          sheet.eachRow((row, rowNumber) => {
            if (rowNumber < headerRowNumber) return;
            if (rowNumber === headerRowNumber) {
              headers = row.values;
              return;
            }
            if (rowNumber > headerRowNumber) {
              const result = {};
              headers.forEach((value, index) => {
                if (previousRowNumber !== rowNumber) {
                  previousRowNumber = rowNumber;
                  previousItemIndexValue = 0;
                }
                if (index === 0) return;
                if (index === 1) {
                  /**
                   * 0_1,0_2,1_1,1_2,1_3 과 같은 형태로 엑셀에 index 값 세팅하기로 했고
                   * 0_1과 0_2 는 같은 카테고리의 값으로 처리 해야함.
                   */
                  const itemIndexList = row.values[index]
                    .toString()
                    .split(listItemIndexToken);
                  const categoryIndex = itemIndexList[0];
                  const itemDataIndex = itemIndexList[1];
                  if (previousItemIndexValue === categoryIndex) {
                    if (!result[categoryIndex])
                      result[categoryIndexString] = parseInt(categoryIndex);
                  } else {
                    previousItemIndexValue = categoryIndex;
                    if (!result[categoryIndex])
                      result[categoryIndexString] = parseInt(categoryIndex);
                  }
                  result['index'] = parseInt(itemDataIndex);
                  return;
                }

                result[value] =
                  row.values[index] === replaceTargetString
                    ? row.values[index].replace(replaceTargetString, '')
                    : row.values[index];

                // console.log(result[value]);
              });
              if (propertyData[propertyKey][childKey]) {
                propertyData[propertyKey][childKey].push(result);
                return;
              }
              propertyData[propertyKey][childKey] = [result];
              return;
            }
          });
        } else if (childKey === 'text') {
          sheet.eachRow((row, rowNumber) => {
            if (rowNumber < headerRowNumber) return;
            if (isArray(propertyData[propertyKey][childKey])) {
              propertyData[propertyKey][childKey].push(row.values[1]);
              return;
            }
            propertyData[propertyKey][childKey] = [row.values[1]];
            return;
          });
        } else {
          sheet.eachRow((row, rowNumber) => {
            if (rowNumber < headerRowNumber) return;
            if (rowNumber === headerRowNumber) {
              headers = row.values;
              return;
            }
            const result = {};
            headers.forEach((value, index) => {
              if (index === 0) return;
              if (index === 1) {
                /**
                 * 0_1,0_2,1_1,1_2,1_3 과 같은 형태로 엑셀에 index 값 세팅하기로 했고
                 * 0_1과 0_2 는 같은 카테고리의 값으로 처리 해야함.
                 */
                const itemIndexList = row.values[index]
                  .toString()
                  .split(listItemIndexToken);
                const categoryIndex = itemIndexList[0];
                const itemDataIndex = itemIndexList[1];
                if (previousItemIndexValue === categoryIndex) {
                  if (!result[categoryIndex])
                    result[categoryIndexString] = parseInt(categoryIndex);
                } else {
                  previousItemIndexValue = categoryIndex;
                  if (!result[categoryIndex])
                    result[categoryIndexString] = parseInt(categoryIndex);
                }
                result['index'] = parseInt(itemDataIndex);
                return;
              }
              result[value] =
                row.values[index] === replaceTargetString
                  ? row.values[index].replace(replaceTargetString, '')
                  : row.values[index];
            });
            if (isArray(propertyData[propertyKey])) {
              propertyData[propertyKey].push(result);
              return;
            }
            propertyData[propertyKey] = [result];
            return;
          });
        }
        this._dataMap.set(enumKey, propertyData);
      }
      return this;
    }
    return this;
  }

  toJSON() {
    if (!this.checkIsInit())
      throw new Error(
        `${WorkPlanGuideParser.name}: Not initialized. WorkPlanGuideParser must be call once initWorkBook`,
      );
    if (!this._isInitMap)
      throw new Error(
        `${WorkPlanGuideParser.name}: not initialized. WorkPlanGuideParser must be call once parse`,
      );
    const obj = {};
    this._dataMap.forEach((value, key) => {
      obj[key] = value;
    });
    return JSON.parse(JSON.stringify(obj));
  }
  async toJSONFile() {
    const plainObject = this.toJSON();
    await writeFile(
      Path.join(process.cwd(), WORK_PLAN_GUIDE_TEMPLATE_JSON_FILE_NAME),
      JSON.stringify(plainObject, null, 2),
    );
    return plainObject;
  }

  private parseKey(sheet: ExcelJS.Worksheet): {
    numberKey: number;
    enumKey: string;
    propertyKey: string;
    childKey?: string;
  } {
    const mainKeyRegex = /^(\d+)!(.+)$/; // 정규표현식
    const childKeyRegex = /^(.+)\|(.+)$/; // 정규표현식
    const match = sheet.name.match(mainKeyRegex);
    if (!match)
      throw new Error(
        `${WorkPlanGuideParser.name}: Invalid Sheet Name ${sheet.name}`,
      );
    const numberKey = parseInt(match[1]);
    const childMatch = match[2].match(childKeyRegex);
    if (!childMatch) {
      const propertyKey = match[2];
      return {
        numberKey,
        enumKey: WORK_PLAN_WORKING_CATEGORY_ENUM_DEFAULT_SWAGGER[numberKey],
        propertyKey,
      };
    }
    const propertyKey = childMatch[1];
    const childKey = childMatch[2];
    return {
      numberKey,
      enumKey: WORK_PLAN_WORKING_CATEGORY_ENUM_DEFAULT_SWAGGER[numberKey],
      propertyKey,
      childKey,
    };
  }
}
