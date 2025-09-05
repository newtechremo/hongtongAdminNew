import {
  PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
} from './../../constants/ProvideConstants';
import { Inject, Injectable } from '@nestjs/common';
import {
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  TEAMS_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyAttendanceInfo } from './entities/partner-company-attendance-info.entity';
import { User } from '../users/entities/user.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import {
  FindManyOptions,
  FindOneOptions,
  FindOperator,
  In,
  QueryRunner,
  Repository,
} from 'typeorm';
import { CreatePartnerCompanyAttendanceInfoDto } from '../attendances/dto/create-attendance-info.dto';
import { Team } from '../teams/entities/team.entity';
import { FindPartnerCompanyAttendanceInfoDto } from '../attendances/dto/find-attendance-info.dto';
import { PartnerCompanyAttendanceInfoWithTeamAndJobTitleSelect } from './constants/partner-company-attendance-info.relation-select';
import { findJobTitle } from '../../utils/findRelations/find-job-title';
import { findTeam } from '../../utils/findRelations/find-team';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  UpdateAttendanceInfoDefaultDto,
  UpdatePartnerCompanyAttendanceInfoDto,
} from '../attendances/dto/update-attendance-info.dto';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendancesService } from '../partner-company-attendances/partner-company-attendances.service';
import { FindPartnerCompanyAttendanceDto } from '../attendances/dto/find-attendance.dto';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';

@Injectable()
export class PartnerCompanyAttendanceInfosService {
  constructor(
    @Inject(PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY)
    private partnerCompanyAttendanceInfosRepository: Repository<PartnerCompanyAttendanceInfo>,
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

  async createPartnerCompanyAttendanceInfo(
    params: CreatePartnerCompanyAttendanceInfoDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendanceInfo> {
    const [jobTitle, team] = await Promise.all([
      findJobTitle(params.jobTitleUUID, this.jobTitlesRepository, queryRunner),
      findTeam(params.teamUUID, this.teamsRepository, queryRunner),
    ]);
    if (queryRunner) {
      const partnerCompanyAttendanceInfo = queryRunner.manager.create(
        PartnerCompanyAttendanceInfo,
      );
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        partnerCompanyAttendanceInfo[key] = value;
      });
      partnerCompanyAttendanceInfo.userUUID = params.userUUID;
      partnerCompanyAttendanceInfo.partnerCompanyUUID =
        params.partnerCompanyUUID;
      partnerCompanyAttendanceInfo.jobTitle = jobTitle;
      partnerCompanyAttendanceInfo.team = team;
      partnerCompanyAttendanceInfo.tongPlaceUUID = params.tongPlaceUUID;
      await queryRunner.manager.save(
        PartnerCompanyAttendanceInfo,
        partnerCompanyAttendanceInfo,
      );
      return partnerCompanyAttendanceInfo;
    } else {
      const partnerCompanyAttendanceInfo =
        this.partnerCompanyAttendanceInfosRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        partnerCompanyAttendanceInfo[key] = value;
      });
      partnerCompanyAttendanceInfo.userUUID = params.userUUID;
      partnerCompanyAttendanceInfo.partnerCompanyUUID =
        params.partnerCompanyUUID;
      partnerCompanyAttendanceInfo.jobTitle = jobTitle;
      partnerCompanyAttendanceInfo.team = team;
      partnerCompanyAttendanceInfo.tongPlaceUUID = params.tongPlaceUUID;
      await partnerCompanyAttendanceInfo.save();
      return partnerCompanyAttendanceInfo;
    }
  }

  async findOnePartnerCompanyAttendanceInfo(
    params: FindPartnerCompanyAttendanceInfoDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendanceInfo> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        where[key] = value;
      }
    });
    const findOneOption: FindOneOptions<PartnerCompanyAttendanceInfo> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: PartnerCompanyAttendanceInfoWithTeamAndJobTitleSelect,
      where,
      relations: {
        team: true,
        jobTitle: true,
      },
    };
    let partnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo;
    if (queryRunner) {
      partnerCompanyAttendanceInfo =
        await queryRunner.manager.findOne<PartnerCompanyAttendanceInfo>(
          PartnerCompanyAttendanceInfo,
          findOneOption,
        );
    } else {
      partnerCompanyAttendanceInfo =
        await this.partnerCompanyAttendanceInfosRepository.findOne(
          findOneOption,
        );
    }
    return partnerCompanyAttendanceInfo;
  }
  async rejectPartnerCompanyAttendanceInfoApprove(
    updatePartnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo,
    updatePartnerCompanyAttendance: PartnerCompanyAttendance,
    partnerCompanyAttendancesService: PartnerCompanyAttendancesService,
    tongPlaceAttendancesService: TongPlaceAttendancesService,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendanceInfo> {
    const findBeforePartnerCompanyAttendanceDto =
      new FindPartnerCompanyAttendanceDto({
        userUUID: (updatePartnerCompanyAttendance.user as User).uuid,
        tongPlaceUUID: updatePartnerCompanyAttendance.tongPlace.toString(),
        partnerCompanyUUID: (
          updatePartnerCompanyAttendance.partnerCompany as PartnerCompany
        ).uuid,
        targetDay: updatePartnerCompanyAttendance.attendanceDateLocal,
      });
    if (queryRunner) {
      if (updatePartnerCompanyAttendanceInfo.isFirstAttendance)
        return await queryRunner.manager.remove(
          PartnerCompanyAttendanceInfo,
          updatePartnerCompanyAttendanceInfo,
        );
      const beforeAttendance =
        await partnerCompanyAttendancesService.findBeforePartnerCompanyAttendanceByTargetDay(
          findBeforePartnerCompanyAttendanceDto,
          false,
          queryRunner,
        );
      if (!beforeAttendance) return updatePartnerCompanyAttendanceInfo;
      updatePartnerCompanyAttendanceInfo.lastAttendanceTime =
        beforeAttendance.attendanceTime;
      updatePartnerCompanyAttendanceInfo.attendanceApproved =
        beforeAttendance.attendanceApproved;
      updatePartnerCompanyAttendanceInfo.isFirstAttendance =
        beforeAttendance.isFirstAttendance;
      updatePartnerCompanyAttendanceInfo.role = beforeAttendance.role;
      await queryRunner.manager.save(
        PartnerCompanyAttendanceInfo,
        updatePartnerCompanyAttendanceInfo,
      );
      return updatePartnerCompanyAttendanceInfo;
    }
    if (updatePartnerCompanyAttendanceInfo.isFirstAttendance)
      return await this.partnerCompanyAttendanceInfosRepository.remove(
        updatePartnerCompanyAttendanceInfo,
      );
    const beforeAttendance =
      await partnerCompanyAttendancesService.findBeforePartnerCompanyAttendanceByTargetDay(
        findBeforePartnerCompanyAttendanceDto,
        false,
        queryRunner,
      );
    if (!beforeAttendance) return updatePartnerCompanyAttendanceInfo;
    updatePartnerCompanyAttendanceInfo.lastAttendanceTime =
      beforeAttendance.attendanceTime;
    updatePartnerCompanyAttendanceInfo.attendanceApproved =
      beforeAttendance.attendanceApproved;
    updatePartnerCompanyAttendanceInfo.isFirstAttendance =
      beforeAttendance.isFirstAttendance;
    updatePartnerCompanyAttendanceInfo.role = beforeAttendance.role;
    await this.partnerCompanyAttendanceInfosRepository.save(
      updatePartnerCompanyAttendanceInfo,
    );
    return updatePartnerCompanyAttendanceInfo;
  }
  async updatePartnerCompanyAttendanceInfoApprove(
    updatePartnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendanceInfo> {
    updatePartnerCompanyAttendanceInfo.attendanceApproved = true;
    if (queryRunner) {
      await queryRunner.manager.update(
        PartnerCompanyAttendanceInfo,
        { uuid: updatePartnerCompanyAttendanceInfo.uuid },
        { attendanceApproved: true },
      );
    } else {
      await this.partnerCompanyAttendanceInfosRepository.update(
        { uuid: updatePartnerCompanyAttendanceInfo.uuid },
        { attendanceApproved: true },
      );
    }
    return updatePartnerCompanyAttendanceInfo;
  }

  async updatePartnerCompanyAttendanceInfoApproveList(
    partnerCompanyAttendanceInfoUUIDList: string[],
    queryRunner?: QueryRunner,
  ): Promise<number> {
    if (queryRunner) {
      const updateResult = await queryRunner.manager.update(
        PartnerCompanyAttendanceInfo,
        { uuid: In(partnerCompanyAttendanceInfoUUIDList) },
        { attendanceApproved: true },
      );
      return updateResult.affected;
    } else {
      const updateResult =
        await this.partnerCompanyAttendanceInfosRepository.update(
          { uuid: In(partnerCompanyAttendanceInfoUUIDList) },

          { attendanceApproved: true },
        );
      return updateResult.affected;
    }
  }

  async updatePartnerCompanyAttendanceInfoRole(
    updatePartnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo,
    updateParams: UpdatePartnerCompanyAttendanceInfoDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendanceInfo> {
    Object.entries(updateParams).forEach(([key, value]) => {
      updatePartnerCompanyAttendanceInfo[key] = value;
    });
    if (queryRunner) {
      await queryRunner.manager.update(
        PartnerCompanyAttendanceInfo,
        { uuid: updatePartnerCompanyAttendanceInfo.uuid },
        updateParams,
      );
    } else {
      await this.partnerCompanyAttendanceInfosRepository.update(
        { uuid: updatePartnerCompanyAttendanceInfo.uuid },
        updateParams,
      );
    }
    return updatePartnerCompanyAttendanceInfo;
  }

  async updatePartnerCompanyAttendanceInfo(
    updatePartnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo,
    params: UpdateAttendanceInfoDefaultDto,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendanceInfo> {
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'deletedAt') return;
      if (value !== undefined) {
        if (key.includes('UUID') || key === 'deletedAt') return;
        updatePartnerCompanyAttendanceInfo[key] = value;
      }
    });
    if (params.teamUUID) {
      const team = await findTeam(
        params.teamUUID,
        this.teamsRepository,
        queryRunner,
      );
      updatePartnerCompanyAttendanceInfo.team = team;
    }
    if (params.jobTitleUUID) {
      const jobTitle = await findJobTitle(
        params.jobTitleUUID,
        this.jobTitlesRepository,
        queryRunner,
      );
      updatePartnerCompanyAttendanceInfo.jobTitle = jobTitle;
    }

    if (queryRunner) {
      await queryRunner.manager.update(
        PartnerCompanyAttendanceInfo,
        { uuid: updatePartnerCompanyAttendanceInfo.uuid },
        updatePartnerCompanyAttendanceInfo,
      );
    } else {
      await this.partnerCompanyAttendanceInfosRepository.update(
        { uuid: updatePartnerCompanyAttendanceInfo.uuid },
        updatePartnerCompanyAttendanceInfo,
      );
    }
    return updatePartnerCompanyAttendanceInfo;
  }

  async recoverPartnerCompanyAttendanceInfo(
    partnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo,
    queryRunner?: QueryRunner,
  ) {
    let recoverPartnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo;
    if (queryRunner) {
      recoverPartnerCompanyAttendanceInfo = await queryRunner.manager.recover(
        PartnerCompanyAttendanceInfo,
        partnerCompanyAttendanceInfo,
      );
    } else {
      recoverPartnerCompanyAttendanceInfo =
        await this.partnerCompanyAttendanceInfosRepository.recover(
          partnerCompanyAttendanceInfo,
        );
    }
    return recoverPartnerCompanyAttendanceInfo;
  }

  async removePartnerCompanyAttendanceInfo(
    removePartnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const removedPartnerCompanyAttendanceInfo =
        await queryRunner.manager.remove(
          PartnerCompanyAttendanceInfo,
          removePartnerCompanyAttendanceInfo,
        );
      return removedPartnerCompanyAttendanceInfo;
    } else {
      const removedPartnerCompanyAttendanceInfo =
        await this.partnerCompanyAttendanceInfosRepository.remove(
          removePartnerCompanyAttendanceInfo,
        );
      return removedPartnerCompanyAttendanceInfo;
    }
  }

  async findPartnerCompanyAttendanceInfoListWithTongPlaceUUID(
    params: {
      tongPlaceUUID: string;
      partnerCompanyUUID: FindOperator<any>;
      attendanceApproved: boolean;
    },
    userUUIDList: string[],
    queryRunner?: QueryRunner,
  ): Promise<Array<PartnerCompanyAttendanceInfo>> {
    const findManyOption: FindManyOptions<PartnerCompanyAttendanceInfo> = {
      withDeleted: false,
      select: PartnerCompanyAttendanceInfoWithTeamAndJobTitleSelect,
      where: {
        ...params,
        userUUID: In(userUUIDList),
      },
      relations: {
        team: true,
        jobTitle: true,
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.find<PartnerCompanyAttendanceInfo>(
        PartnerCompanyAttendanceInfo,
        findManyOption,
      );
    }
    return await this.partnerCompanyAttendanceInfosRepository.find(
      findManyOption,
    );
  }
}
