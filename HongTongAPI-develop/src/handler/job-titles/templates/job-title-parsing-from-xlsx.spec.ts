import * as ExcelJS from 'exceljs';
import * as Path from 'path';
import { isString, map } from 'lodash';
import { isNumber } from 'class-validator';
import { TONG_PLACE_TYPE } from '../../tong-places/enum/tong-place-type.enum';
import { promisify } from 'util';
import * as fs from 'fs';
import {
  PREPARE_JOB_POSITION_AND_OCCUPATION_TEMPLATE_FILE_NAME,
  PREPARE_JOB_POSITION_AND_OCCUPATION_TEMPLATE_XLSX_FILE_NAME,
} from '../../../constants/PreparedTemplateFileConstants';
import {
  PreparedJobTitleAndOccupationMapType,
  PreparedJobTitlesType,
  PreparedOccupationMapType,
} from '../../../types/prepared-job-title-and-occupation-map-types';

const writeFile = promisify(fs.writeFile);
describe('Prepared JobTitle Data Excel Parsing', () => {
  function setOccupationMap(
    occupationColumnIndex: {
      readonly 3: TONG_PLACE_TYPE;
      readonly 6: TONG_PLACE_TYPE;
      readonly 9: TONG_PLACE_TYPE;
    },
    parsingTextFr0kRichTextProperty: (richText: Array<any>) => string,
    occupationMap: any,
  ) {
    return (value, col: number) => {
      if (occupationColumnIndex[col]) {
        if (value && value.hasOwnProperty('richText')) {
          const reformatText = parsingTextFr0kRichTextProperty(value.richText);
          occupationMap[occupationColumnIndex[col]].push(
            reformatText.normalize('NFC'),
          );
        } else if (value && !isNumber(value)) {
          occupationMap[occupationColumnIndex[col]].push(
            value.normalize('NFC'),
          );
        }
        return;
      }
    };
  }

  it('should write jobTitle.json from xlsx sheet2(현장통 직종 최종)', async () => {
    const parsingTextFr0kRichTextProperty = (richText: Array<any>) =>
      map(richText, 'text').join('');
    const workbook = new ExcelJS.Workbook();

    // Replace 'example.xlsx' with the path to your Excel file
    const path = Path.resolve(
      __dirname,
      PREPARE_JOB_POSITION_AND_OCCUPATION_TEMPLATE_XLSX_FILE_NAME,
    );
    await workbook.xlsx.readFile(path);
    // Use workbook.sheets property to get an array of all sheets in the workbook
    let index = 0;
    const JOB_POSITION_SHEET_INDEX = 0;
    const JOB_OCCUPATION_SHEET_INDEX = 1;
    const JOB_POSITION_SHEET_ROW_HEAD_INDEX = 2;
    const OCCUPATION_SHEET_ROW_HEAD_INDEX = 1;
    const occupationColumnIndex = {
      3: TONG_PLACE_TYPE.ARCHITECTURE,
      6: TONG_PLACE_TYPE.CIVIL_ENGINEERING,
      9: TONG_PLACE_TYPE.PLANT,
    } as const;
    const occupationMap: PreparedOccupationMapType = {
      [TONG_PLACE_TYPE.ARCHITECTURE]: [],
      [TONG_PLACE_TYPE.CIVIL_ENGINEERING]: [],
      [TONG_PLACE_TYPE.PLANT]: [],
      [TONG_PLACE_TYPE.ETC]: [],
    };
    occupationMap[TONG_PLACE_TYPE.PLANT] = [];
    occupationMap[TONG_PLACE_TYPE.ARCHITECTURE] = [];
    occupationMap[TONG_PLACE_TYPE.CIVIL_ENGINEERING] = [];
    const jobPositions: PreparedJobTitlesType = [];
    const result: PreparedJobTitleAndOccupationMapType = {
      jobPositions,
      occupationMap,
    };
    for (const sheet of workbook.worksheets) {
      if (index === JOB_POSITION_SHEET_INDEX) {
        sheet.eachRow(function (row, rowNumber) {
          if (rowNumber <= JOB_POSITION_SHEET_ROW_HEAD_INDEX) return;
          const values = JSON.parse(JSON.stringify(row.values));
          values.forEach((value: string | number | null, col: number) => {
            if (col === 3 && isString(value)) {
              jobPositions.push(value.normalize('NFC'));
            }
          });
        });
      } else if (index === JOB_OCCUPATION_SHEET_INDEX) {
        sheet.eachRow(function (row, rowNumber) {
          if (rowNumber <= OCCUPATION_SHEET_ROW_HEAD_INDEX) return;
          const values = JSON.parse(JSON.stringify(row.values));
          values.forEach(
            setOccupationMap(
              occupationColumnIndex,
              parsingTextFr0kRichTextProperty,
              occupationMap,
            ),
          );
        });
      }
      index += 1;
    }
    expect(occupationMap.ARCHITECTURE).toBeInstanceOf(Array);
    expect(occupationMap.ARCHITECTURE.length).toEqual(37);
    expect(occupationMap.CIVIL_ENGINEERING).toBeInstanceOf(Array);
    expect(occupationMap.CIVIL_ENGINEERING.length).toEqual(36);
    expect(occupationMap.PLANT).toBeInstanceOf(Array);
    expect(occupationMap.PLANT.length).toEqual(41);
    expect(jobPositions).toBeInstanceOf(Array);
    expect(jobPositions.length).toEqual(27);
    await writeFile(
      Path.resolve(
        __dirname,
        '../../../../',
        PREPARE_JOB_POSITION_AND_OCCUPATION_TEMPLATE_FILE_NAME,
      ),
      JSON.stringify(result),
    );
  });
});
