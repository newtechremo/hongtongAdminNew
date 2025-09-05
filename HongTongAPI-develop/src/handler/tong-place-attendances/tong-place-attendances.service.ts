import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import * as moment from 'moment-timezone';
import {
  And,
  Equal,
  FindManyOptions,
  FindOneOptions,
  In,
  LessThan,
  LessThanOrEqual,
  MoreThanOrEqual,
  Not,
  QueryRunner,
  Repository,
} from 'typeorm';
import { DeepPartial } from 'typeorm/common/DeepPartial';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import {
  JOB_TITLES_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_ATTENDANCES_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { findJobTitle } from '../../utils/findRelations/find-job-title';
import { findTeam } from '../../utils/findRelations/find-team';
import { findTongPlace } from '../../utils/findRelations/find-tong-place';
import { findUser } from '../../utils/findRelations/find-user';
import { GetPageNo } from '../../utils/PageNationUtils';
import { CreateTongPlaceAttendanceDto } from '../attendances/dto/create-attendance.dto';
import { FindAttendanceForAddTongPlaceAnnouncementDto } from '../attendances/dto/find-attendance-for-add-announcement.dto';
import {
  FindTongPlaceAttendanceDto,
  FindTongPlaceAttendanceWithPageNation,
} from '../attendances/dto/find-attendance.dto';
import { GetAttendanceDefaultQueryDto } from '../attendances/dto/getAttendanceByKeywordQuery.dto';
import { GetAttendanceInfoDefaultQueryDto } from '../attendances/dto/getAttendanceInfoByKeywordQuery.dto';
import { UpdateTongPlaceAttendanceRoleDto } from '../attendances/dto/update-attendance-role.dto';
import { UpdateTongPlaceLeaveWorkTimeDto } from '../attendances/dto/update-leave-work-time.dto';
import { ATTENDANCE_NOTE } from '../attendances/enum/attendance-note.enum';
import { JobTitle } from '../job-titles/entities/job-title.entity';

import { FindPartnerCompanyJoinToTongPlaceDto } from '../partner-company-join-to-tong-place/dto/find-partner-company-join-to-tong-place.dto';
import { Team } from '../teams/entities/team.entity';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import {
  FindTongPlaceDto,
  getSumofTongPlaceAttendanceDto,
} from '../tong-places/dto/find-tong-place.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { User } from '../users/entities/user.entity';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from './../../constants/ErrorDescriptionConstants';
import {
  TongPlaceAttendanceDefaultSelect,
  TongPlaceAttendanceWithPKSelect,
} from './constants/tong-place-attendance.default-select';
import {
  TongPlaceAttendanceWithRelationSelect,
  TongPlaceAttendanceWithUserTeamJobTitleSelect,
} from './constants/tong-place-attendance.relation-select';
import { GetIsTodayAttendanceDto } from './dto/get-is-today-attendance.dto';
import { TongPlaceAttendance } from './entities/tong-place-attendance.entity';
import { GetTongPlaceAttendanceCountInRangeWithUserUUIDListResultType } from './types/aggregate-type';
import {
  SearchTongPlaceAttendanceByKeywordCondition,
  SearchTongPlaceAttendanceOrderBuilder,
} from './utils/getTongPlaceAttendanceByKeywordCondition';

@Injectable()
export class TongPlaceAttendancesService {
  constructor(
    @Inject(TONG_PLACE_ATTENDANCES_REPOSITORY)
    private tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>,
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
    tongPlaceAttendanceEntityLike:
      | DeepPartial<TongPlaceAttendance>
      | DeepPartial<TongPlaceAttendance>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(tongPlaceAttendanceEntityLike))
        return queryRunner.manager.create(
          TongPlaceAttendance,
          tongPlaceAttendanceEntityLike,
        );
      return queryRunner.manager.create(
        TongPlaceAttendance,
        tongPlaceAttendanceEntityLike,
      );
    }
    if (Array.isArray(tongPlaceAttendanceEntityLike)) {
      return this.tongPlaceAttendancesRepository.create(
        tongPlaceAttendanceEntityLike,
      );
    }
    return this.tongPlaceAttendancesRepository.create(
      tongPlaceAttendanceEntityLike,
    );
  }
  createQueryBuilder(alias?: string, queryRunner?: QueryRunner) {
    if (queryRunner)
      return this.tongPlaceAttendancesRepository.createQueryBuilder(
        alias,
        queryRunner,
      );
    return this.tongPlaceAttendancesRepository.createQueryBuilder(alias);
  }
  async save(
    tongPlaceAttendance: TongPlaceAttendance | TongPlaceAttendance[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(tongPlaceAttendance)) {
        return queryRunner.manager.save(
          TongPlaceAttendance,
          tongPlaceAttendance,
        );
      }
      return queryRunner.manager.save(TongPlaceAttendance, tongPlaceAttendance);
    }

    if (Array.isArray(tongPlaceAttendance)) {
      return this.tongPlaceAttendancesRepository.save(tongPlaceAttendance);
    }
    return this.tongPlaceAttendancesRepository.save(tongPlaceAttendance);
  }
  async find(
    findManyOptions: FindManyOptions<TongPlaceAttendance>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.find(TongPlaceAttendance, findManyOptions);
    return this.tongPlaceAttendancesRepository.find(findManyOptions);
  }
  async findAndCount(
    findManyOptions: FindManyOptions<TongPlaceAttendance>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(
        TongPlaceAttendance,
        findManyOptions,
      );
    return this.tongPlaceAttendancesRepository.findAndCount(findManyOptions);
  }
  async findOne(
    findOneOptions: FindOneOptions<TongPlaceAttendance>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(TongPlaceAttendance, findOneOptions);
    return this.tongPlaceAttendancesRepository.findOne(findOneOptions);
  }
  async createTongPlaceAttendance(
    params: CreateTongPlaceAttendanceDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance> {
    const [user, tongPlace, jobTitle, team] = await Promise.all([
      findUser(params.userUUID, this.usersRepository, queryRunner),
      findTongPlace(
        params.body.tongPlaceUUID,
        this.tongPlacesRepository,
        queryRunner,
      ),
      findJobTitle(
        params.body.jobTitleUUID,
        this.jobTitlesRepository,
        queryRunner,
      ),
      findTeam(params.body.teamUUID, this.teamsRepository, queryRunner),
    ]);
    const targetDay = moment
      .tz(params.body.attendanceTime, tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const targetDayUTC = moment(params.body.attendanceTime)
      .startOf('day')
      .toDate();

    const tongPlaceAttendance = this.create(
      {},
      queryRunner,
    ) as TongPlaceAttendance;
    Object.entries(params.body).forEach(([key, value]) => {
      if (
        key.includes('UUID') ||
        key === 'isAttendanceApprovedForceTrue' ||
        key === 'deletedAt'
      )
        return;
      tongPlaceAttendance[key] = value;
    });
    if (params.body.contractorUUID) {
      tongPlaceAttendance.contractorUUID = params.body.contractorUUID;
    }
    if (params.body.partnerCompanyUUID) {
      tongPlaceAttendance.partnerCompanyUUID = params.body.partnerCompanyUUID;
    }
    tongPlaceAttendance.attendanceDateLocal = targetDay;
    tongPlaceAttendance.attendanceDateUTC = targetDayUTC;
    tongPlaceAttendance.user = user;
    tongPlaceAttendance.tongPlace = tongPlace;
    tongPlaceAttendance.jobTitle = jobTitle;
    tongPlaceAttendance.team = team;
    tongPlaceAttendance.timeZone = tongPlace.timeZoneLocale;
    await this.save(tongPlaceAttendance, queryRunner);
    delete tongPlaceAttendance.jobTitle;
    delete tongPlaceAttendance.team;
    return tongPlaceAttendance;
  }

  async findTongPlaceAttendance(
    params: FindTongPlaceAttendanceDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance[]> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = value;
        } else if (key === 'tongPlaceUUID') {
          where['tongPlace'] = value;
        } else if (key === 'targetDay') {
          where['attendanceDateLocal'] = params.targetDay;
        } else if (key === 'targetDayUTC') {
          where['attendanceDateUTC'] = params.targetDayUTC;
        } else {
          where[key] = value;
        }
      }
    });
    const findOption: FindManyOptions<TongPlaceAttendance> = {
      select: TongPlaceAttendanceWithRelationSelect,
      where,
      relations: {
        team: true,
        jobTitle: true,
        user: {
          profile: true,
        },
        tongPlace: true,
      },
    };
    return await this.find(findOption, queryRunner);
  }

  async findOneTongPlaceAttendance(
    params: FindTongPlaceAttendanceDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = value;
        } else if (key === 'tongPlaceUUID') {
          where['tongPlace'] = value;
        } else if (key === 'targetDay') {
          where['attendanceDateLocal'] = params.targetDay;
        } else if (key === 'targetDayUTC') {
          where['attendanceDateUTC'] = params.targetDayUTC;
        } else {
          where[key] = value;
        }
      }
    });
    const findOneOption: FindOneOptions<TongPlaceAttendance> = {
      select: TongPlaceAttendanceWithRelationSelect,
      where,
    };

    return await this.findOne(findOneOption, queryRunner);
  }
  async findOneTongPlaceAttendanceWithDeleted(
    params: FindTongPlaceAttendanceDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance> {
    if (!params.userUUID || !params.tongPlaceUUID || !params.targetDay)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid params in findOneTongPlaceAttendanceWithDeleted`,
      });
    const findOneOption: FindOneOptions<TongPlaceAttendance> = {
      select: TongPlaceAttendanceWithRelationSelect,
      where: {
        user: Equal(params.userUUID),
        tongPlace: Equal(params.tongPlaceUUID),
        attendanceDateLocal: Equal(params.targetDay),
      },
      withDeleted: true,
    };

    return await this.findOne(findOneOption, queryRunner);
  }
  async findOneTongPlaceAttendanceForConfirmDocument(
    params: FindTongPlaceAttendanceDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = value;
        } else if (key === 'tongPlaceUUID') {
          where['tongPlace'] = value;
        } else if (key === 'targetDay') {
          where['attendanceDateLocal'] = params.targetDay;
        } else if (key === 'targetDayUTC') {
          where['attendanceDateUTC'] = params.targetDayUTC;
        } else {
          where[key] = value;
        }
      }
    });
    const findOneOption: FindOneOptions<TongPlaceAttendance> = {
      select: TongPlaceAttendanceWithRelationSelect,
      where,
      relations: {
        user: {
          profile: true,
        },
      },
    };

    return await this.findOne(findOneOption, queryRunner);
  }
  async findOneTargetDayAttendanceAtAnotherTongPlace(
    params: { userUUID: string; tongPlaceUUID: string; date: Date },
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance> {
    const { date, userUUID, tongPlaceUUID } = params;
    // const attendanceDateUTCStart = moment(targetDay).startOf('day').toDate();
    // const attendanceDateUTCEnd = moment(targetDayUTC).endOf('day').toDate();
    // const findOneOption: FindOneOptions<TongPlaceAttendance> = {
    //   select: TongPlaceAttendanceWithRelationSelect,
    //   where: {
    //     attendanceDateUTC: Between(
    //       attendanceDateUTCStart,
    //       attendanceDateUTCEnd,
    //     ),
    //     attendanceDateLocal: Not(Equal(targetDay)),
    //     user: Equal(userUUID),
    //   },
    // };
    const findOneOption: FindOneOptions<TongPlaceAttendance> = {
      select: TongPlaceAttendanceWithRelationSelect,
      where: {
        tongPlace: Not(Equal(tongPlaceUUID)),
        user: Equal(userUUID),
      },
      order: {
        attendanceTime: 'desc',
      },
    };
    return await this.findOne(findOneOption, queryRunner);
    // if (queryRunner) {
    // const tongPlaceAttendance = await this.tongPlaceAttendancesRepository
    //   .createQueryBuilder(TongPlaceAttendance.name, queryRunner)
    //   .select('*')
    //   .where(
    //     "DATE(CONVERT_TZ(attendanceTime, 'UTC', timeZone)) = DATE(:date)",
    //     { date },
    //   )
    //   .andWhere('userUUID = :userUUID', { userUUID })
    //   .orderBy('attendanceTime', 'DESC')
    //   .getRawOne<TongPlaceAttendance>();
    // const tongPlaceAttendance =
    //   await queryRunner.manager.findOne<TongPlaceAttendance>(
    //     TongPlaceAttendance,
    //     findOneOption,
    //   );
    // return tongPlaceAttendance;
    // }
  }
  async findOneTongPlaceAttendancesByMultipleFindTongPlaceAttendanceDto(
    params: FindTongPlaceAttendanceDto[],
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance[]> {
    const whereConditions = params.map((param) => {
      const where = {};
      Object.entries(param).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key === 'userUUID') {
            where['user'] = value;
          } else if (key === 'tongPlaceUUID') {
            where['tongPlace'] = value;
          } else if (key === 'targetDay') {
            where['attendanceDateLocal'] = param.targetDay;
          } else if (key === 'targetDayUTC') {
            where['attendanceDateUTC'] = param.targetDayUTC;
          } else {
            where[key] = value;
          }
        }
      });
      return where;
    });
    const findManyOption: FindManyOptions<TongPlaceAttendance> = {
      select: TongPlaceAttendanceWithRelationSelect,
      where: whereConditions,
    };
    return await this.find(findManyOption, queryRunner);
  }

  async findTongPlaceAttendanceWithPageNation(
    query: FindTongPlaceAttendanceWithPageNation,
    queryRunner?: QueryRunner,
  ): Promise<{
    tongPlaceAttendance: TongPlaceAttendance[];
    count: number;
  }> {
    const where = {};
    Object.entries(query).forEach(([key, value]) => {
      if (key === 'userUUID') {
        where['user'] = value;
      } else if (key === 'tongPlaceUUID') {
        where['tongPlace'] = value;
      } else if (key === 'targetDay') {
        where['attendanceDateLocal'] = query.targetDay;
      } else if (key === 'targetDayUTC') {
        where['attendanceDateUTC'] = query.targetDayUTC;
      } else if (key === 'page' || key === 'count') {
        return;
      } else {
        where[key] = value;
      }
    });
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const findOption: FindManyOptions<TongPlaceAttendance> = {
      select: TongPlaceAttendanceDefaultSelect,
      where,
      skip: GetPageNo(query.page) * pageItemCount,
      take: pageItemCount,
      order: { attendanceTime: 'DESC' },
    };
    const [tongPlaceAttendance, count] = await this.findAndCount(
      findOption,
      queryRunner,
    );
    return { tongPlaceAttendance, count };
  }

  async findLatestTongPlaceAttendance(
    params: FindTongPlaceAttendanceDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance> {
    const findOneOption: FindOneOptions<TongPlaceAttendance> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: TongPlaceAttendanceWithRelationSelect,
      where: {
        user: Equal(params.userUUID),
        tongPlace: Equal(params.tongPlaceUUID),
      },
      order: {
        attendanceTime: 'DESC',
      },
      relations: {
        team: true,
        jobTitle: true,
        user: {
          profile: true,
        },
        tongPlace: true,
      },
    };
    if (
      params.attendanceApproved !== null &&
      params.attendanceApproved !== undefined
    ) {
      Object.assign(findOneOption.where, {
        attendanceApproved: Equal(params.attendanceApproved),
      });
    }

    const latestTongPlaceAttendance = await this.findOne(
      findOneOption,
      queryRunner,
    );
    return latestTongPlaceAttendance;
  }

  async findLatestTongPlaceAttendanceNotTargetDay(
    params: FindTongPlaceAttendanceDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance> {
    if (!params.targetDay && !params.targetDayUTC) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} findLatestTongPlaceAttendanceNotTargetDay need targetDay params.`,
      });
    }
    const where = {
      user: Equal(params.userUUID),
      tongPlace: Equal(params.tongPlaceUUID),
    };
    if (params.targetDay) {
      Object.assign(where, { attendanceDateLocal: Not(params.targetDay) });
    }
    if (params.targetDayUTC) {
      Object.assign(where, { attendanceDateUTC: Not(params.targetDayUTC) });
    }
    const findOneOption: FindOneOptions<TongPlaceAttendance> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: TongPlaceAttendanceWithRelationSelect,
      where,
      order: {
        attendanceTime: 'DESC',
      },
      relations: {
        team: true,
        jobTitle: true,
        user: {
          profile: true,
        },
        tongPlace: true,
      },
    };
    const latestTongPlaceAttendance = await this.findOne(
      findOneOption,
      queryRunner,
    );
    return latestTongPlaceAttendance;
  }
  async findBeforeTongPlaceAttendanceByTargetDay(
    params: FindTongPlaceAttendanceDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance> {
    if (!params.targetDay) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} findBeforeTongPlaceAttendanceByTargetDay need targetDay params.`,
      });
    }

    const findOneOption: FindOneOptions<TongPlaceAttendance> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: TongPlaceAttendanceWithPKSelect,
      where: {
        user: Equal(params.userUUID),
        tongPlace: Equal(params.tongPlaceUUID),
        attendanceDateLocal: LessThan(params.targetDay),
        attendanceApproved: true,
      },
      order: {
        attendanceTime: 'DESC',
      },
    };
    if (params.partnerCompanyUUID)
      findOneOption.where['partnerCompanyUUID'] = params.partnerCompanyUUID;

    const latestTongPlaceAttendance = await this.findOne(
      findOneOption,
      queryRunner,
    );
    return latestTongPlaceAttendance;
  }
  async findFirstTongPlaceAttendance(
    params: FindTongPlaceAttendanceDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance> {
    const findOneOption: FindOneOptions<TongPlaceAttendance> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: TongPlaceAttendanceWithRelationSelect,
      where: {
        user: Equal(params.userUUID),
        tongPlace: Equal(params.tongPlaceUUID),
      },
      order: {
        attendanceTime: 'ASC',
      },
      relations: {
        team: true,
        jobTitle: true,
        user: {
          profile: true,
        },
        tongPlace: true,
      },
    };

    const firstTongPlaceAttendance = await this.findOne(
      findOneOption,
      queryRunner,
    );
    return firstTongPlaceAttendance;
  }
  async rejectTongPlaceAttendanceApprove(
    updateTongPlaceAttendance: TongPlaceAttendance,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance> {
    if (queryRunner) {
      return await queryRunner.manager.remove(
        TongPlaceAttendance,
        updateTongPlaceAttendance,
      );
    }
    return await this.tongPlaceAttendancesRepository.remove(
      updateTongPlaceAttendance,
    );
  }
  async updateTongPlaceAttendanceApprove(
    updateTongPlaceAttendance: TongPlaceAttendance,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance> {
    updateTongPlaceAttendance.attendanceApproved = true;
    if (queryRunner) {
      await queryRunner.manager.update(
        TongPlaceAttendance,
        { uuid: updateTongPlaceAttendance.uuid },
        { attendanceApproved: true },
      );
    } else {
      await this.tongPlaceAttendancesRepository.update(
        { uuid: updateTongPlaceAttendance.uuid },
        { attendanceApproved: true },
      );
    }
    return updateTongPlaceAttendance;
  }

  async updateTongPlaceAttendanceApproveList(
    tongPlaceAttendanceUUIDList: string[],
    queryRunner?: QueryRunner,
  ): Promise<number> {
    if (queryRunner) {
      const updateResult = await queryRunner.manager.update(
        TongPlaceAttendance,
        { uuid: In(tongPlaceAttendanceUUIDList) },
        { attendanceApproved: true },
      );
      return updateResult.affected;
    } else {
      const updateResult = await this.tongPlaceAttendancesRepository.update(
        { uuid: In(tongPlaceAttendanceUUIDList) },
        { attendanceApproved: true },
      );
      return updateResult.affected;
    }
  }

  async updateTongPlaceAttendanceRole(
    updateTongPlaceAttendance: TongPlaceAttendance,
    updateParams: UpdateTongPlaceAttendanceRoleDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance> {
    Object.entries(updateParams).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        updateTongPlaceAttendance[key] = value;
      }
    });
    if (queryRunner) {
      await queryRunner.manager.update(
        TongPlaceAttendance,
        { uuid: updateTongPlaceAttendance.uuid },
        updateParams,
      );
    } else {
      await this.tongPlaceAttendancesRepository.update(
        { uuid: updateTongPlaceAttendance.uuid },
        updateParams,
      );
    }
    return updateTongPlaceAttendance;
  }

  async updateLeaveWorkTime(
    params: UpdateTongPlaceLeaveWorkTimeDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance> {
    const findLeaveWorkAttendanceParams = new FindTongPlaceAttendanceDto({
      uuid: params.body.tongPlaceAttendanceUUID,
    });
    const findLeaveWorkAttendance = await this.findOneTongPlaceAttendance(
      findLeaveWorkAttendanceParams,
      queryRunner,
    );
    if (!findLeaveWorkAttendance) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place attendance.`,
      });
    }
    if (findLeaveWorkAttendance.leaveWorkTime !== null) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} already leave work.`,
      });
    }
    if (findLeaveWorkAttendance.attendanceApproved === true) {
      const leaveWorkDateUTC = moment(params.body.leaveWorkTime)
        .startOf('day')
        .toDate();
      findLeaveWorkAttendance.leaveWorkTime = params.body.leaveWorkTime;
      findLeaveWorkAttendance.leaveWorkDateUTC = leaveWorkDateUTC;
      findLeaveWorkAttendance.note = params.body.note;
      if (queryRunner) {
        await queryRunner.manager.update(
          TongPlaceAttendance,
          { uuid: findLeaveWorkAttendance.uuid },
          findLeaveWorkAttendance,
        );
        return findLeaveWorkAttendance;
      } else {
        await this.tongPlaceAttendancesRepository.update(
          { uuid: findLeaveWorkAttendance.uuid },
          findLeaveWorkAttendance,
        );
        return findLeaveWorkAttendance;
      }
    } else {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} attendance approval is needed.`,
      });
    }
  }

  async updateTongPlaceAttendanceNote(
    updateTongPlaceAttendance: TongPlaceAttendance,
    note: ATTENDANCE_NOTE,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance> {
    updateTongPlaceAttendance.note = note;
    if (queryRunner) {
      await queryRunner.manager.update(
        TongPlaceAttendance,
        { uuid: updateTongPlaceAttendance.uuid },
        { note: note },
      );
    } else {
      await this.tongPlaceAttendancesRepository.update(
        { uuid: updateTongPlaceAttendance.uuid },
        { note: note },
      );
    }
    return updateTongPlaceAttendance;
  }

  async removeTongPlaceAttendance(
    removeTongPlaceAttendance: TongPlaceAttendance,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const removedTongPlaceAttendance = await queryRunner.manager.remove(
        TongPlaceAttendance,
        removeTongPlaceAttendance,
      );
      return removedTongPlaceAttendance;
    } else {
      const removedTongPlaceAttendance =
        await this.tongPlaceAttendancesRepository.remove(
          removeTongPlaceAttendance,
        );
      return removedTongPlaceAttendance;
    }
  }

  async searchTongPlaceAttendance(
    params: FindTongPlaceDto,
    query: GetAttendanceDefaultQueryDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder = new SearchTongPlaceAttendanceByKeywordCondition();
    whereBuilder.setTongPlaceCondition(params.tongPlaceUUID);
    whereBuilder.setTargetDayCondition(query.targetDay);
    if (query.contractorUUID) {
      whereBuilder.setSearchContractorUserTypeCondition(query.searchUserType);
      whereBuilder.setContractorCondition(query.contractorUUID);
    } else if (query.partnerCompanyUUID) {
      whereBuilder.setSearchPartnerCompanyUserTypeCondition(
        query.searchUserType,
      );
      whereBuilder.setPartnerCompanyCondition(query.partnerCompanyUUID);
    } else if (!query.contractorUUID && !query.partnerCompanyUUID) {
      whereBuilder.setSearchUserTypeCondition(query.searchUserType);
    }
    if (query.teamUUID) {
      whereBuilder.setTeamFilterCondition(query.teamUUID);
    }
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    if (query.attendanceAccident) {
      whereBuilder.setAttendanceAccident(query.attendanceAccident);
    }
    if (query.attendanceApproved) {
      whereBuilder.setAttendanceApproved(query.attendanceApproved);
    }
    const where = whereBuilder.build();
    const sortBuilder = new SearchTongPlaceAttendanceOrderBuilder();
    const order = sortBuilder.build(
      query.sortingKey,
      query.sortDirection,
      query.contractorUUID ? query.contractorUUID : null,
      query.partnerCompanyUUID ? query.partnerCompanyUUID : null,
    );
    const findOption: FindManyOptions<TongPlaceAttendance> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: TongPlaceAttendanceWithUserTeamJobTitleSelect,
      where,
      skip: GetPageNo(query.page) * pageItemCount,
      take: pageItemCount,
      relations: {
        user: true,
        team: true,
        jobTitle: true,
      },
      order: {
        attendanceApproved: 'ASC',
        isFirstAttendance: 'DESC',
        ...order,
      },
    };

    const [tongPlaceAttendance, count] = await this.findAndCount(
      findOption,
      queryRunner,
    );
    return { tongPlaceAttendance, count };
  }

  async getTongPlaceAttendanceCountInRangeWithUserUUIDList(
    userUUIDList: string[],
    params: FindTongPlaceDto,
    query: GetAttendanceInfoDefaultQueryDto,
    queryRunner?: QueryRunner,
  ) {
    const alias = TongPlaceAttendance.name;

    const queryBuilder = this.createQueryBuilder(alias, queryRunner);

    queryBuilder
      .select(`${alias}.userUUID`, 'userUUID')
      .addSelect('COUNT(*)', 'total')
      .withDeleted()
      .where(`${alias}.userUUID IN (:...userUUIDList)`, { userUUIDList })
      .andWhere(`${alias}.attendanceTime >= :startDate`, {
        startDate: query.startDate,
      })
      .andWhere(`${alias}.attendanceTime <= :endDate`, {
        endDate: query.endDate,
      })
      .andWhere(`${alias}.tongPlace = :tongPlaceUUID`, {
        tongPlaceUUID: params.tongPlaceUUID,
      });
    if (query.contractorUUID) {
      queryBuilder.andWhere(`${alias}.contractorUUID = :contractorUUID`, {
        contractorUUID: query.contractorUUID,
      });
    }
    if (query.partnerCompanyUUID) {
      queryBuilder.andWhere(
        `${alias}.partnerCompanyUUID = :partnerCompanyUUID`,
        {
          partnerCompanyUUID: query.partnerCompanyUUID,
        },
      );
    }
    queryBuilder.groupBy(`${alias}.userUUID`);

    const result =
      await queryBuilder.getRawMany<GetTongPlaceAttendanceCountInRangeWithUserUUIDListResultType>();
    return result;
  }

  async findTodayAttendancesWithOutRelation(
    params: FindAttendanceForAddTongPlaceAnnouncementDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneTongPlaceOption: FindOneOptions<TongPlace> = {
      where: {
        uuid: params.tongPlaceUUID,
      },
    };
    if (queryRunner) {
      const tongPlace = await queryRunner.manager.findOne(
        TongPlace,
        findOneTongPlaceOption,
      );
      if (!tongPlace)
        throw new InternalServerErrorException({
          message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} not found tongPlace. something was wrong`,
        });
      const attendanceDateLocal = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const findManyOption: FindManyOptions<TongPlaceAttendance> = {
        select: TongPlaceAttendanceWithPKSelect,
        where: {
          tongPlace: Equal(params.tongPlaceUUID),
          attendanceDateLocal,
          user: In(params.targetUserUUIDList),
        },
      };
      const attendances = await queryRunner.manager.find(
        TongPlaceAttendance,
        findManyOption,
      );
      return attendances;
    }
    const tongPlace = await this.tongPlacesRepository.findOne(
      findOneTongPlaceOption,
    );
    if (!tongPlace)
      throw new InternalServerErrorException({
        message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} not found tongPlace. something was wrong`,
      });

    const attendanceDateLocal = moment
      .tz(new Date(), tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const findManyOption: FindManyOptions<TongPlaceAttendance> = {
      select: TongPlaceAttendanceWithPKSelect,
      where: {
        tongPlace: Equal(params.tongPlaceUUID),
        attendanceDateLocal,
        user: In(params.targetUserUUIDList),
      },
    };
    const attendances = await this.tongPlaceAttendancesRepository.find(
      findManyOption,
    );
    return attendances;
  }

  async findOneTodayAttendanceWithOutRelation(
    params: GetIsTodayAttendanceDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneTongPlaceOption: FindOneOptions<TongPlace> = {
      where: {
        uuid: params.tongPlaceUUID,
      },
    };
    if (queryRunner) {
      const tongPlace = await queryRunner.manager.findOne(
        TongPlace,
        findOneTongPlaceOption,
      );
      if (!tongPlace)
        throw new InternalServerErrorException({
          message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} not found tongPlace. something was wrong`,
        });
      const attendanceDateLocal = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const findOneTongPlaceAttendanceOptions: FindOneOptions<TongPlaceAttendance> =
        {
          select: TongPlaceAttendanceWithPKSelect,
          where: {
            tongPlace: Equal(params.tongPlaceUUID),
            attendanceDateLocal,
            user: Equal(params.userUUID),
          },
        };
      const attendance = await queryRunner.manager.findOne(
        TongPlaceAttendance,
        findOneTongPlaceAttendanceOptions,
      );
      return attendance;
    }
    const tongPlace = await this.tongPlacesRepository.findOne(
      findOneTongPlaceOption,
    );
    if (!tongPlace)
      throw new InternalServerErrorException({
        message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} not found tongPlace. something was wrong`,
      });

    const attendanceDateLocal = moment
      .tz(new Date(), tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const findOneTongPlaceAttendanceOptions: FindOneOptions<TongPlaceAttendance> =
      {
        select: TongPlaceAttendanceWithPKSelect,
        where: {
          tongPlace: Equal(params.tongPlaceUUID),
          attendanceDateLocal,
          user: Equal(params.userUUID),
        },
      };
    const attendance = await this.tongPlaceAttendancesRepository.findOne(
      findOneTongPlaceAttendanceOptions,
    );
    return attendance;
  }

  async findTodayALLAttendancesByContractorUUIDWithOutRelation(
    contractorUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const findManyTongPlaceOptions: FindManyOptions<TongPlace> = {
      select: {
        uuid: true,
        contractor: true,
        timeZoneLocale: true,
      },
      where: {
        contractor: Equal(contractorUUID),
        state: TongPlaceStateEnum.IN_OPERATION,
        allowState: PERMISSION_STATE.ALLOWED,
      },
      withDeleted: false,
    };
    if (queryRunner) {
      const tongPlaces = await queryRunner.manager.find(
        TongPlace,
        findManyTongPlaceOptions,
      );
      const findManyAttendanceOptions: FindManyOptions<TongPlaceAttendance> = {
        select: TongPlaceAttendanceWithPKSelect,
        where: tongPlaces.map((tongPlace: TongPlace) => {
          const attendanceDateLocal = moment
            .tz(new Date(), tongPlace.timeZoneLocale)
            .startOf('day')
            .toDate();
          return { tongPlace: Equal(tongPlace.uuid), attendanceDateLocal };
        }),
      };
      const attendances = await queryRunner.manager.find(
        TongPlaceAttendance,
        findManyAttendanceOptions,
      );
      return attendances;
    }
    const tongPlaces = await this.tongPlacesRepository.find(
      findManyTongPlaceOptions,
    );
    const findManyAttendanceOptions: FindManyOptions<TongPlaceAttendance> = {
      select: TongPlaceAttendanceWithPKSelect,
      where: tongPlaces.map((tongPlace: TongPlace) => {
        const attendanceDateLocal = moment
          .tz(new Date(), tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate();
        return { tongPlace: Equal(tongPlace.uuid), attendanceDateLocal };
      }),
    };
    const attendances = await this.tongPlaceAttendancesRepository.find(
      findManyAttendanceOptions,
    );
    return attendances;
  }

  async findTodayAttendancesWithOutRelationAndTargetUser(
    params: { tongPlaceUUID: string; tongPlace: TongPlace },
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const attendanceDateLocal = moment
        .tz(new Date(), params.tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const findManyOption: FindManyOptions<TongPlaceAttendance> = {
        select: TongPlaceAttendanceWithPKSelect,
        where: {
          tongPlace: Equal(params.tongPlaceUUID),
          attendanceApproved: true,
          attendanceDateLocal,
        },
        relations: {
          user: {
            profile: true,
          },
        },
      };
      const attendances = await queryRunner.manager.find(
        TongPlaceAttendance,
        findManyOption,
      );
      return attendances;
    }
    const attendanceDateLocal = moment
      .tz(new Date(), params.tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const findManyOption: FindManyOptions<TongPlaceAttendance> = {
      select: TongPlaceAttendanceWithPKSelect,
      where: {
        tongPlace: Equal(params.tongPlaceUUID),
        attendanceApproved: true,
        attendanceDateLocal,
      },
      relations: {
        user: {
          profile: true,
        },
      },
    };
    const attendances = await this.tongPlaceAttendancesRepository.find(
      findManyOption,
    );
    return attendances;
  }

  // 기간 동안의 현장 총 출근자 / 협력사 개수 출력
  async getTongPlaceAttendanceWithPartnerCompany(
    params: getSumofTongPlaceAttendanceDto,
    startDate: Date,
    endDate: Date,
  ): Promise<{ attendanceCount: number; partnerCompanyCount: number }> {
    const findManyOption: FindManyOptions<TongPlaceAttendance> = {
      select: ['partnerCompanyUUID', 'contractorUUID'],
      where: {
        tongPlace: Equal(params.tongPlaceUUID),
        attendanceDateLocal: And(
          MoreThanOrEqual(startDate),
          LessThanOrEqual(endDate),
        ),
      },
    };
    const tongPlaceAttendances = await this.tongPlaceAttendancesRepository.find(
      findManyOption,
    );

    const attendanceCount = tongPlaceAttendances.length;

    const uniquePartnerCompanyUUIDs = new Set(
      tongPlaceAttendances
        .map((attendance) => attendance.partnerCompanyUUID)
        .filter((uuid) => uuid !== null && uuid !== undefined), // null/undefined 제외
    );

    return {
      attendanceCount: attendanceCount,
      partnerCompanyCount: uniquePartnerCompanyUUIDs.size,
    };
  }

  // 기간 동안 한 번이라도 출근한 협력사 수
  async countWorkedPartnerCompany(
    params: FindPartnerCompanyJoinToTongPlaceDto,
    startDate: Date,
    endDate: Date,
    queryRunner?: QueryRunner,
  ): Promise<number> {
    const queryBuilder = this.createQueryBuilder(
      TongPlaceAttendance.name,
      queryRunner,
    );
    const result = await queryBuilder
      .select(
        `COUNT(DISTINCT ${TongPlaceAttendance.name}.partnerCompanyUUID)`,
        'count',
      )
      .where(
        `${TongPlaceAttendance.name}.tongPlaceUUID = :tongPlaceUUID AND 
           ${TongPlaceAttendance.name}.affiliatedCompanyType = :companyType AND 
           ${TongPlaceAttendance.name}.attendanceDateLocal BETWEEN :startDate AND :endDate`,
        {
          tongPlaceUUID: params.tongPlaceUUID,
          companyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          startDate,
          endDate,
        },
      )
      .getRawOne();

    return parseInt(result.count, 10);
    // if (queryRunner) {
    //   const result = await queryRunner.manager
    //     .createQueryBuilder(TongPlaceAttendance, TongPlaceAttendance.name)
    //     .select(
    //       `COUNT(DISTINCT ${TongPlaceAttendance.name}.partnerCompanyUUID)`,
    //       'count',
    //     )
    //     .where(
    //       `${TongPlaceAttendance.name}.tongPlaceUUID = :tongPlaceUUID AND
    //        ${TongPlaceAttendance.name}.affiliatedCompanyType = :companyType AND
    //        ${TongPlaceAttendance.name}.attendanceDateLocal BETWEEN :startDate AND :endDate`,
    //       {
    //         tongPlaceUUID: params.tongPlaceUUID,
    //         companyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
    //         startDate,
    //         endDate,
    //       },
    //     )
    //     .getRawOne();
    //
    //   return parseInt(result.count, 10);
    // }

    // const result = await this.tongPlaceAttendancesRepository
    //   .createQueryBuilder(TongPlaceAttendance.name)
    //   .select(
    //     `COUNT(DISTINCT ${TongPlaceAttendance.name}.partnerCompanyUUID)`,
    //     'count',
    //   )
    //   .where(
    //     `${TongPlaceAttendance.name}.tongPlaceUUID = :tongPlaceUUID AND
    //      ${TongPlaceAttendance.name}.affiliatedCompanyType = :companyType AND
    //      ${TongPlaceAttendance.name}.attendanceDateLocal BETWEEN :startDate AND :endDate`,
    //     {
    //       tongPlaceUUID: params.tongPlaceUUID,
    //       companyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
    //       startDate,
    //       endDate,
    //     },
    //   )
    //   .getRawOne();
    //
    // return parseInt(result.count, 10);
  }
}
