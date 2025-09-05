import * as ExcelJS from 'exceljs';
import * as Path from 'path';
import { promisify } from 'util';
import * as fs from 'fs';
import {
  AGREEMENT_TEMPLATE_FILE_NAME_KR,
  AGREEMENT_TEMPLATE_XLSX_V1_FILE_NAME,
} from '../../../constants/PreparedTemplateFileConstants';
import { sheetName } from './sheetName';
import {
  AgreementTemplate,
  CreateAgreementTemplateDto,
} from '../dto/agreement-template.dto';
import { AgreementSector } from '../dto/agreement-sector.dto';
import { validate } from 'class-validator';
import {
  createAgreementItem,
  setSectorItemResultToAgreementItem,
} from '../agreement-template.provider';

const writeFile = promisify(fs.writeFile);

describe(`현장통 현장별 동의서 관리 폼`, () => {
  it(`json 생성`, async () => {
    const workbook = new ExcelJS.Workbook();
    const path = Path.resolve(__dirname, AGREEMENT_TEMPLATE_XLSX_V1_FILE_NAME);
    await workbook.xlsx.readFile(path);

    // sheet index;
    let index = 0;
    const AGREEMENT_PERSONAL_INFORMATION_INDEX = 0;
    const AGREEMENT_TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_INDEX = 1;
    const AGREEMENT_SAFETY_MANAGEMENT_PLEDGE_INDEX = 2;
    const AGREEMENT_HEALTH_QUESTIONNAIRE_INDEX = 3;

    const result = {};
    result[sheetName['ko-KR'].PERSONAL_INFORMATION] = {};
    result[sheetName['ko-KR'].TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT] = {};
    result[sheetName['ko-KR'].SAFETY_MANAGEMENT_PLEDGE] = {};
    result[sheetName['ko-KR'].HEALTH_QUESTIONNAIRE] = {};
    const whiteSpace = ' ';
    for (const sheet of workbook.worksheets) {
      const columnValue = sheet.getRow(1).values;
      const form = {};
      sheet.eachRow(function (row, rowNumber) {
        const values = JSON.parse(JSON.stringify(row.values)).filter(
          (item) => item !== null && item !== undefined,
        );
        if (rowNumber === 1) return;
        Object.assign(form, {
          [rowNumber - 1]: {
            [columnValue[1].replace(whiteSpace, '')]: values[0],
            [columnValue[2].replace(whiteSpace, '')]: values[1],
            [columnValue[3].replace(whiteSpace, '')]: values[2],
            [columnValue[4].replace(whiteSpace, '')]: values[3],
            [columnValue[5].replace(whiteSpace, '').replace('1', '')]: [
              values[4],
              values[5],
              values[6],
              values[7],
            ].filter((item) => item !== undefined),
          },
        });
      });
      if (index === AGREEMENT_PERSONAL_INFORMATION_INDEX) {
        Object.assign(result[sheetName['ko-KR'].PERSONAL_INFORMATION], form);
      } else if (
        index === AGREEMENT_TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_INDEX
      ) {
        Object.assign(
          result[
            sheetName['ko-KR'].TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT
          ],
          form,
        );
      } else if (index === AGREEMENT_SAFETY_MANAGEMENT_PLEDGE_INDEX) {
        Object.assign(
          result[sheetName['ko-KR'].SAFETY_MANAGEMENT_PLEDGE],
          form,
        );
      } else if (index === AGREEMENT_HEALTH_QUESTIONNAIRE_INDEX) {
        Object.assign(result[sheetName['ko-KR'].HEALTH_QUESTIONNAIRE], form);
      }
      index += 1;
    }
    const agreementTemplates = {};
    agreementTemplates['ko-KR'] = {};
    Object.entries(result).forEach(([key, value]) => {
      if (!agreementTemplates['ko-KR'][key]) {
        const createAgreementTemplateDto = new CreateAgreementTemplateDto();
        createAgreementTemplateDto.title = key;
        createAgreementTemplateDto.locale = 'ko-KR';

        agreementTemplates['ko-KR'][key] = new AgreementTemplate(
          createAgreementTemplateDto,
        );
      }

      const sectors = Object.values(value).map((sectorObject) => {
        const sectorInstance = new AgreementSector();
        sectorInstance.sector = sectorObject['섹터'];
        sectorInstance.title = sectorObject['타이틀'];
        const agreementItem = createAgreementItem(sectorObject);
        const agreementArray = sectorObject['동의항목'];
        setSectorItemResultToAgreementItem(
          sectorObject,
          agreementArray,
          agreementItem,
        );
        sectorInstance.agreementItems.push(agreementItem);
        return sectorInstance;
      });
      sectors.forEach((sectorInstance) => {
        agreementTemplates['ko-KR'][key].addSector(sectorInstance);
      });
    });
    expect(agreementTemplates['ko-KR']).toBeDefined();
    expect(
      agreementTemplates['ko-KR'][sheetName['ko-KR'].PERSONAL_INFORMATION],
    ).toBeInstanceOf(AgreementTemplate);
    const personalErrors = await validate(
      agreementTemplates['ko-KR'][sheetName['ko-KR'].PERSONAL_INFORMATION],
    );
    const trainingErrors = await validate(
      agreementTemplates['ko-KR'][
        sheetName['ko-KR'].TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT
      ],
    );
    const safetyErrors = await validate(
      agreementTemplates['ko-KR'][sheetName['ko-KR'].SAFETY_MANAGEMENT_PLEDGE],
    );
    const healthErrors = await validate(
      agreementTemplates['ko-KR'][sheetName['ko-KR'].HEALTH_QUESTIONNAIRE],
    );
    expect(personalErrors.length).toEqual(0);
    expect(trainingErrors.length).toEqual(0);
    expect(safetyErrors.length).toEqual(0);
    expect(healthErrors.length).toEqual(0);
    await writeFile(
      Path.resolve(__dirname, '../../../../', AGREEMENT_TEMPLATE_FILE_NAME_KR),
      JSON.stringify(result),
    );
  });
});
