import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import * as moment from 'moment-timezone';
import {
  Between,
  Equal,
  FindManyOptions,
  FindOneOptions,
  In,
  LessThan,
  Not,
  QueryRunner,
  Repository,
} from 'typeorm';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  CONTRACTOR_ATTENDANCES_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  JOB_TITLES_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { findContractor } from '../../utils/findRelations/find-contractor';
import { findJobTitle } from '../../utils/findRelations/find-job-title';
import { findTeam } from '../../utils/findRelations/find-team';
import { findTongPlace } from '../../utils/findRelations/find-tong-place';
import { findUser } from '../../utils/findRelations/find-user';
import { CreateContractorAttendanceDto } from '../attendances/dto/create-attendance.dto';
import { FindAttendanceForAddContractorAnnouncementDto } from '../attendances/dto/find-attendance-for-add-announcement.dto';
import {
  FindContractorAttendanceDto,
  FindContractorUserTodayAttendanceDto,
} from '../attendances/dto/find-attendance.dto';
import { UpdateAttendanceRoleDefaultDto } from '../attendances/dto/update-attendance-role.dto';
import { UpdateContractorLeaveWorkTimeDto } from '../attendances/dto/update-leave-work-time.dto';
import { ATTENDANCE_NOTE } from '../attendances/enum/attendance-note.enum';
import { Contractor } from '../contractors/entities/contractor.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Team } from '../teams/entities/team.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { User } from '../users/entities/user.entity';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { ContractorAttendanceWithPKSelect } from './constants/contractor-attendance.default-select';
import { ContractorAttendanceWithRelationSelect } from './constants/contractor-attendance.relation-select';
import { ContractorAttendance } from './entities/contractor-attendance.entity';

@Injectable()
export class ContractorAttendancesService {
  constructor(
    @Inject(CONTRACTOR_ATTENDANCES_REPOSITORY)
    private contractorAttendancesRepository: Repository<ContractorAttendance>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(CONTRACTORS_REPOSITORY)
    private contractorsRepository: Repository<Contractor>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
    @Inject(JOB_TITLES_REPOSITORY)
    private jobTitlesRepository: Repository<JobTitle>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
  ) {}
  async findOne(
    findOneOptions: FindOneOptions<ContractorAttendance>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findOne(ContractorAttendance, findOneOptions);
    return this.contractorAttendancesRepository.findOne(findOneOptions);
  }
  async createContractorAttendance(
    params: CreateContractorAttendanceDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendance> {
    const [user, contractor, jobTitle, team, tongPlace] = await Promise.all([
      findUser(params.userUUID, this.usersRepository, queryRunner),
      findContractor(
        params.body.contractorUUID,
        this.contractorsRepository,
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
    ]);
    const targetDay = moment
      .tz(params.body.attendanceTime, tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const targetDayUTC = moment(params.body.attendanceTime)
      .startOf('day')
      .toDate();

    if (queryRunner) {
      const contractorAttendance =
        queryRunner.manager.create(ContractorAttendance);
      Object.entries(params.body).forEach(([key, value]) => {
        if (
          key.includes('UUID') ||
          key === 'isAttendanceApprovedForceTrue' ||
          key === 'deletedAt'
        )
          return;
        contractorAttendance[key] = value;
      });
      contractorAttendance.attendanceDateLocal = targetDay;
      contractorAttendance.attendanceDateUTC = targetDayUTC;
      contractorAttendance.user = user;
      contractorAttendance.contractor = contractor;
      contractorAttendance.jobTitle = jobTitle;
      contractorAttendance.team = team;
      contractorAttendance.tongPlace = tongPlace;
      contractorAttendance.timeZone = tongPlace.timeZoneLocale;
      await queryRunner.manager.save(
        ContractorAttendance,
        contractorAttendance,
      );
      delete contractorAttendance.jobTitle;
      delete contractorAttendance.team;
      return contractorAttendance;
    } else {
      const contractorAttendance =
        this.contractorAttendancesRepository.create();
      Object.entries(params.body).forEach(([key, value]) => {
        if (
          key.includes('UUID') ||
          key === 'isAttendanceApprovedForceTrue' ||
          key === 'deletedAt'
        )
          return;
        contractorAttendance[key] = value;
      });
      contractorAttendance.attendanceDateLocal = targetDay;
      contractorAttendance.attendanceDateUTC = targetDayUTC;
      contractorAttendance.user = user;
      contractorAttendance.contractor = contractor;
      contractorAttendance.jobTitle = jobTitle;
      contractorAttendance.team = team;
      contractorAttendance.tongPlace = tongPlace;
      contractorAttendance.timeZone = tongPlace.timeZoneLocale;
      await contractorAttendance.save();
      delete contractorAttendance.jobTitle;
      delete contractorAttendance.team;
      return contractorAttendance;
    }
  }

  async findContractorAttendance(
    params: FindContractorAttendanceDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendance[]> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = value;
        } else if (key === 'contractorUUID') {
          where['contractor'] = value;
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
    const findOption: FindManyOptions<ContractorAttendance> = {
      select: ContractorAttendanceWithPKSelect,
      where,
      relations: {
        team: true,
        jobTitle: true,
        user: {
          profile: true,
        },
        contractor: true,
      },
    };
    let contractorAttendanceList: ContractorAttendance[];
    if (queryRunner) {
      contractorAttendanceList =
        await queryRunner.manager.find<ContractorAttendance>(
          ContractorAttendance,
          findOption,
        );
    } else {
      contractorAttendanceList =
        await this.contractorAttendancesRepository.find(findOption);
    }
    return contractorAttendanceList;
  }

  async findOneContractorAttendance(
    params: FindContractorAttendanceDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendance> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'userUUID') {
          where['user'] = value;
        } else if (key === 'contractorUUID') {
          where['contractor'] = value;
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
    const findOneOption: FindOneOptions<ContractorAttendance> = {
      select: ContractorAttendanceWithPKSelect,
      where,
    };
    let contractorAttendance: ContractorAttendance;
    if (queryRunner) {
      contractorAttendance =
        await queryRunner.manager.findOne<ContractorAttendance>(
          ContractorAttendance,
          findOneOption,
        );
    } else {
      contractorAttendance = await this.contractorAttendancesRepository.findOne(
        findOneOption,
      );
    }
    return contractorAttendance;
  }

  async findOneContractorAttendanceForConfirmDocument(
    params: {
      userUUID: string;
      attendanceApproved: boolean;
      contractorUUID: string;
      tongPlaceUUID: string;
      targetDay: Date;
    },
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<ContractorAttendance> = {
      select: ContractorAttendanceWithRelationSelect,
      where: {
        user: Equal(params.userUUID),
        attendanceApproved: Equal(params.attendanceApproved),
        contractor: Equal(params.contractorUUID),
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

  async findLatestContractorAttendance(
    params: FindContractorAttendanceDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendance> {
    const findOneOption: FindOneOptions<ContractorAttendance> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: ContractorAttendanceWithRelationSelect,
      where: {
        user: Equal(params.userUUID),
        contractor: Equal(params.contractorUUID),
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
      const latestContractorAttendance = await queryRunner.manager.findOne(
        ContractorAttendance,
        findOneOption,
      );
      return latestContractorAttendance;
    } else {
      const latestContractorAttendance =
        await this.contractorAttendancesRepository.findOne(findOneOption);
      return latestContractorAttendance;
    }
  }

  async findLatestContractorAttendanceNotTargetDay(
    params: FindContractorAttendanceDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendance> {
    if (!params.targetDay && !params.targetDayUTC) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} findLatestContractorAttendanceNotTargetDay need targetDay params.`,
      });
    }
    const where = {
      user: Equal(params.userUUID),
      contractor: Equal(params.contractorUUID),
    };
    if (params.targetDay) {
      Object.assign(where, { attendanceDateLocal: Not(params.targetDay) });
    }
    if (params.targetDayUTC) {
      Object.assign(where, { attendanceDateUTC: Not(params.targetDayUTC) });
    }
    const findOneOption: FindOneOptions<ContractorAttendance> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: ContractorAttendanceWithRelationSelect,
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
      const latestContractorAttendance = await queryRunner.manager.findOne(
        ContractorAttendance,
        findOneOption,
      );
      return latestContractorAttendance;
    } else {
      const latestContractorAttendance =
        await this.contractorAttendancesRepository.findOne(findOneOption);
      return latestContractorAttendance;
    }
  }

  async findBeforeContractorAttendanceByTargetDay(
    params: FindContractorAttendanceDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendance> {
    if (!params.targetDay) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} findBeforeContractorAttendanceByTargetDay need targetDay params.`,
      });
    }
    const findOneOption: FindOneOptions<ContractorAttendance> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: ContractorAttendanceWithPKSelect,
      where: {
        user: Equal(params.userUUID),
        tongPlace: Equal(params.tongPlaceUUID),
        contractor: Equal(params.contractorUUID),
        attendanceDateLocal: LessThan(params.targetDay),
        attendanceApproved: true,
      },
      order: {
        attendanceTime: 'DESC',
      },
    };
    if (queryRunner) {
      const latestContractorAttendance = await queryRunner.manager.findOne(
        ContractorAttendance,
        findOneOption,
      );
      return latestContractorAttendance;
    } else {
      const latestContractorAttendance =
        await this.contractorAttendancesRepository.findOne(findOneOption);
      return latestContractorAttendance;
    }
  }

  async findFirstContractorAttendance(
    params: FindContractorAttendanceDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendance> {
    const findOneOption: FindOneOptions<ContractorAttendance> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: ContractorAttendanceWithRelationSelect,
      where: {
        user: Equal(params.userUUID),
        contractor: Equal(params.contractorUUID),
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
      const latestContractorAttendance = await queryRunner.manager.findOne(
        ContractorAttendance,
        findOneOption,
      );
      return latestContractorAttendance;
    } else {
      const latestContractorAttendance =
        await this.contractorAttendancesRepository.findOne(findOneOption);
      return latestContractorAttendance;
    }
  }
  async rejectContractorAttendanceApprove(
    updateContractorAttendance: ContractorAttendance,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendance> {
    if (queryRunner) {
      return await queryRunner.manager.remove(
        ContractorAttendance,
        updateContractorAttendance,
      );
    }
    return await this.contractorAttendancesRepository.remove(
      updateContractorAttendance,
    );
  }
  async updateContractorAttendanceApprove(
    updateContractorAttendance: ContractorAttendance,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendance> {
    updateContractorAttendance.attendanceApproved = true;
    if (queryRunner) {
      await queryRunner.manager.update(
        ContractorAttendance,
        { uuid: updateContractorAttendance.uuid },
        { attendanceApproved: true },
      );
      return updateContractorAttendance;
    } else {
      await this.contractorAttendancesRepository.update(
        { uuid: updateContractorAttendance.uuid },
        { attendanceApproved: true },
      );
      return updateContractorAttendance;
    }
  }

  async updateContractorAttendanceApproveList(
    contractorAttendanceUUIDList: string[],
    queryRunner?: QueryRunner,
  ): Promise<number> {
    if (queryRunner) {
      const updateResult = await queryRunner.manager.update(
        ContractorAttendance,
        { uuid: In(contractorAttendanceUUIDList) },
        { attendanceApproved: true },
      );
      return updateResult.affected;
    } else {
      const updateResult = await this.contractorAttendancesRepository.update(
        { uuid: In(contractorAttendanceUUIDList) },
        { attendanceApproved: true },
      );
      return updateResult.affected;
    }
  }

  async updateContractorAttendanceRole(
    updateContractorAttendance: ContractorAttendance,
    updateParams: UpdateAttendanceRoleDefaultDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendance> {
    Object.entries(updateParams).forEach(([key, value]) => {
      updateContractorAttendance[key] = value;
    });
    if (queryRunner) {
      await queryRunner.manager.update(
        ContractorAttendance,
        { uuid: updateContractorAttendance.uuid },
        updateParams,
      );
      return updateContractorAttendance;
    } else {
      await this.contractorAttendancesRepository.update(
        { uuid: updateContractorAttendance.uuid },
        updateParams,
      );
      return updateContractorAttendance;
    }
  }

  async updateLeaveWorkTime(
    params: UpdateContractorLeaveWorkTimeDto,
    queryRunner?: QueryRunner,
  ) {
    const findLatestContractorAttendanceParams =
      new FindContractorAttendanceDto({
        userUUID: params.userUUID,
        contractorUUID: params.body.contractorUUID,
        tongPlaceUUID: params.body.tongPlaceUUID,
      });
    const latestContractorAttendance =
      await this.findLatestContractorAttendance(
        findLatestContractorAttendanceParams,
        false,
        queryRunner,
      );
    if (!latestContractorAttendance) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor attendance.`,
      });
    }
    if (latestContractorAttendance.leaveWorkTime !== null) {
      return latestContractorAttendance;
    }
    if (latestContractorAttendance.attendanceApproved === true) {
      const leaveWorkDateUTC = moment(params.body.leaveWorkTime)
        .startOf('day')
        .toDate();
      latestContractorAttendance.leaveWorkTime = params.body.leaveWorkTime;
      latestContractorAttendance.leaveWorkDateUTC = leaveWorkDateUTC;
      latestContractorAttendance.note = params.body.note;
      if (queryRunner) {
        await queryRunner.manager.update(
          ContractorAttendance,
          { uuid: latestContractorAttendance.uuid },
          latestContractorAttendance,
        );
        return latestContractorAttendance;
      } else {
        await this.contractorAttendancesRepository.update(
          { uuid: latestContractorAttendance.uuid },
          latestContractorAttendance,
        );
        return latestContractorAttendance;
      }
    } else {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} attendance approval is needed.`,
      });
    }
  }

  async updateContractorAttendanceNote(
    updateContractorAttendance: ContractorAttendance,
    note: ATTENDANCE_NOTE,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendance> {
    updateContractorAttendance.note = note;
    if (queryRunner) {
      await queryRunner.manager.update(
        ContractorAttendance,
        { uuid: updateContractorAttendance.uuid },
        { note: note },
      );
      return updateContractorAttendance;
    } else {
      await this.contractorAttendancesRepository.update(
        { uuid: updateContractorAttendance.uuid },
        { note: note },
      );
      return updateContractorAttendance;
    }
  }

  async removeContractorAttendance(
    removeContractorAttendance: ContractorAttendance,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const removedContractorAttendance = await queryRunner.manager.remove(
        ContractorAttendance,
        removeContractorAttendance,
      );
      return removedContractorAttendance;
    } else {
      const removedContractorAttendance =
        await this.contractorAttendancesRepository.remove(
          removeContractorAttendance,
        );
      return removedContractorAttendance;
    }
  }

  /**
   * 호출 시점(당일)UTC 0 필드로 시공사 출근자 리스트 조회.(조인없이)
   * @param params
   * @param queryRunner
   */
  async findTodayAttendancesWithOutRelation(
    params: FindAttendanceForAddContractorAnnouncementDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneContractorOption: FindOneOptions<Contractor> = {
      where: {
        uuid: params.contractorUUID,
      },
    };
    if (queryRunner) {
      const contractor = await queryRunner.manager.findOne(
        Contractor,
        findOneContractorOption,
      );
      if (!contractor)
        throw new InternalServerErrorException({
          message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} not found contractor. something was wrong`,
        });
      const attendanceDateLocal = moment
        .tz(new Date(), contractor.timeZoneLocale)
        .startOf('day')
        .toDate();
      const attendanceDateLocalEnd = moment
        .tz(attendanceDateLocal, contractor.timeZoneLocale)
        .endOf('day')
        .toDate();
      const findManyOption: FindManyOptions<ContractorAttendance> = {
        select: ContractorAttendanceWithPKSelect,
        where: {
          contractor: Equal(params.contractorUUID),
          attendanceDateLocal: Between(
            attendanceDateLocal,
            attendanceDateLocalEnd,
          ),
          user: In(params.targetUserUUIDList),
        },
      };
      const attendances = await queryRunner.manager.find(
        ContractorAttendance,
        findManyOption,
      );
      return attendances;
    }
    const contractor = await this.contractorsRepository.findOne(
      findOneContractorOption,
    );
    if (!contractor)
      throw new InternalServerErrorException({
        message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} not found contractor. something was wrong`,
      });

    const attendanceDateLocal = moment
      .tz(new Date(), contractor.timeZoneLocale)
      .startOf('day')
      .toDate();
    const attendanceDateLocalEnd = moment
      .tz(attendanceDateLocal, contractor.timeZoneLocale)
      .endOf('day')
      .toDate();
    const findManyOption: FindManyOptions<ContractorAttendance> = {
      select: ContractorAttendanceWithPKSelect,
      where: {
        contractor: Equal(params.contractorUUID),
        attendanceDateLocal: Between(
          attendanceDateLocal,
          attendanceDateLocalEnd,
        ),
        user: In(params.targetUserUUIDList),
      },
    };
    const attendances = await this.contractorAttendancesRepository.find(
      findManyOption,
    );
    return attendances;
  }

  /**
   * 시공사가 호출 시점(당일)UTC 0 필드로 특정 유저 시공사 출근 리스트 조회.
   * @param params
   * @param queryRunner
   */
  async findTodayAttendances(
    params: FindContractorUserTodayAttendanceDto,
    queryRunner?: QueryRunner,
  ) {
    const { contractor, userUUID } = params;

    const attendanceDateLocal = moment
      .tz(new Date(), contractor.timeZoneLocale)
      .startOf('day')
      .toDate();
    const attendanceDateLocalEnd = moment
      .tz(attendanceDateLocal, contractor.timeZoneLocale)
      .endOf('day')
      .toDate();
    const findManyOption: FindManyOptions<ContractorAttendance> = {
      select: ContractorAttendanceWithPKSelect,
      where: {
        contractor: Equal(contractor.uuid),
        attendanceTime: Between(attendanceDateLocal, attendanceDateLocalEnd),
        user: Equal(userUUID),
      },
      relations: {
        team: true,
        jobTitle: true,
        user: {
          profile: true,
        },
        contractor: true,
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.find(
        ContractorAttendance,
        findManyOption,
      );
    }
    return await this.contractorAttendancesRepository.find(findManyOption);
  }

  /**
   * 2024-08-29
   * TBM 확인자, 미확인자 리스트 생성 로직 수정에 따라 생성된 함수.
   * 호출 시점(당일)UTC 0 필드로 시공사 출근자 리스트 조회.(조인없고 대상자 특정 안하고)
   * @param params
   * @param queryRunner
   */
  async findTodayAttendancesWithOutRelationAndTargetUser(
    params: {
      contractorUUID: string;
      tongPlace: TongPlace;
      onlyCommonMember: boolean;
      includeAll: boolean;
    },
    queryRunner?: QueryRunner,
  ) {
    const findOneContractorOption: FindOneOptions<Contractor> = {
      where: {
        uuid: params.contractorUUID,
      },
    };
    const attendanceDateLocal = moment
      .tz(new Date(), params.tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const findManyOption: FindManyOptions<ContractorAttendance> = {
      select: ContractorAttendanceWithPKSelect,
      where: {
        contractor: Equal(params.contractorUUID),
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
    if (!params.includeAll) {
      findManyOption.where['role'] = params.onlyCommonMember
        ? Equal(USER_TYPE.COMMON_MEMBER)
        : Not(Equal(USER_TYPE.COMMON_MEMBER));
    }
    if (queryRunner) {
      const contractor = await queryRunner.manager.findOne(
        Contractor,
        findOneContractorOption,
      );
      if (!contractor)
        throw new InternalServerErrorException({
          message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} not found contractor. something was wrong`,
        });

      const attendances = await queryRunner.manager.find(
        ContractorAttendance,
        findManyOption,
      );
      return attendances;
    }
    const contractor = await this.contractorsRepository.findOne(
      findOneContractorOption,
    );
    if (!contractor)
      throw new InternalServerErrorException({
        message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} not found contractor. something was wrong`,
      });
    const attendances = await this.contractorAttendancesRepository.find(
      findManyOption,
    );
    return attendances;
  }
}
