import { Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { join } from 'path';
import { DataSource, Equal, Repository } from 'typeorm';
import {
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  DATA_SOURCE,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { DatabaseModule } from '../../database/database.module';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { ContractorAttendanceInfo } from '../../handler/contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendance } from '../../handler/contractor-attendances/entities/contractor-attendance.entity';
import { ContractorPermissionProfile } from '../../handler/contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../../handler/contractor-permissions/entities/contractor-permission.entity';
import { ContractorTeam } from '../../handler/contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyAttendanceInfo } from '../../handler/partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendance } from '../../handler/partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyPermissionProfile } from '../../handler/partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../../handler/partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyTeam } from '../../handler/partner-company-teams/entities/partner-company-team.entity';
import { Team } from '../../handler/teams/entities/team.entity';
import { TongPlaceAttendanceInfo } from '../../handler/tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceAttendance } from '../../handler/tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlacePermissionProfile } from '../../handler/tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../../handler/tong-place-permissions/entities/tong-place-permission.entity';
import { RemoLogger } from '../../logger/RemoLogger';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { executeQueryWithTransaction } from '../executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../getSerializedErrorHandler';
import {
  CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
  CONTRACTOR_ATTENDANCES_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCES_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY,
  TONG_PLACE_ATTENDANCES_REPOSITORY,
} from './../../constants/ProvideConstants';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';

/**
 * 프로덕션에서 시공사 팀은 근로자, 안전팀 제외하고 삭제.
 * (현재 사용하고 있는 시공사 하나의 팀만 남기려 했으나 다른 시공사 출근 데이터 때문에 다른 시공사들도 근로자랑 안전팀은 놔둬야 할 것 같음)
 * 현장, 시공사 출근 및 권한에서 근로자나 안전팀이 아닌 출근은 근로자 팀으로 변경
 */
describe.skip(`team modify`, () => {
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let teamsRepository: Repository<Team>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;

  // attrendance
  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>;
  let partnerCompanyAttendancesRepository: Repository<PartnerCompanyAttendance>;
  let partnerCompanyAttendanceInfosRepository: Repository<PartnerCompanyAttendanceInfo>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;

  // permission
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [],
      providers: [
        ...attendancesProviders,
        ...teamsProviders,
        ...permissionsProviders,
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
        RemoLoggerModule.register(new Logger('team modify')),
      ],
    }).compile();
    await module.init();

    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    contractorTeamsRepository = module.get<Repository<ContractorTeam>>(
      CONTRACTOR_TEAMS_REPOSITORY,
    );
    partnerCompanyTeamsRepository = module.get<Repository<PartnerCompanyTeam>>(
      PARTNER_COMPANY_TEAMS_REPOSITORY,
    );
    contractorAttendancesRepository = module.get<
      Repository<ContractorAttendance>
    >(CONTRACTOR_ATTENDANCES_REPOSITORY);
    contractorAttendanceInfosRepository = module.get<
      Repository<ContractorAttendanceInfo>
    >(CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY);
    partnerCompanyAttendancesRepository = module.get<
      Repository<PartnerCompanyAttendance>
    >(PARTNER_COMPANY_ATTENDANCES_REPOSITORY);
    partnerCompanyAttendanceInfosRepository = module.get<
      Repository<PartnerCompanyAttendanceInfo>
    >(PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY);
    tongPlaceAttendancesRepository = module.get<
      Repository<TongPlaceAttendance>
    >(TONG_PLACE_ATTENDANCES_REPOSITORY);
    tongPlaceAttendanceInfosRepository = module.get<
      Repository<TongPlaceAttendanceInfo>
    >(TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY);

    contractorPermissionsRepository = module.get<
      Repository<ContractorPermission>
    >(CONTRACTOR_PERMISSIONS_REPOSITORY);
    contractorPermissionProfilesRepository = module.get<
      Repository<ContractorPermissionProfile>
    >(CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);
    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await dataSource.destroy();
    await module.close();
  });

  /**
   * 프로덕션에서 시공사 팀은 근로자, 안전팀 제외하고 삭제.
   * (현재 사용하고 있는 시공사 하나의 팀만 남기려 했으나 다른 시공사 출근 데이터 때문에 다른 시공사들도 근로자랑 안전팀은 놔둬야 할 것 같음)
   * 현장, 시공사 출근 및 권한에서 근로자나 안전팀이 아닌 출근은 근로자 팀으로 변경
   */
  it(`contractor team delete (근로자, 안전팀 제외)`, async () => {
    // 시공사 팀
    const contractorTeam = await contractorTeamsRepository.find({
      relations: { team: true },
    });
    // 현장 출근
    const tongPlaceAttendance = await tongPlaceAttendancesRepository.find({
      relations: { team: true },
    });
    const tongPlaceAttendanceContractorFilter = tongPlaceAttendance.filter(
      (item) =>
        item.team.name !== '안전팀' &&
        item.team.name !== '근로자' &&
        item.contractorUUID !== null,
    );
    // 현장 출근 info
    const tongPlaceAttendanceInfo =
      await tongPlaceAttendanceInfosRepository.find({
        relations: { team: true },
      });
    const tongPlaceAttendanceInfoContractorFilter =
      tongPlaceAttendanceInfo.filter(
        (item) =>
          item.team.name !== '안전팀' &&
          item.team.name !== '근로자' &&
          item.contractorUUID !== null,
      );

    // 시공사 출근
    const contractorAttendance = await contractorAttendancesRepository.find({
      relations: { team: true },
    });
    const contractorAttendanceFilter = contractorAttendance.filter(
      (item) => item.team.name !== '안전팀' && item.team.name !== '근로자',
    );
    // 시공사 출근 info
    const contractorAttendanceInfo =
      await contractorAttendanceInfosRepository.find({
        relations: { team: true },
      });
    const contractorAttendanceInfoFilter = contractorAttendanceInfo.filter(
      (item) => item.team.name !== '안전팀' && item.team.name !== '근로자',
    );

    // 업데이트
    const result = await executeQueryWithTransaction(
      dataSource,
      async (queryRunner) => {
        // 시공사 팀 제거 (근로자, 안전팀 제외)
        const removedContractorTeam = await Promise.all(
          Array.from({ length: contractorTeam.length }, (k, v) => {
            if (
              contractorTeam[v].team.name === '근로자' ||
              contractorTeam[v].team.name === '안전팀'
            ) {
              return;
            } else {
              return queryRunner.manager.remove<ContractorTeam>(
                ContractorTeam,
                contractorTeam[v],
              );
            }
          }),
        );

        // 현장출근 업데이트용 시공사 팀 리스트
        const tongPlaceAttendanceContractorTeamList = await Promise.all(
          Array.from(
            { length: tongPlaceAttendanceContractorFilter.length },
            (k, v) => {
              const contractorTeam = contractorTeamsRepository.findOne({
                where: {
                  contractorUUID:
                    tongPlaceAttendanceContractorFilter[v].contractorUUID,
                  team: { name: '근로자' },
                },
                relations: {
                  team: true,
                },
              });
              return contractorTeam;
            },
          ),
        );
        // 현장출근(시공사) 팀 업데이트
        await Promise.all(
          Array.from(
            { length: tongPlaceAttendanceContractorFilter.length },
            (k, v) => {
              return queryRunner.manager.update<TongPlaceAttendance>(
                TongPlaceAttendance,
                { uuid: tongPlaceAttendanceContractorFilter[v].uuid },
                { team: tongPlaceAttendanceContractorTeamList[v].team },
              );
            },
          ),
        );

        // 현장출근 info 업데이트용 시공사 팀 리스트
        const tongPlaceAttendanceContractorTeamListForInfo = await Promise.all(
          Array.from(
            { length: tongPlaceAttendanceInfoContractorFilter.length },
            (k, v) => {
              const contractorTeam = contractorTeamsRepository.findOne({
                where: {
                  contractorUUID:
                    tongPlaceAttendanceInfoContractorFilter[v].contractorUUID,
                  team: { name: '근로자' },
                },
                relations: {
                  team: true,
                },
              });
              return contractorTeam;
            },
          ),
        );
        // 현장출근(시공사) info 팀 업데이트
        await Promise.all(
          Array.from(
            { length: tongPlaceAttendanceInfoContractorFilter.length },
            (k, v) => {
              return queryRunner.manager.update<TongPlaceAttendanceInfo>(
                TongPlaceAttendanceInfo,
                { uuid: tongPlaceAttendanceInfoContractorFilter[v].uuid },
                { team: tongPlaceAttendanceContractorTeamListForInfo[v].team },
              );
            },
          ),
        );

        //시공사 출근 업데이트용 시공사 팀 리스트
        const contractorAttendanceContractorTeamList = await Promise.all(
          Array.from({ length: contractorAttendanceFilter.length }, (k, v) => {
            const contractorTeam = contractorTeamsRepository.findOne({
              where: {
                contractorUUID:
                  contractorAttendanceFilter[v].contractor.toString(),
                team: { name: '근로자' },
              },
              relations: {
                team: true,
              },
            });
            return contractorTeam;
          }),
        );
        // 시공사 출근 팀 업데이트
        await Promise.all(
          Array.from({ length: contractorAttendanceFilter.length }, (k, v) => {
            return queryRunner.manager.update<ContractorAttendance>(
              ContractorAttendance,
              { uuid: contractorAttendanceFilter[v].uuid },
              { team: contractorAttendanceContractorTeamList[v].team },
            );
          }),
        );

        // 시공사 출근 info 업데이트용 시공사 팀 리스트
        const contractorAttendanceContractorTeamListForInfo = await Promise.all(
          Array.from(
            { length: contractorAttendanceInfoFilter.length },
            (k, v) => {
              const contractorTeam = contractorTeamsRepository.findOne({
                where: {
                  contractorUUID:
                    contractorAttendanceInfoFilter[v].contractorUUID,
                  team: { name: '근로자' },
                },
                relations: {
                  team: true,
                },
              });
              return contractorTeam;
            },
          ),
        );
        // 시공사 출근 info 팀 업데이트
        await Promise.all(
          Array.from(
            { length: contractorAttendanceInfoFilter.length },
            (k, v) => {
              return queryRunner.manager.update<ContractorAttendanceInfo>(
                ContractorAttendanceInfo,
                { uuid: contractorAttendanceInfoFilter[v].uuid },
                { team: contractorAttendanceContractorTeamListForInfo[v].team },
              );
            },
          ),
        );

        // 현장 permission
        const tongPlacePermission = await Promise.all(
          Array.from(
            { length: tongPlaceAttendanceInfoContractorFilter.length },
            (k, v) => {
              return queryRunner.manager.findOne<TongPlacePermission>(
                TongPlacePermission,
                {
                  where: {
                    user: Equal(
                      tongPlaceAttendanceInfoContractorFilter[v].userUUID,
                    ),
                    tongPlace: Equal(
                      tongPlaceAttendanceInfoContractorFilter[v].tongPlaceUUID,
                    ),
                  },
                },
              );
            },
          ),
        );
        const tongPlacePermissionProfile = await Promise.all(
          Array.from(
            { length: tongPlaceAttendanceInfoContractorFilter.length },
            (k, v) => {
              return queryRunner.manager.findOne<TongPlacePermissionProfile>(
                TongPlacePermissionProfile,
                {
                  where: {
                    userUUID: Equal(
                      tongPlaceAttendanceInfoContractorFilter[v].userUUID,
                    ),
                    tongPlaceUUID: Equal(
                      tongPlaceAttendanceInfoContractorFilter[v].tongPlaceUUID,
                    ),
                  },
                },
              );
            },
          ),
        );

        // 시공사 permission
        const contractorPermission = await Promise.all(
          Array.from(
            { length: contractorAttendanceInfoFilter.length },
            (k, v) => {
              return queryRunner.manager.findOne<ContractorPermission>(
                ContractorPermission,
                {
                  where: {
                    user: Equal(contractorAttendanceInfoFilter[v].userUUID),
                    contractor: Equal(
                      contractorAttendanceInfoFilter[v].contractorUUID,
                    ),
                  },
                },
              );
            },
          ),
        );
        const contractorPermissionProfile = await Promise.all(
          Array.from(
            { length: contractorAttendanceInfoFilter.length },
            (k, v) => {
              return queryRunner.manager.findOne<ContractorPermissionProfile>(
                ContractorPermissionProfile,
                {
                  where: {
                    userUUID: Equal(contractorAttendanceInfoFilter[v].userUUID),
                    contractorUUID: Equal(
                      contractorAttendanceInfoFilter[v].contractorUUID,
                    ),
                  },
                },
              );
            },
          ),
        );

        // permission, permission profile 팀 변경
        await Promise.all([
          ...Array.from({ length: tongPlacePermission.length }, (k, v) => {
            return queryRunner.manager.update<TongPlacePermission>(
              TongPlacePermission,
              { uuid: tongPlacePermission[v].uuid },
              { team: tongPlaceAttendanceContractorTeamListForInfo[v].team },
            );
          }),
          ...Array.from(
            { length: tongPlacePermissionProfile.length },
            (k, v) => {
              return queryRunner.manager.update<TongPlacePermissionProfile>(
                TongPlacePermissionProfile,
                { uuid: tongPlacePermissionProfile[v].uuid },
                { team: tongPlaceAttendanceContractorTeamListForInfo[v].team },
              );
            },
          ),
          ...Array.from({ length: contractorPermission.length }, (k, v) => {
            return queryRunner.manager.update<ContractorPermission>(
              ContractorPermission,
              { uuid: contractorPermission[v].uuid },
              { team: contractorAttendanceContractorTeamListForInfo[v].team },
            );
          }),
          ...Array.from(
            { length: contractorPermissionProfile.length },
            (k, v) => {
              return queryRunner.manager.update<ContractorPermissionProfile>(
                ContractorPermissionProfile,
                { uuid: contractorPermissionProfile[v].uuid },
                { team: contractorAttendanceContractorTeamListForInfo[v].team },
              );
            },
          ),
        ]);
      },
      getSerializedErrorHandler(logger),
    );
  });
});
