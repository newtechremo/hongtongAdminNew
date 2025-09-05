/* eslint-disable prefer-const */
import {
  CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from './../../constants/ProvideConstants';
import { addHours } from 'date-fns';
import * as Path from 'path';
import { join } from 'path';
import * as fs from 'fs';
import * as moment from 'moment-timezone';
import { DataSource, Repository } from 'typeorm';
import { ContractorAttendance } from '../../handler/contractor-attendances/entities/contractor-attendance.entity';
import { PartnerCompanyAttendance } from '../../handler/partner-company-attendances/entities/partner-company-attendance.entity';
import { TongPlaceAttendance } from '../../handler/tong-place-attendances/entities/tong-place-attendance.entity';
import { Test, TestingModule } from '@nestjs/testing';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { DatabaseModule } from '../../database/database.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { Logger } from '@nestjs/common';
import {
  CONTRACTOR_ATTENDANCES_REPOSITORY,
  DATA_SOURCE,
  PARTNER_COMPANY_ATTENDANCES_REPOSITORY,
  TONG_PLACE_ATTENDANCES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { usersProviders } from '../../group-providers/users.providers';
import { User } from '../../handler/users/entities/user.entity';
import { Contractor } from '../../handler/contractors/entities/contractor.entity';
import { PartnerCompany } from '../../handler/partner-companies/entities/partner-company.entity';
import { TongPlace } from '../../handler/tong-places/entities/tong-place.entity';
import { JobTitle } from '../../handler/job-titles/entities/job-title.entity';
import { Team } from '../../handler/teams/entities/team.entity';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { findContractor } from '../findRelations/find-contractor';
import { findUser } from '../findRelations/find-user';
import { findTongPlace } from '../findRelations/find-tong-place';
import { findJobTitle } from '../findRelations/find-job-title';
import { findTeam } from '../findRelations/find-team';
import { findPartnerCompany } from '../findRelations/find-partner-company';
import { ContractorAttendanceCount } from '../../handler/contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { PartnerCompanyAttendanceCount } from '../../handler/partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { TongPlaceAttendanceCount } from '../../handler/tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { contractorAttendanceCountsProviders } from '../../group-providers/contractor-attendance-counts.provider';
import { partnerCompanyAttendanceCountsProviders } from '../../group-providers/partner-company-attendance-counts.providers';
import { tongPlaceAttendanceCountsProviders } from '../../group-providers/tong-place-attendance-counts.providers';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';

/**
 * 240624 resource attendance, resource attendance count 시간 데이터 date->timestamp로 변경
 * 기존 데이터들 포멧 변경하여 다시 db 저장하기 위해 작성한 코드
 */
describe.skip(`attendance count`, () => {
  let module: TestingModule;
  let dataSource: DataSource;
  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let partnerCompanyAttendancesRepository: Repository<PartnerCompanyAttendance>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let contractorAttendanceCountsRepository: Repository<ContractorAttendanceCount>;
  let partnerCompanyAttendanceCountsRepository: Repository<PartnerCompanyAttendanceCount>;
  let tongPlaceAttendanceCountsRepository: Repository<TongPlaceAttendanceCount>;

  let usersRepository: Repository<User>;
  let contractorsRepository: Repository<Contractor>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let tongPlacesRepository: Repository<TongPlace>;
  let jobTitlesRepository: Repository<JobTitle>;
  let teamsRepository: Repository<Team>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [],
      providers: [
        ...usersProviders,
        ...attendancesProviders,
        ...contractorsProviders,
        ...partnerCompaniesProviders,
        ...tongPlacesProviders,
        ...contractorAttendanceCountsProviders,
        ...partnerCompanyAttendanceCountsProviders,
        ...tongPlaceAttendanceCountsProviders,
        ...jobTitlesProviders,
        ...teamsProviders,
      ],
      imports: [
        DatabaseModule,
        MongodbModule.forRootAsync(
          [join(__dirname, '**', '*.schema{.ts,.js}')],
          {
            autoIndex: true,
            autoCreate: true,
            authSource: 'admin',
            connectTimeoutMS: 1000 * 10,
            socketTimeoutMS: 1000 * 10,
            minPoolSize: 10,
            maxPoolSize: 20,
          },
        ),
        MongoProvidersModule,
        RemoLoggerModule.register(new Logger('csv-modify')),
      ],
    }).compile();
    await module.init();

    dataSource = module.get<DataSource>(DATA_SOURCE);
    contractorAttendancesRepository = module.get<
      Repository<ContractorAttendance>
    >(CONTRACTOR_ATTENDANCES_REPOSITORY);
    partnerCompanyAttendancesRepository = module.get<
      Repository<PartnerCompanyAttendance>
    >(PARTNER_COMPANY_ATTENDANCES_REPOSITORY);
    tongPlaceAttendancesRepository = module.get<
      Repository<TongPlaceAttendance>
    >(TONG_PLACE_ATTENDANCES_REPOSITORY);
    contractorAttendanceCountsRepository = module.get<
      Repository<ContractorAttendanceCount>
    >(CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY);
    partnerCompanyAttendanceCountsRepository = module.get<
      Repository<PartnerCompanyAttendanceCount>
    >(PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY);
    tongPlaceAttendanceCountsRepository = module.get<
      Repository<TongPlaceAttendanceCount>
    >(TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY);

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await dataSource.destroy();
    await module.close();
  });

  it(`attendance count`, async () => {
    const fileList = [];

    for (const fileItem of fileList) {
      const path = Path.resolve(__dirname, fileItem);
      const file = fs.readFileSync(path, 'utf-8');
      const rows = file.split('\n');
      if (rows[rows.length - 1] === '') {
        console.log('"" has been found');
        rows.pop();
      }

      let results = [];
      let columnTitle = [];
      for (const i in rows) {
        const row = rows[i];
        const data = row.split(',');

        if (i === '0') {
          columnTitle = data;
        } else {
          let row_data = {};
          for (const index in columnTitle) {
            const title = columnTitle[index];
            for (const index in columnTitle) {
              const title = columnTitle[index];
              row_data[title] = data[index];
            }
          }
          results.push(row_data);
        }
      }
      const changeDayResult = results.map((item, index) => {
        item.createdAt =
          item.createdAt.replaceAll('"', '') !== '0000-00-00 00:00:00.000000'
            ? new Date(item.createdAt.replaceAll('"', ''))
            : new Date(item.targetDayUTC);
        item.updatedAt =
          item.updatedAt.replaceAll('"', '') !== '0000-00-00 00:00:00.000000'
            ? new Date(item.updatedAt.replaceAll('"', ''))
            : new Date(item.targetDayUTC);
        item.deletedAt = null;
        item.counting = Number(item.counting);
        item.administratorCounting = Number(item.administratorCounting);
        item.commonMemberCounting = Number(item.commonMemberCounting);
        item.firstAttendanceAdministratorCounting = Number(
          item.firstAttendanceAdministratorCounting,
        );
        item.firstAttendanceCommonMemberCounting = Number(
          item.firstAttendanceCommonMemberCounting,
        );
        item.elderlyAdministratorCounting = Number(
          item.elderlyAdministratorCounting,
        );
        item.elderlyCommonMemberCounting = Number(
          item.elderlyCommonMemberCounting,
        );
        item.leaveWorkCounting = Number(item.leaveWorkCounting);
        item.leaveWorkAdministratorCounting = Number(
          item.leaveWorkAdministratorCounting,
        );
        item.leaveWorkCommonMemberCounting = Number(
          item.leaveWorkCommonMemberCounting,
        );
        item.leaveWorkAdministratorAccidentCounting = Number(
          item.leaveWorkAdministratorAccidentCounting,
        );
        item.leaveWorkCommonMemberAccidentCounting = Number(
          item.leaveWorkCommonMemberAccidentCounting,
        );

        item.targetDayUTC = new Date(
          moment(item.createdAt).startOf('day').toDate(),
        );
        item.targetDay = addHours(
          new Date(moment(item.createdAt).startOf('day').toDate()),
          -9,
        );
        return item;
      });

      const tongPlaces = await Promise.all(
        Array.from({ length: changeDayResult.length }, (k, v) => {
          return findTongPlace(
            changeDayResult[v].tongPlaceUUID,
            tongPlacesRepository,
          );
        }),
      );

      /**
       * DB 저장
       */
      if (fileItem.includes('contractor')) {
        const contractors = await Promise.all(
          Array.from({ length: changeDayResult.length }, (k, v) => {
            return findContractor(
              changeDayResult[v].contractorUUID,
              contractorsRepository,
            );
          }),
        );

        await Promise.all(
          Array.from({ length: changeDayResult.length }, (k, v) => {
            const contractorAttendanceCount =
              contractorAttendanceCountsRepository.create();
            Object.entries(changeDayResult[v]).forEach(([key, value]) => {
              if (key.includes('UUID')) return;
              contractorAttendanceCount[key] = value;
            });
            contractorAttendanceCount.contractor = contractors[v];
            contractorAttendanceCount.tongPlace = tongPlaces[v];
            return contractorAttendanceCountsRepository.save(
              contractorAttendanceCount,
            );
          }),
        );
      } else if (fileItem.includes('tong_place')) {
        const partnerCompanies = await Promise.all(
          Array.from({ length: changeDayResult.length }, (k, v) => {
            return findPartnerCompany(
              changeDayResult[v].partnerCompanyUUID,
              partnerCompaniesRepository,
            );
          }),
        );

        await Promise.all(
          Array.from({ length: changeDayResult.length }, (k, v) => {
            const partnerCompanyAttendanceCount =
              partnerCompanyAttendanceCountsRepository.create();
            Object.entries(changeDayResult[v]).forEach(([key, value]) => {
              if (key.includes('UUID')) return;
              partnerCompanyAttendanceCount[key] = value;
            });
            partnerCompanyAttendanceCount.partnerCompany = partnerCompanies[v];
            partnerCompanyAttendanceCount.tongPlace = tongPlaces[v];
            return partnerCompanyAttendanceCountsRepository.save(
              partnerCompanyAttendanceCount,
            );
          }),
        );
      } else if (fileItem.includes('partner_company')) {
        await Promise.all(
          Array.from({ length: changeDayResult.length }, (k, v) => {
            const tongPlaceAttendanceCount =
              tongPlaceAttendanceCountsRepository.create();
            Object.entries(changeDayResult[v]).forEach(([key, value]) => {
              if (key.includes('UUID')) return;
              tongPlaceAttendanceCount[key] = value;
            });
            tongPlaceAttendanceCount.tongPlace = tongPlaces[v];
            return tongPlaceAttendanceCountsRepository.save(
              tongPlaceAttendanceCount,
            );
          }),
        );
      }

      // const writePath = Path.join(
      //   __dirname,
      //   './modified-files',
      //   fileItem.split('/')[2],
      // );
      // const csvWriter = createObjectCsvWriter({
      //   path: writePath,
      //   header: Object.keys(changeDayResult[0]).map((key) => ({
      //     id: key,
      //     title: key,
      //   })),
      //   encoding: 'utf-8',
      // });
      // await csvWriter.writeRecords(changeDayResult);
    }
  });
  it(`attendance`, async () => {
    const fileList = [];
    for (const fileItem of fileList) {
      const path = Path.resolve(__dirname, fileItem);
      const file = fs.readFileSync(path, 'utf-8');
      const rows = file.split('\n');
      if (rows[rows.length - 1] === '') {
        console.log('"" has been found');
        rows.pop();
      }

      let results = [];
      let columnTitle = [];
      for (const i in rows) {
        const row = rows[i];
        const data = row.split(',');

        if (i === '0') {
          columnTitle = data;
        } else {
          let row_data = {};
          for (const index in columnTitle) {
            const title = columnTitle[index];
            for (const index in columnTitle) {
              const title = columnTitle[index];
              row_data[title] = data[index];
            }
          }
          results.push(row_data);
        }
      }
      const changeDayResult = results.map((item, index) => {
        item.createdAt = new Date(item.createdAt);
        item.updatedAt = new Date(item.updatedAt);
        item.deletedAt = null;
        item.attendanceTime = new Date(item.attendanceTime);
        item.leaveWorkTime =
          item.leaveWorkTime !== 'NULL' ? new Date(item.leaveWorkTime) : null;
        item.note = item.note !== 'NULL' ? item.note : null;
        item.attendanceDateUTC = new Date(
          moment(item.attendanceTime).startOf('day').toDate(),
        );
        item.attendanceDateLocal = addHours(
          new Date(moment(item.attendanceTime).startOf('day').toDate()),
          -9,
        );
        item.leaveWorkDateUTC =
          item.leaveWorkDateUTC !== 'NULL'
            ? new Date(moment(item.leaveWorkTime).startOf('day').toDate())
            : null;
        item.attendanceApproved = Number(item.attendanceApproved);
        item.isFirstAttendance = Number(item.isFirstAttendance);
        return item;
      });
      const users = await Promise.all(
        Array.from({ length: changeDayResult.length }, (k, v) => {
          return findUser(changeDayResult[v].userUUID, usersRepository);
        }),
      );
      const tongPlaces = await Promise.all(
        Array.from({ length: changeDayResult.length }, (k, v) => {
          return findTongPlace(
            changeDayResult[v].tongPlaceUUID,
            tongPlacesRepository,
          );
        }),
      );
      const jobTitles = await Promise.all(
        Array.from({ length: changeDayResult.length }, (k, v) => {
          return findJobTitle(
            changeDayResult[v].jobTitleUUID,
            jobTitlesRepository,
          );
        }),
      );
      const teams = await Promise.all(
        Array.from({ length: changeDayResult.length }, (k, v) => {
          return findTeam(changeDayResult[v].teamUUID, teamsRepository);
        }),
      );

      /**
       * DB 저장
       */
      if (fileItem.includes('contractor')) {
        const contractors = await Promise.all(
          Array.from({ length: changeDayResult.length }, (k, v) => {
            return findContractor(
              changeDayResult[v].contractorUUID,
              contractorsRepository,
            );
          }),
        );

        await Promise.all(
          Array.from({ length: changeDayResult.length }, (k, v) => {
            const contractorAttendance =
              contractorAttendancesRepository.create();
            Object.entries(changeDayResult[v]).forEach(([key, value]) => {
              if (key.includes('UUID')) return;
              contractorAttendance[key] = value;
            });
            contractorAttendance.user = users[v];
            contractorAttendance.contractor = contractors[v];
            contractorAttendance.tongPlace = tongPlaces[v];
            contractorAttendance.jobTitle = jobTitles[v];
            contractorAttendance.team = teams[v];
            return contractorAttendancesRepository.save(contractorAttendance);
          }),
        );
      } else if (fileItem.includes('partner_company')) {
        const partnerCompanies = await Promise.all(
          Array.from({ length: changeDayResult.length }, (k, v) => {
            return findPartnerCompany(
              changeDayResult[v].partnerCompanyUUID,
              partnerCompaniesRepository,
            );
          }),
        );

        await Promise.all(
          Array.from({ length: changeDayResult.length }, (k, v) => {
            const partnerCompanyAttendance =
              partnerCompanyAttendancesRepository.create();
            Object.entries(changeDayResult[v]).forEach(([key, value]) => {
              if (key.includes('UUID')) return;
              partnerCompanyAttendance[key] = value;
            });
            partnerCompanyAttendance.user = users[v];
            partnerCompanyAttendance.partnerCompany = partnerCompanies[v];
            partnerCompanyAttendance.tongPlace = tongPlaces[v];
            partnerCompanyAttendance.jobTitle = jobTitles[v];
            partnerCompanyAttendance.team = teams[v];
            return partnerCompanyAttendancesRepository.save(
              partnerCompanyAttendance,
            );
          }),
        );
      } else if (fileItem.includes('tong_place')) {
        await Promise.all(
          Array.from({ length: changeDayResult.length }, (k, v) => {
            const tongPlaceAttendance = tongPlaceAttendancesRepository.create();
            Object.entries(changeDayResult[v]).forEach(([key, value]) => {
              if (key.includes('UUID')) return;
              tongPlaceAttendance[key] = value;
            });
            tongPlaceAttendance.user = users[v];
            tongPlaceAttendance.tongPlace = tongPlaces[v];
            tongPlaceAttendance.jobTitle = jobTitles[v];
            tongPlaceAttendance.team = teams[v];
            if (changeDayResult[v].contractorUUID !== 'NULL') {
              tongPlaceAttendance.contractorUUID =
                changeDayResult[v].contractorUUID;
            } else {
              tongPlaceAttendance.contractorUUID = null;
              tongPlaceAttendance.contractorRole = null;
            }
            if (changeDayResult[v].partnerCompanyUUID !== 'NULL') {
              tongPlaceAttendance.partnerCompanyUUID =
                changeDayResult[v].partnerCompanyUUID;
            } else {
              tongPlaceAttendance.partnerCompanyUUID = null;
              tongPlaceAttendance.partnerCompanyRole = null;
            }
            tongPlaceAttendance.attendanceAccident = null;
            return tongPlaceAttendancesRepository.save(tongPlaceAttendance);
          }),
        );
      }

      // const writePath = Path.join(
      //   __dirname,
      //   './modified-files',
      //   fileItem.split('/')[2],
      // );
      // const csvWriter = createObjectCsvWriter({
      //   path: writePath,
      //   header: Object.keys(changeDayResult[0]).map((key) => ({
      //     id: key,
      //     title: key,
      //   })),
      //   encoding: 'utf8',
      // });

      // await csvWriter.writeRecords(changeDayResult);
    }
  });
});
