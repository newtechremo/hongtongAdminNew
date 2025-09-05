import { MigrationInterface, QueryRunner } from 'typeorm';
import { promisify } from 'util';
import * as fs from 'fs';
import { PREPARE_JOB_POSITION_AND_OCCUPATION_TEMPLATE_FILE_NAME } from '../../../constants/PreparedTemplateFileConstants';

import * as Path from 'path';
import { PreparedJobTitleAndOccupationMapType } from '../../../types/prepared-job-title-and-occupation-map-types';
import { JOB_TITLE_CATEGORY } from '../enum/job-title-category.enum';
import { JobTitle } from '../entities/job-title.entity';

const readFile = promisify(fs.readFile);
const JobTitleTableName = 'job_title';

export class JobTitleMigration1706087001711 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const JobTitleCategory: {
      [key in keyof typeof JOB_TITLE_CATEGORY]: keyof typeof JOB_TITLE_CATEGORY;
    } = {
      POSITION: 'POSITION',
      ARCHITECTURE: 'ARCHITECTURE',
      CIVIL_ENGINEERING: 'CIVIL_ENGINEERING',
      PLANT: 'PLANT',
    };
    const preparedJobTitleAndOccupationJsonTemplateString = await readFile(
      Path.resolve(
        __dirname,
        '../../../../',
        PREPARE_JOB_POSITION_AND_OCCUPATION_TEMPLATE_FILE_NAME,
      ),
      'utf8',
    );
    const preparedJobTitleAndOccupationJson: PreparedJobTitleAndOccupationMapType =
      JSON.parse(preparedJobTitleAndOccupationJsonTemplateString);
    const preparedJobPositions = preparedJobTitleAndOccupationJson.jobPositions;
    const preparedArchitectureOccupation =
      preparedJobTitleAndOccupationJson.occupationMap.ARCHITECTURE;
    const preparedCivilEngineeringOccupation =
      preparedJobTitleAndOccupationJson.occupationMap.CIVIL_ENGINEERING;
    const preparedPlantOccupation =
      preparedJobTitleAndOccupationJson.occupationMap.PLANT;
    const isExistJobTitleTable = await queryRunner.hasTable(JobTitleTableName);
    if (!isExistJobTitleTable) {
      throw new Error(
        `${JobTitleMigration1706087001711.name} up action must be after Table init`,
      );
    }
    const jobTitleEntities = preparedJobPositions.map((jobTitle) =>
      queryRunner.manager.create(JobTitle, {
        position: jobTitle,
        category: JOB_TITLE_CATEGORY.POSITION,
        default: true,
      }),
    );
    const architectureOccupationEntities = preparedArchitectureOccupation.map(
      (occupation) =>
        queryRunner.manager.create(JobTitle, {
          occupation,
          category: JOB_TITLE_CATEGORY.ARCHITECTURE,
          default: true,
        }),
    );
    const civilEngineeringOccupationEntities =
      preparedArchitectureOccupation.map((occupation) =>
        queryRunner.manager.create(JobTitle, {
          occupation,
          category: JOB_TITLE_CATEGORY.CIVIL_ENGINEERING,
          default: true,
        }),
      );
    const plantOccupationEntities = preparedArchitectureOccupation.map(
      (occupation) =>
        queryRunner.manager.create(JobTitle, {
          occupation,
          category: JOB_TITLE_CATEGORY.PLANT,
          default: true,
        }),
    );
    const jobTitleList = await queryRunner.manager.save(
      JobTitle,
      jobTitleEntities,
    );
    const architectureOccupationList = await queryRunner.manager.save(
      JobTitle,
      architectureOccupationEntities,
    );
    const civilEngineeringOccupationList = await queryRunner.manager.save(
      JobTitle,
      civilEngineeringOccupationEntities,
    );
    const plantOccupationList = await queryRunner.manager.save(
      JobTitle,
      plantOccupationEntities,
    );
    return Promise.resolve();
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const isExistJobTitleTable = await queryRunner.hasTable(JobTitleTableName);
    if (!isExistJobTitleTable) {
      throw new Error(
        `${JobTitleMigration1706087001711.name} down action must be after Table init`,
      );
    }
    await queryRunner.manager.delete(JobTitle, {
      default: true,
    });
    return Promise.resolve();
  }
}
