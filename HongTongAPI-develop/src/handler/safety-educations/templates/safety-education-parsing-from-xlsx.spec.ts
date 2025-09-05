import * as ExcelJS from 'exceljs';
import * as Path from 'path';
import { PREPARE_SAFETY_EDUCATION_SPECIAL_XLSX_V1_FILE_NAME } from '../../../constants/PreparedTemplateFileConstants';

describe('안전교육 엑셀 파싱 spec', () => {
  it.skip('should success parsing', async () => {
    const HEADER_ROW_NUMBER = 1;
    const KEY_COLUMN_NUMBER = 1;
    const TITLE_COLUMN_NUMBER = 2;
    const CONTENT_COLUMN_NUMBER = 3;
    const workbook = new ExcelJS.Workbook();
    const path = Path.resolve(
      __dirname,
      PREPARE_SAFETY_EDUCATION_SPECIAL_XLSX_V1_FILE_NAME,
    );
    await workbook.xlsx.readFile(path);
    const sheet = workbook.worksheets[0];
    const dataObject = {};
    let previousKey = undefined;
    let previousNumberIndex = 0;
    const regexp = /^\d+\./;
    sheet.eachRow(function (row, rowNumber) {
      if (HEADER_ROW_NUMBER >= rowNumber) return;
      const key = row.getCell(KEY_COLUMN_NUMBER).value;
      if (key) {
        const matchArray = key.toString().match(regexp);
        if (matchArray) {
          const numberIndex = key
            .toString()
            .slice(matchArray.index, matchArray[0].length - 1);

          previousNumberIndex = parseInt(numberIndex);
        } else {
          previousNumberIndex = 'special' as unknown as number;
        }
        previousKey = key.toString().replace(regexp, '');
        dataObject[previousNumberIndex] = { key: previousKey, rowData: '' };
        row.eachCell((cell, colNumber) => {
          if (colNumber === CONTENT_COLUMN_NUMBER) {
            dataObject[previousNumberIndex].rowData += cell.value
              ? cell.value.toString() + '\n'
              : '\n';
          } else if (colNumber === KEY_COLUMN_NUMBER) {
            return;
          } else {
            dataObject[previousNumberIndex].rowData += cell.value
              ? cell.value.toString() + '\n'
              : '\n';
          }
        });
      } else {
        row.eachCell((cell, colNumber) => {
          if (colNumber === CONTENT_COLUMN_NUMBER) {
            dataObject[previousNumberIndex].rowData += cell.value
              ? cell.value.toString() + '\n'
              : '\n';
          } else {
            dataObject[previousNumberIndex].rowData += cell.value
              ? cell.value.toString()
              : '';
          }
        });
      }
    });
    console.log(dataObject);
    expect(dataObject).toBeDefined();
  });
});
