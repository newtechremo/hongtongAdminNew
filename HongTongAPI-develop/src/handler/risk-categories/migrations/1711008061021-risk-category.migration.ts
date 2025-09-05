import { IsNull, MigrationInterface, Not, QueryRunner } from 'typeorm';
import * as ExcelJS from 'exceljs';
import * as Path from 'path';
import { RiskMetaMajorCategory } from '../entities/risk-meta-major-category.entity';
import { RiskMetaSubCategory } from '../entities/risk-meta-sub-category.entity';
import { RiskMetaRiskFactorCategory } from '../entities/risk-meta-risk-factor-category.entity';
import { RiskMetaCounterMeasureCategory } from '../entities/risk-meta-counter-measure-category.entity';
import { isString, map } from 'lodash';
import { PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_FILE_NAME } from '../../../constants/PreparedTemplateFileConstants';

const RiskMetaMajorCategoryTableName = 'risk_meta_major_category';
const RiskMetaSubCategoryTableName = 'risk_meta_sub_category';
const RiskMetaRiskFactorCategoryTableName = 'risk_meta_risk_factor_category';
const RiskMetaCounterMeasureCategoryTableName =
  'risk_meta_counter_measure_category';

export class RiskCategoryMigration1711008061021 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const HEADER_ROW_NUMBER = 1;
    const workbook = new ExcelJS.Workbook();
    const path = Path.resolve(
      __dirname,
      '../templates/',
      PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_FILE_NAME,
    );
    await workbook.xlsx.readFile(path);
    const sheet = workbook.worksheets[0];
    const categoryMap = {};
    sheet.eachRow(function (row, rowNumber) {
      if (HEADER_ROW_NUMBER >= rowNumber) return;
      const majorCategoryValue = isString(row.values[1])
        ? row.values[1].normalize('NFC')
        : map(row.values[1], 'text').join('').normalize('NFC');
      const subCategoryValue = isString(row.values[2])
        ? row.values[2].normalize('NFC')
        : map(row.values[2], 'text').join('').normalize('NFC');
      const riskFactorCategoryValue = isString(row.values[3])
        ? row.values[3].normalize('NFC')
        : map(row.values[3], 'text').join('').normalize('NFC');
      const counterMeasureValue = isString(row.values[4])
        ? row.values[4].normalize('NFC')
        : map(row.values[4], 'text').join('').normalize('NFC');
      categoryMap[majorCategoryValue] = {};
    });
    sheet.eachRow(function (row, rowNumber) {
      if (HEADER_ROW_NUMBER >= rowNumber) return;
      const majorCategoryValue = isString(row.values[1])
        ? row.values[1].normalize('NFC')
        : map(row.values[1], 'text').join('').normalize('NFC');
      const subCategoryValue = isString(row.values[2])
        ? row.values[2].normalize('NFC')
        : map(row.values[2], 'text').join('').normalize('NFC');
      const riskFactorCategoryValue = isString(row.values[3])
        ? row.values[3].normalize('NFC')
        : map(row.values[3], 'text').join('').normalize('NFC');
      const counterMeasureValue = isString(row.values[4])
        ? row.values[4].normalize('NFC')
        : map(row.values[4], 'text').join('').normalize('NFC');
      categoryMap[majorCategoryValue][subCategoryValue] = {};
    });
    sheet.eachRow(function (row, rowNumber) {
      if (HEADER_ROW_NUMBER >= rowNumber) return;
      const majorCategoryValue = isString(row.values[1])
        ? row.values[1].normalize('NFC')
        : map(row.values[1], 'text').join('').normalize('NFC');
      const subCategoryValue = isString(row.values[2])
        ? row.values[2].normalize('NFC')
        : map(row.values[2], 'text').join('').normalize('NFC');
      const riskFactorCategoryValue = isString(row.values[3])
        ? row.values[3].normalize('NFC')
        : map(row.values[3], 'text').join('').normalize('NFC');
      const counterMeasureValue = isString(row.values[4])
        ? row.values[4].normalize('NFC')
        : map(row.values[4], 'text').join('').normalize('NFC');
      categoryMap[majorCategoryValue][subCategoryValue][
        riskFactorCategoryValue
      ] = counterMeasureValue;
    });
    const riskMetaMajorCategories = await queryRunner.manager.save(
      RiskMetaMajorCategory,
      Object.keys(categoryMap).map((majorCategoryText: string) =>
        queryRunner.manager.create(RiskMetaMajorCategory, {
          text: majorCategoryText,
          default: true,
        }),
      ),
    );
    const riskMetaSubCategories = await queryRunner.manager.save(
      RiskMetaSubCategory,
      riskMetaMajorCategories
        .map((riskMetaMajorCategory) => {
          return Object.keys(categoryMap[riskMetaMajorCategory.text]).map(
            (subCategoryText: string) =>
              queryRunner.manager.create(RiskMetaSubCategory, {
                text: subCategoryText,
                default: true,
                majorCategoryUUID: riskMetaMajorCategory.uuid,
              }),
          );
        })
        .flat(),
    );
    const factorCreateList: RiskMetaRiskFactorCategory[] = [];

    riskMetaSubCategories.forEach((sub) => {
      riskMetaMajorCategories.forEach((major) => {
        if (sub.majorCategoryUUID === major.uuid) {
          Object.keys(categoryMap[major.text][sub.text]).forEach(
            (factorText) => {
              factorCreateList.push(
                queryRunner.manager.create(RiskMetaRiskFactorCategory, {
                  text: factorText,
                  default: true,
                  subCategoryUUID: sub.uuid,
                }),
              );
            },
          );
        }
      });
    });

    const riskMetaRiskFactorCategories = await queryRunner.manager.save(
      RiskMetaRiskFactorCategory,
      factorCreateList,
    );
    const counterMeasureCreateList: RiskMetaCounterMeasureCategory[] = [];
    riskMetaRiskFactorCategories.forEach((factor) => {
      riskMetaSubCategories.forEach((sub) => {
        riskMetaMajorCategories.forEach((major) => {
          if (
            sub.majorCategoryUUID === major.uuid &&
            factor.subCategoryUUID === sub.uuid
          ) {
            counterMeasureCreateList.push(
              queryRunner.manager.create(RiskMetaCounterMeasureCategory, {
                text: isString(categoryMap[major.text][sub.text][factor.text])
                  ? categoryMap[major.text][sub.text][factor.text].normalize(
                      'NFC',
                    )
                  : map(categoryMap[major.text][sub.text][factor.text], 'text')
                      .join('')
                      .normalize('NFC'),
                default: true,
                riskFactorCategoryUUID: factor.uuid,
              }),
            );
          }
        });
      });
    });
    const riskMetaCounterMeasureCategories = await queryRunner.manager.save(
      RiskMetaCounterMeasureCategory,
      counterMeasureCreateList,
    );

    return;
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await this.checkHasTable(queryRunner);

    const majorResults = await queryRunner.manager.softDelete(
      RiskMetaMajorCategory,
      { uuid: Not(IsNull()), default: true },
    );
    const subResults = await queryRunner.manager.softDelete(
      RiskMetaSubCategory,
      { uuid: Not(IsNull()), default: true },
    );
    const factorResults = await queryRunner.manager.softDelete(
      RiskMetaRiskFactorCategory,
      { uuid: Not(IsNull()), default: true },
    );
    const counterMeasureResults = await queryRunner.manager.softDelete(
      RiskMetaCounterMeasureCategory,
      { uuid: Not(IsNull()), default: true },
    );
    console.log(majorResults.affected);
    console.log(subResults.affected);
    console.log(factorResults.affected);
    console.log(counterMeasureResults.affected);
    return;
  }

  private async checkHasTable(queryRunner: QueryRunner) {
    const isExistRiskMetaMajorCategoryTable = await queryRunner.hasTable(
      RiskMetaMajorCategoryTableName,
    );
    const isExistRiskMetaSubCategoryTable = await queryRunner.hasTable(
      RiskMetaSubCategoryTableName,
    );
    const isExistRiskMetaRiskFactorCategoryTable = await queryRunner.hasTable(
      RiskMetaRiskFactorCategoryTableName,
    );
    const isExistRiskMetaCounterMeasureCategoryTable =
      await queryRunner.hasTable(RiskMetaCounterMeasureCategoryTableName);
    if (!isExistRiskMetaMajorCategoryTable)
      throw new Error(
        `${RiskCategoryMigration1711008061021.name} up action must be ${RiskMetaCounterMeasureCategoryTableName}`,
      );
    if (!isExistRiskMetaSubCategoryTable)
      throw new Error(
        `${RiskCategoryMigration1711008061021.name} up action must be ${RiskMetaSubCategoryTableName}`,
      );
    if (!isExistRiskMetaRiskFactorCategoryTable)
      throw new Error(
        `${RiskCategoryMigration1711008061021.name} up action must be ${RiskMetaRiskFactorCategoryTableName}`,
      );
    if (!isExistRiskMetaCounterMeasureCategoryTable)
      throw new Error(
        `${RiskCategoryMigration1711008061021.name} up action must be ${RiskMetaCounterMeasureCategoryTableName}`,
      );
  }
}
