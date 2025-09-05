import { Equal, IsNull, MigrationInterface, QueryRunner } from 'typeorm';
import * as ExcelJS from 'exceljs';
import * as Path from 'path';
import { PREPARE_SAFETY_EDUCATION_SPECIAL_XLSX_V1_FILE_NAME } from '../../../constants/PreparedTemplateFileConstants';
import { SafetyEducationMetaData } from '../entities/safetyEducationMetaData.entity';

const SafetyMetaDataTableName = 'safety_education_meta_data';

async function migrationSafeEducationMetaDataTemplate(
  queryRunner: QueryRunner,
) {
  const HEADER_ROW_NUMBER = 1;
  const KEY_COLUMN_NUMBER = 1;
  const TITLE_COLUMN_NUMBER = 2;
  const CONTENT_COLUMN_NUMBER = 3;
  const workbook: ExcelJS.Workbook = new ExcelJS.Workbook();
  const path = Path.resolve(
    __dirname,
    '../templates/',
    PREPARE_SAFETY_EDUCATION_SPECIAL_XLSX_V1_FILE_NAME,
  );
  await (workbook.xlsx as ExcelJS.Xlsx).readFile(path);
  const sheet: ExcelJS.Worksheet = workbook.worksheets[2];
  const dataObject = {};
  let previousKey = undefined;
  let previousNumberIndex = 0;
  const regexp = /^\d+\./;
  sheet.eachRow(function (row: ExcelJS.Row, rowNumber) {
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
      row.eachCell((cell: ExcelJS.Cell, colNumber) => {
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
  const result = await queryRunner.manager.save(
    SafetyEducationMetaData,
    Object.entries(dataObject).map(([key, value]: any) => {
      const safetyMetaDataEntity = new SafetyEducationMetaData();
      safetyMetaDataEntity.isSpecial = key === 'special';
      safetyMetaDataEntity.title = value.key;
      safetyMetaDataEntity.content = value.rowData;
      if (key !== 'special') safetyMetaDataEntity.sortingIndex = parseInt(key);
      return safetyMetaDataEntity;
    }),
  );
  return result;
}

export class SafetyEducationMetaDataMigration1714699754678
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await migrationSafeEducationMetaDataTemplate(queryRunner);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await this.checkHasTable(queryRunner);
    const result = await queryRunner.manager.softDelete(
      SafetyEducationMetaData,
      {
        deletedAt: IsNull(),
      },
    );
    return;
  }

  private async checkHasTable(queryRunner: QueryRunner) {
    const isExistSafetyMetaDataTable = await queryRunner.hasTable(
      SafetyMetaDataTableName,
    );
    if (!isExistSafetyMetaDataTable)
      throw new Error(
        `${SafetyEducationMetaDataMigration1714699754678.name} up action must be ${SafetyMetaDataTableName}`,
      );
  }
}
