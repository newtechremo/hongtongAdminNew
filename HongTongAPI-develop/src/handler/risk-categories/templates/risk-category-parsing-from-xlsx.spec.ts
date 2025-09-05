import { map } from 'lodash';
import * as ExcelJS from 'exceljs';
import * as Path from 'path';
import { PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_FILE_NAME } from '../../../constants/PreparedTemplateFileConstants';

describe.skip('위험성 평가 대분류,소분류,위험요인,개선대책 template excel parsing spec', () => {
  it('should success parsing', async () => {
    const HEADER_ROW_NUMBER = 1;
    const parsingTextFr0kRichTextProperty = (richText: Array<any>) =>
      map(richText, 'text').join('');
    const workbook = new ExcelJS.Workbook();
    const path = Path.resolve(
      __dirname,
      PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_FILE_NAME,
    );
    await workbook.xlsx.readFile(path);
    let sheetDataLength = 0;
    const sheet = workbook.worksheets[0];
    const row = sheet.getRow(HEADER_ROW_NUMBER);
    const majorCategoryKey = row.values[1];
    const subCategoryKey = row.values[2];
    const riskFactorCategoryKey = row.values[3];
    const counterMeasureKey = row.values[4];

    const categoryMap = {};
    categoryMap[majorCategoryKey] = [];
    categoryMap[subCategoryKey] = [];
    categoryMap[riskFactorCategoryKey] = [];
    categoryMap[counterMeasureKey] = [];
    sheet.eachRow(function (row, rowNumber) {
      if (HEADER_ROW_NUMBER > rowNumber) return;
      const majorCategoryValue = row.values[1];
      const subCategoryValue = row.values[2];
      const riskFactorCategoryValue = row.values[3];
      const counterMeasureValue = row.values[4];
      categoryMap[majorCategoryKey].push(majorCategoryValue);
      categoryMap[subCategoryKey].push(subCategoryValue);
      categoryMap[riskFactorCategoryKey].push(riskFactorCategoryValue);
      categoryMap[counterMeasureKey].push(counterMeasureValue);
      sheetDataLength = rowNumber;
    });

    expect(categoryMap[majorCategoryKey].length).toEqual(
      categoryMap[subCategoryKey].length,
    );
    expect(categoryMap[subCategoryKey].length).toEqual(
      categoryMap[riskFactorCategoryKey].length,
    );
    expect(categoryMap[riskFactorCategoryKey].length).toEqual(
      categoryMap[counterMeasureKey].length,
    );
    expect(categoryMap[riskFactorCategoryKey].length).toEqual(sheetDataLength);
  });
});
