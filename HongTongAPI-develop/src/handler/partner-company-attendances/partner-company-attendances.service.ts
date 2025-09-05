import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import {
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCES_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyAttendance } from './entities/partner-company-attendance.entity';
import {
  Equal,
  FindManyOptions,
  FindOneOptions,
  FindOperator,
  In,
  LessThan,
  Not,
  QueryRunner,
  Repository,
} from 'typeorm';
import { User } from '../users/entities/user.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { CreatePartnerCompanyAttendanceDto } from '../attendances/dto/create-attendance.dto';
import { UpdatePartnerCompanyLeaveWorkTimeDto } from '../attendances/dto/update-leave-work-time.dto';
import { Team } from '../teams/entities/team.entity';
import { FindPartnerCompanyAttendanceDto } from '../attendances/dto/find-attendance.dto';
import { PartnerCompanyAttendanceWithPKSelect } from './constants/partner-company-attendance.default-select';
import { FindPartnerCompanyDto } from '../partner-companies/dto/find-partner-company.dto';
import { GetAttendanceDefaultQueryDto } from '../attendances/dto/getAttendanceByKeywordQuery.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { SearchPartnerCompanyAttendanceByKeywordCondition } from './utils/getPartnerCompanyAttendanceByKeywordCondition';
import {
  PartnerCompanyAttendanceWithRelationSelect,
  PartnerCompanyAttendanceWithUserTeamSelect,
} from './constants/partner-company-attendance.relation-select';
import { GetPageNo } from '../../utils/PageNationUtils';
import { findUser } from '../../utils/findRelations/find-user';
import { findPartnerCompany } from '../../utils/findRelations/find-partner-company';
import { findJobTitle } from '../../utils/findRelations/find-job-title';
import { findTeam } from '../../utils/findRelations/find-team';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { findTongPlace } from '../../utils/findRelations/find-tong-place';
import { UpdateAttendanceRoleDefaultDto } from '../attendances/dto/update-attendance-role.dto';
import { ATTENDANCE_NOTE } from '../attendances/enum/attendance-note.enum';
import { FindAttendanceForAddPartnerCompanyAnnouncementDto } from '../attendances/dto/find-attendance-for-add-announcement.dto';
import * as moment from 'moment-timezone';

@Injectable()
export class PartnerCompanyAttendancesService {
  constructor(
    @Inject(PARTNER_COMPANY_ATTENDANCES_REPOSITORY)
    private partnerCompanyAttendancesRepository: Repository<PartnerCompanyAttendance>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(PARTNER_COMPANIES_REPOSITORY)
    private partnerCompaniesRepository: Repository<PartnerCompany>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
  ) {}
  async findOne(
    findOneOptions: FindOneOptions<PartnerCompanyAttendance>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(
        PartnerCompanyAttendance,
        findOneOptions,
      );
    return this.partnerCompanyAttendancesRepository.findOne(findOneOptions);
  }
  async createPartnerCompanyAttendance(
    params: CreatePartnerCompanyAttendanceDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendance> {
    const [user, partnerCompany, jobTitle, team, tongPlace] = await Promise.all(
      [
        findUser(params.userUUID, this.usersRepository, queryRunner),
        findPartnerCompany(
          params.body.partnerCompanyUUID,
          this.partnerCompaniesRepository,
          queryRunner,
        ),
        findJobTitle(
          params.body.jobTitleUUID,
          this.jobTitlesRepository,
          queryRunner,
        ),
        findTeam(params.body.teamUUID, this.teamsRepository, queryRunner),
        findTongPlace(
          params.body.tongPlaceUUID,
          this.tongPlacesRepository,
          queryRunner,
        ),
      ],
    );

    const targetDay = moment
      .tz(params.body.attendanceTime, tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const targetDayUTC = moment(params.body.attendanceTime)
      .startOf('day')
      .toDate();

    if (queryRunner) {
      const partnerCompanyAttendance = queryRunner.manager.create(
        PartnerCompanyAttendance,
      );
      Object.entries(params.body).forEach(([key, value]) => {
        if (
          key.includes('UUID') ||
          key === 'isAttendanceApprovedForceTrue' ||
          key === 'deletedAt'
        )
          return;
        partnerCompanyAttendance[key] = value;
      });
      partnerCompanyAttendance.attendanceDateLocal = targetDay;
      partnerCompanyAttendance.attendanceDateUTC = targetDayUTC;
      partnerCompanyAttendance.user = user;
      partnerCompanyAttendance.partnerCompany = partnerCompany;
      partnerCompanyAttendance.jobTitle = jobTitle;
      partnerCompanyAttendance.team = team;
      partnerCompanyAttendance.tongPlace = tongPlace;
      partnerCompanyAttendance.timeZone = tongPlace.timeZoneLocale;
      await queryRunner.manager.save(
        PartnerCompanyAttendance,
        partnerCompanyAttendance,
      );
      delete partnerCompanyAttendance.jobTitle;
      delete partnerCompanyAttendance.team;
      return partnerCompanyAttendance;
    } else {
      const partnerCompanyAttendance =
        this.partnerCompanyAttendancesRepository.create();
      Object.entries(params.body).forEach(([key, value]) => {
        if (key.includes('UUID') || key === 'deletedAt') return;
        partnerCompanyAttendance[key] = value;
      });
      partnerCompanyAttendance.attendanceDateLocal = targetDay;
      partnerCompanyAttendance.attendanceDateUTC = targetDayUTC;
      partnerCompanyAttendance.user = user;
      partnerCompanyAttendance.partnerCompany = partnerCompany;
      partnerCompanyAttendance.jobTitle = jobTitle;
      partnerCompanyAttendance.team = team;
      partnerCompanyAttendance.tongPlace = tongPlace;
      partnerCompanyAttendance.timeZone = tongPlace.timeZoneLocale;
      await partnerCompanyAttendance.save();
      delete partnerCompanyAttendance.jobTitle;
      delete partnerCompanyAttendance.team;
      return partnerCompanyAttendance;
    }
  }

  async findPartnerCompanyAttendance(
    params: FindPartnerCompanyAttendanceDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendance[]> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = value;
        } else if (key === 'partnerCompanyUUID') {
          where['partnerCompany'] = value;
        } else if (key === 'targetDay') {
          where['attendanceDateLocal'] = params.targetDay;
        } else if (key === 'targetDayUTC') {
          where['attendanceDateUTC'] = params.targetDayUTC;
        } else if (key === 'tongPlaceUUID') {
          where['tongPlace'] = value;
        } else {
          where[key] = value;
        }
      }
    });
    const findOption: FindOneOptions<PartnerCompanyAttendance> = {
      select: PartnerCompanyAttendanceWithRelationSelect,
      where,
      relations: {
        team: true,
        jobTitle: true,
        user: {
          profile: true,
        },
        partnerCompany: true,
      },
    };
    let partnerCompanyAttendanceList: PartnerCompanyAttendance[];
    if (queryRunner) {
      partnerCompanyAttendanceList =
        await queryRunner.manager.find<PartnerCompanyAttendance>(
          PartnerCompanyAttendance,
          findOption,
        );
    } else {
      partnerCompanyAttendanceList =
        await this.partnerCompanyAttendancesRepository.find(findOption);
    }
    return partnerCompanyAttendanceList;
  }

  async findOnePartnerCompanyAttendance(
    params: FindPartnerCompanyAttendanceDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendance> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = value;
        } else if (key === 'partnerCompanyUUID') {
          where['partnerCompany'] = value;
        } else if (key === 'targetDay') {
          where['attendanceDateLocal'] = params.targetDay;
        } else if (key === 'targetDayUTC') {
          where['attendanceDateUTC'] = params.targetDayUTC;
        } else if (key === 'tongPlaceUUID') {
          where['tongPlace'] = value;
        } else {
          where[key] = value;
        }
      }
    });
    const findOneOption: FindOneOptions<PartnerCompanyAttendance> = {
      select: PartnerCompanyAttendanceWithPKSelect,
      where,
    };
    let partnerCompanyAttendance: PartnerCompanyAttendance;
    if (queryRunner) {
      partnerCompanyAttendance =
        await queryRunner.manager.findOne<PartnerCompanyAttendance>(
          PartnerCompanyAttendance,
          findOneOption,
        );
    } else {
      partnerCompanyAttendance =
        await this.partnerCompanyAttendancesRepository.findOne(findOneOption);
    }
    return partnerCompanyAttendance;
  }
  async findOnePartnerCompanyAttendanceForConfirmDocument(
    params: {
      userUUID: string;
      attendanceApproved: boolean;
      partnerCompanyUUID: string;
      tongPlaceUUID: string;
      targetDay: Date;
    },
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<PartnerCompanyAttendance> = {
      select: PartnerCompanyAttendanceWithRelationSelect,
      where: {
        user: Equal(params.userUUID),
        attendanceApproved: Equal(params.attendanceApproved),
        partnerCompany: Equal(params.partnerCompanyUUID),
        tongPlace: Equal(params.tongPlaceUUID),
        attendanceDateLocal: Equal(params.targetDay),
      },
      relations: {
        user: {
          profile: true,
        },
      },
    };
    return this.findOne(findOneOptions, queryRunner);
  }

  async findLatestPartnerCompanyAttendance(
    params: FindPartnerCompanyAttendanceDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendance> {
    const findOneOption: FindOneOptions<PartnerCompanyAttendance> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: PartnerCompanyAttendanceWithRelationSelect,
      where: {
        user: Equal(params.userUUID),
        partnerCompany: Equal(params.partnerCompanyUUID),
      },
      order: {
        attendanceTime: 'DESC',
      },
      relations: {
        team: true,
        jobTitle: true,
        tongPlace: true,
      },
    };
    if (params.tongPlaceUUID) {
      Object.assign(findOneOption.where, {
        tongPlace: Equal(params.tongPlaceUUID),
      });
    }
    if (
      params.attendanceApproved !== null &&
      params.attendanceApproved !== undefined
    ) {
      Object.assign(findOneOption.where, {
        attendanceApproved: Equal(params.attendanceApproved),
      });
    }

    if (queryRunner) {
      const latestPartnerCompanyAttendance = await queryRunner.manager.findOne(
        PartnerCompanyAttendance,
        findOneOption,
      );
      return latestPartnerCompanyAttendance;
    } else {
      const latestPartnerCompanyAttendance =
        await this.partnerCompanyAttendancesRepository.findOne(findOneOption);
      return latestPartnerCompanyAttendance;
    }
  }

  async findLatestPartnerCompanyAttendanceNotTargetDay(
    params: FindPartnerCompanyAttendanceDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendance> {
    if (!params.targetDay && !params.targetDayUTC) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} findLatestPartnerCompanyAttendanceNotTargetDay need targetDay params.`,
      });
    }
    const where = {
      user: Equal(params.userUUID),
      partnerCompany: Equal(params.partnerCompanyUUID),
    };
    if (params.targetDay) {
      Object.assign(where, { attendanceDateLocal: Not(params.targetDay) });
    }
    if (params.targetDayUTC) {
      Object.assign(where, { attendanceDateUTC: Not(params.targetDayUTC) });
    }
    const findOneOption: FindOneOptions<PartnerCompanyAttendance> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: PartnerCompanyAttendanceWithRelationSelect,
      where,
      order: {
        attendanceTime: 'DESC',
      },
      relations: {
        team: true,
        jobTitle: true,
        tongPlace: true,
      },
    };
    if (params.tongPlaceUUID) {
      Object.assign(findOneOption.where, {
        tongPlace: Equal(params.tongPlaceUUID),
      });
    }

    if (queryRunner) {
      const latestPartnerCompanyAttendance = await queryRunner.manager.findOne(
        PartnerCompanyAttendance,
        findOneOption,
      );
      return latestPartnerCompanyAttendance;
    } else {
      const latestPartnerCompanyAttendance =
        await this.partnerCompanyAttendancesRepository.findOne(findOneOption);
      return latestPartnerCompanyAttendance;
    }
  }
  async findBeforePartnerCompanyAttendanceByTargetDay(
    params: FindPartnerCompanyAttendanceDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendance> {
    if (!params.targetDay) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} findLatestPartnerCompanyAttendanceNotTargetDay need targetDay params.`,
      });
    }
    const findOneOption: FindOneOptions<PartnerCompanyAttendance> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: PartnerCompanyAttendanceWithPKSelect,
      where: {
        user: Equal(params.userUUID),
        partnerCompany: Equal(params.partnerCompanyUUID),
        tongPlace: Equal(params.tongPlaceUUID),
        attendanceDateLocal: LessThan(params.targetDay),
      },
      order: {
        attendanceTime: 'DESC',
      },
    };
    if (params.tongPlaceUUID) {
      Object.assign(findOneOption.where, {
        tongPlace: Equal(params.tongPlaceUUID),
      });
    }

    if (queryRunner) {
      const latestPartnerCompanyAttendance = await queryRunner.manager.findOne(
        PartnerCompanyAttendance,
        findOneOption,
      );
      return latestPartnerCompanyAttendance;
    } else {
      const latestPartnerCompanyAttendance =
        await this.partnerCompanyAttendancesRepository.findOne(findOneOption);
      return latestPartnerCompanyAttendance;
    }
  }

  async findFirstPartnerCompanyAttendance(
    params: FindPartnerCompanyAttendanceDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendance> {
    const findOneOption: FindOneOptions<PartnerCompanyAttendance> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: PartnerCompanyAttendanceWithRelationSelect,
      where: {
        user: Equal(params.userUUID),
        partnerCompany: Equal(params.partnerCompanyUUID),
      },
      order: {
        attendanceTime: 'ASC',
      },
      relations: {
        team: true,
        jobTitle: true,
        tongPlace: true,
      },
    };
    if (params.tongPlaceUUID) {
      Object.assign(findOneOption.where, {
        tongPlace: Equal(params.tongPlaceUUID),
      });
    }

    if (queryRunner) {
      const latestPartnerCompanyAttendance = await queryRunner.manager.findOne(
        PartnerCompanyAttendance,
        findOneOption,
      );
      return latestPartnerCompanyAttendance;
    } else {
      const latestPartnerCompanyAttendance =
        await this.partnerCompanyAttendancesRepository.findOne(findOneOption);
      return latestPartnerCompanyAttendance;
    }
  }

  async rejectPartnerCompanyAttendanceApprove(
    updatePartnerCompanyAttendance: PartnerCompanyAttendance,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendance> {
    if (queryRunner) {
      return await queryRunner.manager.remove(
        PartnerCompanyAttendance,
        updatePartnerCompanyAttendance,
      );
    }
    return await this.partnerCompanyAttendancesRepository.remove(
      updatePartnerCompanyAttendance,
    );
  }
  async updatePartnerCompanyAttendanceApprove(
    updatePartnerCompanyAttendance: PartnerCompanyAttendance,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendance> {
    updatePartnerCompanyAttendance.attendanceApproved = true;
    if (queryRunner) {
      await queryRunner.manager.update(
        PartnerCompanyAttendance,
        { uuid: updatePartnerCompanyAttendance.uuid },
        { attendanceApproved: true },
      );
      return updatePartnerCompanyAttendance;
    }
    await this.partnerCompanyAttendancesRepository.update(
      { uuid: updatePartnerCompanyAttendance.uuid },
      { attendanceApproved: true },
    );
    return updatePartnerCompanyAttendance;
  }

  async updatePartnerCompanyAttendanceApproveList(
    partnerCompanyAttendanceUUIDList: string[],
    queryRunner?: QueryRunner,
  ): Promise<number> {
    if (queryRunner) {
      const updateResult = await queryRunner.manager.update(
        PartnerCompanyAttendance,
        { uuid: In(partnerCompanyAttendanceUUIDList) },
        { attendanceApproved: true },
      );
      return updateResult.affected;
    } else {
      const updateResult =
        await this.partnerCompanyAttendancesRepository.update(
          { uuid: In(partnerCompanyAttendanceUUIDList) },
          { attendanceApproved: true },
        );
      return updateResult.affected;
    }
  }

  async updatePartnerCompanyAttendanceRole(
    updatePartnerCompanyAttendance: PartnerCompanyAttendance,
    updateParams: UpdateAttendanceRoleDefaultDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendance> {
    Object.entries(updateParams).forEach(([key, value]) => {
      updatePartnerCompanyAttendance[key] = value;
    });
    if (queryRunner) {
      await queryRunner.manager.update(
        PartnerCompanyAttendance,
        { uuid: updatePartnerCompanyAttendance.uuid },
        updateParams,
      );
    } else {
      await this.partnerCompanyAttendancesRepository.update(
        { uuid: updatePartnerCompanyAttendance.uuid },
        updateParams,
      );
    }
    return updatePartnerCompanyAttendance;
  }

  async updateLeaveWorkTime(
    params: UpdatePartnerCompanyLeaveWorkTimeDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendance> {
    const findLatestPartnerCompanyAttendanceParams =
      new FindPartnerCompanyAttendanceDto({
        userUUID: params.userUUID,
        partnerCompanyUUID: params.body.partnerCompanyUUID,
        tongPlaceUUID: params.body.tongPlaceUUID,
      });
    const latestPartnerCompanyAttendance =
      await this.findLatestPartnerCompanyAttendance(
        findLatestPartnerCompanyAttendanceParams,
        false,
        queryRunner,
      );

    if (!latestPartnerCompanyAttendance) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company attendance.`,
      });
    }
    if (latestPartnerCompanyAttendance.leaveWorkTime !== null) {
      return latestPartnerCompanyAttendance;
    }
    if (latestPartnerCompanyAttendance.attendanceApproved === true) {
      const leaveWorkDateUTC = moment(params.body.leaveWorkTime)
        .startOf('day')
        .toDate();
      latestPartnerCompanyAttendance.leaveWorkTime = params.body.leaveWorkTime;
      latestPartnerCompanyAttendance.leaveWorkDateUTC = leaveWorkDateUTC;
      latestPartnerCompanyAttendance.note = params.body.note;
      if (queryRunner) {
        await queryRunner.manager.update(
          PartnerCompanyAttendance,
          { uuid: latestPartnerCompanyAttendance.uuid },
          latestPartnerCompanyAttendance,
        );
        return latestPartnerCompanyAttendance;
      } else {
        await this.partnerCompanyAttendancesRepository.update(
          { uuid: latestPartnerCompanyAttendance.uuid },
          latestPartnerCompanyAttendance,
        );
        return latestPartnerCompanyAttendance;
      }
    } else {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} attendance approval is needed.`,
      });
    }
  }

  async removePartnerCompanyAttendance(
    removePartnerCompanyAttendance: PartnerCompanyAttendance,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const removedPartnerCompanyAttendance = await queryRunner.manager.remove(
        PartnerCompanyAttendance,
        removePartnerCompanyAttendance,
      );
      return removedPartnerCompanyAttendance;
    } else {
      const removedPartnerCompanyAttendance =
        await this.partnerCompanyAttendancesRepository.remove(
          removePartnerCompanyAttendance,
        );
      return removedPartnerCompanyAttendance;
    }
  }

  async updatePartnerCompanyAttendanceNote(
    updatePartnerCompanyAttendance: PartnerCompanyAttendance,
    note: ATTENDANCE_NOTE,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendance> {
    updatePartnerCompanyAttendance.note = note;
    if (queryRunner) {
      await queryRunner.manager.update(
        PartnerCompanyAttendance,
        { uuid: updatePartnerCompanyAttendance.uuid },
        { note: note },
      );
      return updatePartnerCompanyAttendance;
    } else {
      await this.partnerCompanyAttendancesRepository.update(
        { uuid: updatePartnerCompanyAttendance.uuid },
        { note: note },
      );
      return updatePartnerCompanyAttendance;
    }
  }

  // searchTongPlaceAttendance로 대체하고있어서 아직 사용하는곳 없음
  // 현장에 대한 협력사 출근을 보려면 tongPlaceUUID 조건 추가해야함
  async searchPartnerCompanyAttendance(
    params: FindPartnerCompanyDto,
    query: GetAttendanceDefaultQueryDto,
    withDeleted: boolean,
    queryRunner?: QueryRunner,
  ) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder = new SearchPartnerCompanyAttendanceByKeywordCondition();
    whereBuilder.setPartnerCompanyCondition(params.partnerCompanyUUID);
    whereBuilder.setTargetDayCondition(query.targetDay);
    whereBuilder.setSearchUserTypeCondition(query.searchUserType);
    if (query.teamUUID) {
      whereBuilder.setTeamFilterCondition(query.teamUUID);
    }
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    const where = whereBuilder.build();
    const findOption: FindManyOptions<PartnerCompanyAttendance> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: PartnerCompanyAttendanceWithUserTeamSelect,
      where,
      skip: GetPageNo(query.page) * pageItemCount,
      take: pageItemCount,
      relations: {
        user: true,
        team: true,
      },
      order: {
        team: {
          name: 'ASC',
        },
      },
    };
    if (queryRunner) {
      const [partnerCompanyAttendance, count] =
        await queryRunner.manager.findAndCount(
          PartnerCompanyAttendance,
          findOption,
        );
      return { partnerCompanyAttendance, count };
    } else {
      const [partnerCompanyAttendance, count] =
        await this.partnerCompanyAttendancesRepository.findAndCount(findOption);
      return { partnerCompanyAttendance, count };
    }
  }

  async findTodayAttendancesWithOutRelation(
    params: FindAttendanceForAddPartnerCompanyAnnouncementDto,
    queryRunner?: QueryRunner,
  ) {
    const findOnePartnerCompanyOption: FindOneOptions<PartnerCompany> = {
      where: {
        uuid: params.partnerCompanyUUID,
      },
    };
    if (queryRunner) {
      const partnerCompany = await queryRunner.manager.findOne(
        PartnerCompany,
        findOnePartnerCompanyOption,
      );
      if (!partnerCompany)
        throw new InternalServerErrorException({
          message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} not found partnerCompany. something was wrong`,
        });
      const attendanceDateLocal = moment
        .tz(new Date(), partnerCompany.timeZoneLocale)
        .startOf('day')
        .toDate();
      const findManyOption: FindManyOptions<PartnerCompanyAttendance> = {
        select: PartnerCompanyAttendanceWithPKSelect,
        where: {
          partnerCompany: Equal(params.partnerCompanyUUID),
          attendanceDateLocal,
          user: In(params.targetUserUUIDList),
        },
      };
      const attendances = await queryRunner.manager.find(
        PartnerCompanyAttendance,
        findManyOption,
      );
      return attendances;
    }
    const partnerCompany = await this.partnerCompaniesRepository.findOne(
      findOnePartnerCompanyOption,
    );
    if (!partnerCompany)
      throw new InternalServerErrorException({
        message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} not found partnerCompany. something was wrong`,
      });

    const attendanceDateLocal = moment
      .tz(new Date(), partnerCompany.timeZoneLocale)
      .startOf('day')
      .toDate();
    const findManyOption: FindManyOptions<PartnerCompanyAttendance> = {
      select: PartnerCompanyAttendanceWithPKSelect,
      where: {
        partnerCompany: Equal(params.partnerCompanyUUID),
        attendanceDateLocal,
        user: In(params.targetUserUUIDList),
      },
    };
    const attendances = await this.partnerCompanyAttendancesRepository.find(
      findManyOption,
    );
    return attendances;
  }

  /**
   * 2024-08-29
   * TBM 확인자, 미확인자 리스트 생성 로직 수정에 따라 생성된 함수.
   * 호출 시점(당일)UTC 0 필드로 시공사 출근자 리스트 조회.(조인없고 대상자 특정 안하고)
   * @param params
   * @param queryRunner
   */
  async findTodayAttendancesWithOutRelationAndTargetUser(
    params: { partnerCompanyUUID: FindOperator<any>; tongPlace: TongPlace },
    queryRunner?: QueryRunner,
  ) {
    const attendanceDateLocal = moment
      .tz(new Date(), params.tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const findManyOption: FindManyOptions<PartnerCompanyAttendance> = {
      select: PartnerCompanyAttendanceWithPKSelect,
      where: {
        partnerCompany: params.partnerCompanyUUID,
        tongPlace: Equal(params.tongPlace.uuid),
        attendanceApproved: true,
        attendanceDateLocal,
      },
      relations: {
        user: {
          profile: true,
        },
      },
    };
    if (queryRunner) {
      const attendances = await queryRunner.manager.find(
        PartnerCompanyAttendance,
        findManyOption,
      );
      return attendances;
    }
    const attendances = await this.partnerCompanyAttendancesRepository.find(
      findManyOption,
    );
    return attendances;
  }
}
