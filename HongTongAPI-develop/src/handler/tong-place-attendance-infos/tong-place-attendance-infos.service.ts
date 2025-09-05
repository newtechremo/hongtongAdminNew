import { Inject, Injectable } from '@nestjs/common';
import {
  FindManyOptions,
  FindOneOptions,
  In,
  QueryRunner,
  Repository,
} from 'typeorm';
import {
  JOB_TITLES_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlaceAttendanceInfo } from './entities/tong-place-attendance-info.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { User } from '../users/entities/user.entity';
import { CreateTongPlaceAttendanceInfoDto } from '../attendances/dto/create-attendance-info.dto';
import { Team } from '../teams/entities/team.entity';
import { FindTongPlaceAttendanceInfoDto } from '../attendances/dto/find-attendance-info.dto';
import {
  TongPlaceAttendanceInfoWithTeamAndJobTitleSelect,
  TongPlaceAttendanceInfoWithUserProfileRelationSelect,
} from './constants/tong-place-attendance-info.relation-select';
import { findJobTitle } from '../../utils/findRelations/find-job-title';
import { findTeam } from '../../utils/findRelations/find-team';
import { UpdateTongPlaceAttendanceRoleDto } from '../attendances/dto/update-attendance-role.dto';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { GetAttendanceInfoDefaultQueryDto } from '../attendances/dto/getAttendanceInfoByKeywordQuery.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { GetPageNo } from '../../utils/PageNationUtils';
import { SearchTongPlaceAttendanceInfoByKeywordConditionBuilder } from './utils/searchTongPlaceAttendanceInfoByKeywordConditionBuilder';
import { UpdateTongPlaceAttendanceInfoDto } from '../attendances/dto/update-attendance-info.dto';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { FindTongPlaceAttendanceDto } from '../attendances/dto/find-attendance.dto';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { GetTongPlaceAttendanceCountInRangeWithUserUUIDListResultType } from '../tong-place-attendances/types/aggregate-type';
import { TongPlaceAttendanceInfoWithAttendanceCountType } from './types/aggregate-type';
import { DeepPartial } from 'typeorm/common/DeepPartial';

@Injectable()
export class TongPlaceAttendanceInfosService {
  constructor(
    @Inject(TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY)
    private tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
  ) {}
  create(
    tongPlaceAttendanceInfoEntityLike:
      | DeepPartial<TongPlaceAttendanceInfo>
      | DeepPartial<TongPlaceAttendanceInfo>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(tongPlaceAttendanceInfoEntityLike))
        return queryRunner.manager.create(
          TongPlaceAttendanceInfo,
          tongPlaceAttendanceInfoEntityLike,
        );
      return queryRunner.manager.create(
        TongPlaceAttendanceInfo,
        tongPlaceAttendanceInfoEntityLike,
      );
    }
    if (Array.isArray(tongPlaceAttendanceInfoEntityLike)) {
      return this.tongPlaceAttendanceInfosRepository.create(
        tongPlaceAttendanceInfoEntityLike,
      );
    }
    return this.tongPlaceAttendanceInfosRepository.create(
      tongPlaceAttendanceInfoEntityLike,
    );
  }
  createQueryBuilder(alias?: string, queryRunner?: QueryRunner) {
    if (queryRunner)
      return this.tongPlaceAttendanceInfosRepository.createQueryBuilder(
        alias,
        queryRunner,
      );
    return this.tongPlaceAttendanceInfosRepository.createQueryBuilder(alias);
  }
  async save(
    tongPlaceAttendanceInfo:
      | TongPlaceAttendanceInfo
      | TongPlaceAttendanceInfo[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(tongPlaceAttendanceInfo)) {
        return queryRunner.manager.save(
          TongPlaceAttendanceInfo,
          tongPlaceAttendanceInfo,
        );
      }
      return queryRunner.manager.save(
        TongPlaceAttendanceInfo,
        tongPlaceAttendanceInfo,
      );
    }

    if (Array.isArray(tongPlaceAttendanceInfo)) {
      return this.tongPlaceAttendanceInfosRepository.save(
        tongPlaceAttendanceInfo,
      );
    }
    return this.tongPlaceAttendanceInfosRepository.save(
      tongPlaceAttendanceInfo,
    );
  }
  async find(
    findManyOptions: FindManyOptions<TongPlaceAttendanceInfo>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(TongPlaceAttendanceInfo, findManyOptions);
    return this.tongPlaceAttendanceInfosRepository.find(findManyOptions);
  }
  async findAndCount(
    findManyOptions: FindManyOptions<TongPlaceAttendanceInfo>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        TongPlaceAttendanceInfo,
        findManyOptions,
      );
    return this.tongPlaceAttendanceInfosRepository.findAndCount(
      findManyOptions,
    );
  }
  async findOne(
    findOneOptions: FindOneOptions<TongPlaceAttendanceInfo>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(
        TongPlaceAttendanceInfo,
        findOneOptions,
      );
    return this.tongPlaceAttendanceInfosRepository.findOne(findOneOptions);
  }
  async remove(
    tongPlaceAttendanceInfo: TongPlaceAttendanceInfo,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.remove(
        TongPlaceAttendanceInfo,
        tongPlaceAttendanceInfo,
      );
    return this.tongPlaceAttendanceInfosRepository.remove(
      tongPlaceAttendanceInfo,
    );
  }
  async createTongPlaceAttendanceInfo(
    params: CreateTongPlaceAttendanceInfoDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendanceInfo> {
    const [jobTitle, team] = await Promise.all([
      findJobTitle(params.jobTitleUUID, this.jobTitlesRepository, queryRunner),
      findTeam(params.teamUUID, this.teamsRepository, queryRunner),
    ]);
    const tongPlaceAttendanceInfo = this.create(
      {},
      queryRunner,
    ) as TongPlaceAttendanceInfo;
    Object.entries(params).forEach(([key, value]) => {
      if (key.includes('UUID')) return;
      tongPlaceAttendanceInfo[key] = value;
    });
    if (params.contractorUUID) {
      tongPlaceAttendanceInfo.contractorUUID = params.contractorUUID;
    }
    if (params.partnerCompanyUUID) {
      tongPlaceAttendanceInfo.partnerCompanyUUID = params.partnerCompanyUUID;
    }
    tongPlaceAttendanceInfo.userUUID = params.userUUID;
    tongPlaceAttendanceInfo.tongPlaceUUID = params.tongPlaceUUID;
    tongPlaceAttendanceInfo.jobTitle = jobTitle;
    tongPlaceAttendanceInfo.team = team;
    await this.save(tongPlaceAttendanceInfo, queryRunner);
    return tongPlaceAttendanceInfo;
  }

  async findOneTongPlaceAttendanceInfo(
    params: FindTongPlaceAttendanceInfoDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendanceInfo> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        where[key] = value;
      }
    });
    const findOneOption: FindOneOptions<TongPlaceAttendanceInfo> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: TongPlaceAttendanceInfoWithTeamAndJobTitleSelect,
      where,
      relations: {
        team: true,
        jobTitle: true,
      },
    };

    return await this.findOne(findOneOption, queryRunner);
  }
  async updateTongPlaceAttendanceInfoReject(
    updateTongPlaceAttendanceInfo: TongPlaceAttendanceInfo,
    updateTongPlaceAttendance: TongPlaceAttendance,
    tongPlaceAttendancesService: TongPlaceAttendancesService,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendanceInfo> {
    const findBeforeTongPlaceAttendanceDto = new FindTongPlaceAttendanceDto({
      userUUID: (updateTongPlaceAttendance.user as User).uuid,
      tongPlaceUUID: (updateTongPlaceAttendance.tongPlace as TongPlace).uuid,
      targetDay: updateTongPlaceAttendance.attendanceDateLocal,
    });
    if (updateTongPlaceAttendanceInfo.isFirstAttendance)
      return await this.remove(updateTongPlaceAttendanceInfo, queryRunner);

    const beforeAttendance =
      await tongPlaceAttendancesService.findBeforeTongPlaceAttendanceByTargetDay(
        findBeforeTongPlaceAttendanceDto,
        false,
        queryRunner,
      );
    updateTongPlaceAttendanceInfo.lastAttendanceTime =
      beforeAttendance.attendanceTime;
    updateTongPlaceAttendanceInfo.attendanceApproved =
      beforeAttendance.attendanceApproved;
    updateTongPlaceAttendanceInfo.isFirstAttendance =
      beforeAttendance.isFirstAttendance;
    updateTongPlaceAttendanceInfo.affiliatedCompanyType =
      beforeAttendance.affiliatedCompanyType;
    updateTongPlaceAttendanceInfo.affiliatedCompany =
      beforeAttendance.affiliatedCompany;
    updateTongPlaceAttendanceInfo.role = beforeAttendance.role;
    if (!beforeAttendance.contractorRole)
      updateTongPlaceAttendanceInfo.contractorRole = null;
    if (!beforeAttendance.partnerCompanyRole)
      updateTongPlaceAttendanceInfo.partnerCompanyRole = null;
    if (!beforeAttendance.partnerCompanyUUID)
      updateTongPlaceAttendanceInfo.partnerCompanyUUID = null;
    if (!beforeAttendance.contractorUUID)
      updateTongPlaceAttendanceInfo.contractorUUID = null;
    if (beforeAttendance.contractorRole)
      updateTongPlaceAttendanceInfo.contractorRole =
        beforeAttendance.contractorRole;
    if (beforeAttendance.partnerCompanyRole)
      updateTongPlaceAttendanceInfo.partnerCompanyRole =
        beforeAttendance.partnerCompanyRole;
    if (beforeAttendance.partnerCompanyUUID)
      updateTongPlaceAttendanceInfo.partnerCompanyUUID =
        beforeAttendance.partnerCompanyUUID;
    if (beforeAttendance.contractorUUID)
      updateTongPlaceAttendanceInfo.contractorUUID =
        beforeAttendance.contractorUUID;
    await this.save(updateTongPlaceAttendanceInfo, queryRunner);
    return updateTongPlaceAttendanceInfo;
  }
  async updateTongPlaceAttendanceInfoApprove(
    updateTongPlaceAttendanceInfo: TongPlaceAttendanceInfo,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendanceInfo> {
    updateTongPlaceAttendanceInfo.attendanceApproved = true;
    if (queryRunner) {
      await queryRunner.manager.update(
        TongPlaceAttendanceInfo,
        { uuid: updateTongPlaceAttendanceInfo.uuid },
        { attendanceApproved: true },
      );
    } else {
      await this.tongPlaceAttendanceInfosRepository.update(
        { uuid: updateTongPlaceAttendanceInfo.uuid },
        { attendanceApproved: true },
      );
    }
    return updateTongPlaceAttendanceInfo;
  }

  async updateTongPlaceAttendanceInfoApproveList(
    tongPlaceAttendanceInfoUUIDList: string[],
    queryRunner?: QueryRunner,
  ): Promise<number> {
    if (queryRunner) {
      const updateResult = await queryRunner.manager.update(
        TongPlaceAttendanceInfo,
        { uuid: In(tongPlaceAttendanceInfoUUIDList) },
        { attendanceApproved: true },
      );
      return updateResult.affected;
    } else {
      const updateResult = await this.tongPlaceAttendanceInfosRepository.update(
        { uuid: In(tongPlaceAttendanceInfoUUIDList) },
        { attendanceApproved: true },
      );
      return updateResult.affected;
    }
  }

  async updateTongPlaceAttendanceInfoRole(
    updateTongPlaceAttendanceInfo: TongPlaceAttendanceInfo,
    updateParams: UpdateTongPlaceAttendanceRoleDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendanceInfo> {
    Object.entries(updateParams).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        updateTongPlaceAttendanceInfo[key] = value;
      }
    });
    if (queryRunner) {
      await queryRunner.manager.update(
        TongPlaceAttendanceInfo,
        { uuid: updateTongPlaceAttendanceInfo.uuid },
        updateParams,
      );
    } else {
      await this.tongPlaceAttendanceInfosRepository.update(
        { uuid: updateTongPlaceAttendanceInfo.uuid },
        updateParams,
      );
    }
    return updateTongPlaceAttendanceInfo;
  }

  async updateTongPlaceAttendanceInfo(
    updateTongPlaceAttendanceInfo: TongPlaceAttendanceInfo,
    params: UpdateTongPlaceAttendanceInfoDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendanceInfo> {
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'deletedAt') return;
      if (value !== undefined) {
        if (key.includes('UUID') || key === 'deletedAt') return;
        updateTongPlaceAttendanceInfo[key] = value;
      }
    });
    if (params.teamUUID) {
      const team = await findTeam(
        params.teamUUID,
        this.teamsRepository,
        queryRunner,
      );
      updateTongPlaceAttendanceInfo.team = team;
    }
    if (params.jobTitleUUID) {
      const jobTitle = await findJobTitle(
        params.jobTitleUUID,
        this.jobTitlesRepository,
        queryRunner,
      );
      updateTongPlaceAttendanceInfo.jobTitle = jobTitle;
    }
    if (params.contractorUUID) {
      updateTongPlaceAttendanceInfo.contractorUUID = params.contractorUUID;
    }
    if (params.partnerCompanyUUID) {
      updateTongPlaceAttendanceInfo.partnerCompanyUUID =
        params.partnerCompanyUUID;
    }
    if (params.contractorRole) {
      updateTongPlaceAttendanceInfo.contractorRole = params.contractorRole;
    }
    if (params.partnerCompanyRole) {
      updateTongPlaceAttendanceInfo.partnerCompanyRole =
        params.partnerCompanyRole;
    }

    if (queryRunner) {
      await queryRunner.manager.update(
        TongPlaceAttendanceInfo,
        { uuid: updateTongPlaceAttendanceInfo.uuid },
        updateTongPlaceAttendanceInfo,
      );
    } else {
      await this.tongPlaceAttendanceInfosRepository.update(
        { uuid: updateTongPlaceAttendanceInfo.uuid },
        updateTongPlaceAttendanceInfo,
      );
    }
    return updateTongPlaceAttendanceInfo;
  }

  async recoverTongPlaceAttendanceInfo(
    tongPlaceAttendanceInfo: TongPlaceAttendanceInfo,
    queryRunner?: QueryRunner,
  ) {
    let recoverTongPlaceAttendanceInfo: TongPlaceAttendanceInfo;
    if (queryRunner) {
      recoverTongPlaceAttendanceInfo = await queryRunner.manager.recover(
        TongPlaceAttendanceInfo,
        tongPlaceAttendanceInfo,
      );
    } else {
      recoverTongPlaceAttendanceInfo =
        await this.tongPlaceAttendanceInfosRepository.recover(
          tongPlaceAttendanceInfo,
        );
    }
    return recoverTongPlaceAttendanceInfo;
  }

  async getTongPlaceAttendanceInfos(
    params: FindTongPlaceDto,
    query: GetAttendanceInfoDefaultQueryDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<{
    tongPlaceAttendanceInfo: TongPlaceAttendanceInfo[];
    count: number;
  }> {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder =
      new SearchTongPlaceAttendanceInfoByKeywordConditionBuilder();
    whereBuilder.setTongPlaceCondition(params.tongPlaceUUID);
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    if (query.contractorUUID) {
      whereBuilder.setContractorCondition(query.contractorUUID);
    }
    if (query.partnerCompanyUUID) {
      whereBuilder.setPartnerCompanyCondition(query.partnerCompanyUUID);
    }
    if (query.startDate && query.endDate) {
      whereBuilder.setLastAttendanceCondition(query.startDate, query.endDate);
    }
    if (query.firstAttendanceStartDate && query.firstAttendanceEndDate) {
      whereBuilder.setFirstAttendanceCondition(
        query.firstAttendanceStartDate,
        query.firstAttendanceEndDate,
      );
    }
    const where = whereBuilder.build();
    const findManyOption: FindManyOptions<TongPlaceAttendanceInfo> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: TongPlaceAttendanceInfoWithUserProfileRelationSelect,
      where,
      skip: GetPageNo(query.page) * pageItemCount,
      take: pageItemCount,
      order: { lastAttendanceTime: 'DESC', user: { profile: { name: 'ASC' } } },
      relations: {
        user: {
          profile: true,
        },
        team: true,
        jobTitle: true,
      },
    };
    const [tongPlaceAttendanceInfo, count] = await this.findAndCount(
      findManyOption,
      queryRunner,
    );
    return { tongPlaceAttendanceInfo, count };
  }

  async removeTongPlaceAttendanceInfo(
    removeTongPlaceAttendanceInfo: TongPlaceAttendanceInfo,
    queryRunner?: QueryRunner,
  ) {
    const removedTongPlaceAttendanceInfo = await this.remove(
      removeTongPlaceAttendanceInfo,
      queryRunner,
    );
    return removedTongPlaceAttendanceInfo;
  }

  async findTongPlaceAttendanceInfoListWithTongPlaceUUID(
    params: {
      tongPlaceUUID: string;
      attendanceApproved: boolean;
    },
    userUUIDList: string[],
    queryRunner?: QueryRunner,
  ) {
    const findManyOption: FindManyOptions<TongPlaceAttendanceInfo> = {
      withDeleted: false,
      select: TongPlaceAttendanceInfoWithTeamAndJobTitleSelect,
      where: {
        ...params,
        userUUID: In(userUUIDList),
      },
      relations: {
        team: true,
        jobTitle: true,
      },
    };
    return await this.find(findManyOption, queryRunner);
  }

  mergeUserAttendanceCountToTongPlaceAttendanceInfo(
    tongPlaceAttendanceInfoList: TongPlaceAttendanceInfo[],
    userAttendanceCount: GetTongPlaceAttendanceCountInRangeWithUserUUIDListResultType[],
  ) {
    return tongPlaceAttendanceInfoList.map(
      (
        item: TongPlaceAttendanceInfo,
      ): TongPlaceAttendanceInfoWithAttendanceCountType => {
        const attendanceCount = userAttendanceCount.filter(
          (countItem) => countItem.userUUID === item.userUUID,
        )[0];
        return Object.assign(item, {
          attendanceCount: attendanceCount ? Number(attendanceCount.total) : 0,
        });
      },
    );
  }
}
