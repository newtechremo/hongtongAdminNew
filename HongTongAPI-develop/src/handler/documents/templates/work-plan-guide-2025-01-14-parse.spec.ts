import * as Path from 'path';
import { WORK_PLAN_GUIDE_TEMPLATE_XLSX_V1_FILE_NAME } from '../../../constants/PreparedTemplateFileConstants';
import * as ExcelJS from 'exceljs';
import { WorkPlanGuideParser } from '../utils/work-plan-guide-utils';
import {
  WORK_PLAN_WORKING_CATEGORY_ENUM,
  WORK_PLAN_WORKING_CATEGORY_ENUM_DEFAULT_SWAGGER,
} from '../enum/document-type.enum';
import { getEnumValues } from '@nestjs/swagger/dist/utils/enum.utils';

/**
 * 작업계획서 가이드 데이터 파싱 테스트 및 프로바이더에 제공할 json 파일 생성 스크립트.
 * README.md 에 내용 정리된대로 업데이트 하는 경우만 실행하도록 한다.
 */
describe.skip('작업계획서 가이드 데이터 2025-01-14 버전1 파싱 spec', () => {
  const parser = new WorkPlanGuideParser();
  let workBook: ExcelJS.Workbook;
  beforeAll(async () => {
    workBook = new ExcelJS.Workbook();
    const path = Path.resolve(
      __dirname,
      WORK_PLAN_GUIDE_TEMPLATE_XLSX_V1_FILE_NAME,
    );
    await workBook.xlsx.readFile(path);
    parser.initWorkBook(workBook).parse();
  });
  describe('파싱 spec', () => {
    it('should return 파싱 데이터', () => {
      const data = parser.toJSON();
      expect(data).toBeDefined();
      getEnumValues(WORK_PLAN_WORKING_CATEGORY_ENUM).forEach(
        (value: string | number) => {
          const parsingData =
            data[WORK_PLAN_WORKING_CATEGORY_ENUM_DEFAULT_SWAGGER[value]];
          expect(parsingData).toBeDefined();
          expect(parsingData.workplaceSafetyCheckList).toBeInstanceOf(Array);
        },
      );
    });
    it('should return 파싱 데이터', async () => {
      const data = await parser.toJSONFile();
      expect(data).toBeDefined();
    });
  });
});
