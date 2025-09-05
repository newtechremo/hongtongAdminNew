import { Inject, Injectable } from '@nestjs/common';
import {
  CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  JOB_TITLES_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { ContractorAttendanceInfo } from './entities/contractor-attendance-info.entity';
import {
  FindManyOptions,
  FindOneOptions,
  In,
  QueryRunner,
  Repository,
} from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { CreateContractorAttendanceInfoDto } from '../attendances/dto/create-attendance-info.dto';
import { Team } from '../teams/entities/team.entity';
import { FindContractorAttendanceInfoDto } from '../attendances/dto/find-attendance-info.dto';
import { ContractorAttendanceInfoWithTeamAndJobTitleSelect } from './constants/contractor-attendance-info.relation-select';
import { findJobTitle } from '../../utils/findRelations/find-job-title';
import { findTeam } from '../../utils/findRelations/find-team';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  UpdateAttendanceInfoDefaultDto,
  UpdateContractorAttendanceInfoDto,
} from '../attendances/dto/update-attendance-info.dto';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorAttendancesService } from '../contractor-attendances/contractor-attendances.service';
import { FindContractorAttendanceDto } from '../attendances/dto/find-attendance.dto';

@Injectable()
export class ContractorAttendanceInfosService {
  constructor(
    @Inject(CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY)
    private contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>,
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

  async createContractorAttendanceInfo(
    params: CreateContractorAttendanceInfoDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendanceInfo> {
    const [jobTitle, team] = await Promise.all([
      findJobTitle(params.jobTitleUUID, this.jobTitlesRepository, queryRunner),
      findTeam(params.teamUUID, this.teamsRepository, queryRunner),
    ]);
    if (queryRunner) {
      const contractorAttendanceInfo = queryRunner.manager.create(
        ContractorAttendanceInfo,
      );
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        contractorAttendanceInfo[key] = value;
      });
      contractorAttendanceInfo.userUUID = params.userUUID;
      contractorAttendanceInfo.contractorUUID = params.contractorUUID;
      contractorAttendanceInfo.jobTitle = jobTitle;
      contractorAttendanceInfo.team = team;
      contractorAttendanceInfo.tongPlaceUUID = params.tongPlaceUUID;
      await queryRunner.manager.save(
        ContractorAttendanceInfo,
        contractorAttendanceInfo,
      );
      return contractorAttendanceInfo;
    } else {
      const contractorAttendanceInfo =
        this.contractorAttendanceInfosRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        contractorAttendanceInfo[key] = value;
      });
      contractorAttendanceInfo.userUUID = params.userUUID;
      contractorAttendanceInfo.contractorUUID = params.contractorUUID;
      contractorAttendanceInfo.jobTitle = jobTitle;
      contractorAttendanceInfo.team = team;
      contractorAttendanceInfo.tongPlaceUUID = params.tongPlaceUUID;
      await contractorAttendanceInfo.save();
      return contractorAttendanceInfo;
    }
  }

  async findOneContractorAttendanceInfo(
    params: FindContractorAttendanceInfoDto,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendanceInfo> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        where[key] = value;
      }
    });
    const findOneOption: FindOneOptions<ContractorAttendanceInfo> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: ContractorAttendanceInfoWithTeamAndJobTitleSelect,
      where,
      relations: {
        team: true,
        jobTitle: true,
      },
    };
    let contractorAttendanceInfo: ContractorAttendanceInfo;
    if (queryRunner) {
      contractorAttendanceInfo =
        await queryRunner.manager.findOne<ContractorAttendanceInfo>(
          ContractorAttendanceInfo,
          findOneOption,
        );
    } else {
      contractorAttendanceInfo =
        await this.contractorAttendanceInfosRepository.findOne(findOneOption);
    }
    return contractorAttendanceInfo;
  }

  async findContractorAttendanceInfoListWithTongPlaceUUID(
    params: {
      attendanceApproved?: boolean;
      contractorUUID: string;
      tongPlaceUUID: string;
    },
    userUUIDList: string[],
    queryRunner?: QueryRunner,
  ): Promise<Array<ContractorAttendanceInfo>> {
    const findManyOption: FindManyOptions<ContractorAttendanceInfo> = {
      withDeleted: false,
      select: ContractorAttendanceInfoWithTeamAndJobTitleSelect,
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
      return await queryRunner.manager.find<ContractorAttendanceInfo>(
        ContractorAttendanceInfo,
        findManyOption,
      );
    }
    return await this.contractorAttendanceInfosRepository.find(findManyOption);
  }
  async rejectContractorAttendanceInfoApprove(
    updateContractorAttendanceInfo: ContractorAttendanceInfo,
    updateContractorAttendance: ContractorAttendance,
    contractorAttendancesService: ContractorAttendancesService,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendanceInfo> {
    const findBeforeContractorAttendanceDto = new FindContractorAttendanceDto({
      userUUID: (updateContractorAttendance.user as User).uuid,
      tongPlaceUUID: updateContractorAttendance.tongPlace.toString(),
      contractorUUID: (updateContractorAttendance.contractor as Contractor)
        .uuid,
      targetDay: updateContractorAttendance.attendanceDateLocal,
    });
    if (queryRunner) {
      if (updateContractorAttendanceInfo.isFirstAttendance)
        return await queryRunner.manager.remove(
          ContractorAttendanceInfo,
          updateContractorAttendanceInfo,
        );
      const beforeAttendance =
        await contractorAttendancesService.findBeforeContractorAttendanceByTargetDay(
          findBeforeContractorAttendanceDto,
          false,
          queryRunner,
        );
      if (!beforeAttendance) return null;
      updateContractorAttendanceInfo.lastAttendanceTime =
        beforeAttendance.attendanceTime;
      updateContractorAttendanceInfo.attendanceApproved =
        beforeAttendance.attendanceApproved;
      updateContractorAttendanceInfo.isFirstAttendance =
        beforeAttendance.isFirstAttendance;
      updateContractorAttendanceInfo.role = beforeAttendance.role;

      await queryRunner.manager.save(
        ContractorAttendanceInfo,
        updateContractorAttendanceInfo,
      );
      return updateContractorAttendanceInfo;
    }
    if (updateContractorAttendanceInfo.isFirstAttendance)
      return await this.contractorAttendanceInfosRepository.remove(
        updateContractorAttendanceInfo,
      );
    const beforeAttendance =
      await contractorAttendancesService.findBeforeContractorAttendanceByTargetDay(
        findBeforeContractorAttendanceDto,
        false,
        queryRunner,
      );
    if (!beforeAttendance) return null;
    updateContractorAttendanceInfo.lastAttendanceTime =
      beforeAttendance.attendanceTime;
    updateContractorAttendanceInfo.attendanceApproved =
      beforeAttendance.attendanceApproved;
    updateContractorAttendanceInfo.isFirstAttendance =
      beforeAttendance.isFirstAttendance;
    updateContractorAttendanceInfo.role = beforeAttendance.role;
    await this.contractorAttendanceInfosRepository.save(
      updateContractorAttendanceInfo,
    );
    return updateContractorAttendanceInfo;
  }
  async updateContractorAttendanceInfoApprove(
    updateContractorAttendanceInfo: ContractorAttendanceInfo,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendanceInfo> {
    updateContractorAttendanceInfo.attendanceApproved = true;
    if (queryRunner) {
      await queryRunner.manager.update(
        ContractorAttendanceInfo,
        { uuid: updateContractorAttendanceInfo.uuid },
        { attendanceApproved: true },
      );
    } else {
      await this.contractorAttendanceInfosRepository.update(
        { uuid: updateContractorAttendanceInfo.uuid },
        { attendanceApproved: true },
      );
    }
    return updateContractorAttendanceInfo;
  }

  async updateContractorAttendanceInfoApproveList(
    contractorAttendanceInfoUUIDList: string[],
    queryRunner?: QueryRunner,
  ): Promise<number> {
    if (queryRunner) {
      const updateResult = await queryRunner.manager.update(
        ContractorAttendanceInfo,
        { uuid: In(contractorAttendanceInfoUUIDList) },
        { attendanceApproved: true },
      );
      return updateResult.affected;
    } else {
      const updateResult =
        await this.contractorAttendanceInfosRepository.update(
          { uuid: In(contractorAttendanceInfoUUIDList) },
          { attendanceApproved: true },
        );
      return updateResult.affected;
    }
  }

  async updateContractorAttendanceInfoRole(
    updateContractorAttendanceInfo: ContractorAttendanceInfo,
    updateParams: UpdateContractorAttendanceInfoDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendanceInfo> {
    Object.entries(updateParams).forEach(([key, value]) => {
      updateContractorAttendanceInfo[key] = value;
    });
    if (queryRunner) {
      await queryRunner.manager.update(
        ContractorAttendanceInfo,
        { uuid: updateContractorAttendanceInfo.uuid },
        updateParams,
      );
    } else {
      await this.contractorAttendanceInfosRepository.update(
        { uuid: updateContractorAttendanceInfo.uuid },
        updateParams,
      );
    }
    return updateContractorAttendanceInfo;
  }

  async updateContractorAttendanceInfo(
    updateContractorAttendanceInfo: ContractorAttendanceInfo,
    params: UpdateAttendanceInfoDefaultDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendanceInfo> {
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'deletedAt') return;
      if (value !== undefined) {
        if (key.includes('UUID') || key === 'deletedAt') return;
        updateContractorAttendanceInfo[key] = value;
      }
    });
    if (params.teamUUID) {
      const team = await findTeam(
        params.teamUUID,
        this.teamsRepository,
        queryRunner,
      );
      updateContractorAttendanceInfo.team = team;
    }
    if (params.jobTitleUUID) {
      const jobTitle = await findJobTitle(
        params.jobTitleUUID,
        this.jobTitlesRepository,
        queryRunner,
      );
      updateContractorAttendanceInfo.jobTitle = jobTitle;
    }

    if (queryRunner) {
      await queryRunner.manager.update(
        ContractorAttendanceInfo,
        { uuid: updateContractorAttendanceInfo.uuid },
        updateContractorAttendanceInfo,
      );
    } else {
      await this.contractorAttendanceInfosRepository.update(
        { uuid: updateContractorAttendanceInfo.uuid },
        updateContractorAttendanceInfo,
      );
    }
    return updateContractorAttendanceInfo;
  }

  async recoverContractorAttendanceInfo(
    contractorAttendanceInfo: ContractorAttendanceInfo,
    queryRunner?: QueryRunner,
  ) {
    let recoverContractorAttendanceInfo: ContractorAttendanceInfo;
    if (queryRunner) {
      recoverContractorAttendanceInfo = await queryRunner.manager.recover(
        ContractorAttendanceInfo,
        contractorAttendanceInfo,
      );
    } else {
      recoverContractorAttendanceInfo =
        await this.contractorAttendanceInfosRepository.recover(
          contractorAttendanceInfo,
        );
    }
    return recoverContractorAttendanceInfo;
  }

  async removeContractorAttendanceInfo(
    removeContractorAttendanceInfo: ContractorAttendanceInfo,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const removedContractorAttendanceInfo = await queryRunner.manager.remove(
        ContractorAttendanceInfo,
        removeContractorAttendanceInfo,
      );
      return removedContractorAttendanceInfo;
    } else {
      const removedContractorAttendanceInfo =
        await this.contractorAttendanceInfosRepository.remove(
          removeContractorAttendanceInfo,
        );
      return removedContractorAttendanceInfo;
    }
  }
}
