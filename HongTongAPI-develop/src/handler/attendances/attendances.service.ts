import { PartnerCompanyAttendanceInfosService } from '../partner-company-attendance-infos/partner-company-attendance-infos.service';
import { Equal, In, QueryRunner } from 'typeorm';
import { TongPlaceAttendanceInfosService } from '../tong-place-attendance-infos/tong-place-attendance-infos.service';
import { ContractorAttendancesService } from '../contractor-attendances/contractor-attendances.service';
import { ContractorAttendanceInfosService } from '../contractor-attendance-infos/contractor-attendance-infos.service';
import { PartnerCompanyAttendancesService } from '../partner-company-attendances/partner-company-attendances.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import {
  CreateContractorAttendanceDto,
  CreatePartnerCompanyAttendanceDto,
  CreateTongPlaceAttendanceDto,
} from './dto/create-attendance.dto';
import {
  CreateContractorAttendanceInfoDto,
  CreatePartnerCompanyAttendanceInfoDto,
  CreateTongPlaceAttendanceInfoDto,
} from './dto/create-attendance-info.dto';
import {
  FindContractorAttendanceInfoDto,
  FindPartnerCompanyAttendanceInfoDto,
  FindTongPlaceAttendanceInfoDto,
} from './dto/find-attendance-info.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import {
  FindContractorAttendanceDto,
  FindPartnerCompanyAttendanceDto,
  FindTongPlaceAttendanceDto,
} from './dto/find-attendance.dto';
import {
  ContractorAttendanceJobItemType,
  PartnerCompanyAttendanceJobItemType,
  TongPlaceAttendanceJobItemType,
} from '../scehdule-queue/attendance.processor';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import {
  UpdateAttendanceRoleDefaultDto,
  UpdateTongPlaceAttendanceRoleDto,
} from './dto/update-attendance-role.dto';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { User } from '../users/entities/user.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import {
  UpdateAttendanceInfoDefaultDto,
  UpdateTongPlaceAttendanceInfoDto,
} from './dto/update-attendance-info.dto';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import {
  FindAttendanceForAddContractorAnnouncementDto,
  FindAttendanceForAddPartnerCompanyAnnouncementDto,
  FindAttendanceForAddTongPlaceAnnouncementDto,
} from './dto/find-attendance-for-add-announcement.dto';
import {
  FindContractorTongPlaceAttendanceForInitConfirmListDto,
  FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto,
  FindTongPlaceAttendanceForInitConfirmListDto,
} from './dto/find-attendance-for-init-confirm-list.dto';
import {
  UpdateAttendanceCountDto,
  UpdateAttendanceCountDtoConstructorParamsType,
  UpdateContractorAttendanceCountDto,
  UpdateContractorAttendanceCountDtoConstructorParamsType,
  UpdatePartnerCompanyAttendanceCountDto,
  UpdatePartnerCompanyAttendanceCountDtoConstructorParamsType,
  UpdateTongPlaceAttendanceCountDto,
  UpdateTongPlaceAttendanceCountDtoConstructorParamsType,
} from '../attendance-counts/dto/update-attendance-counts.dto';
import { ClassConstructor, instanceToPlain } from 'class-transformer';
import { HongTongAttendanceEntity } from '../../base/hongTongBaseEntity';
import { ATTENDANCE_APPROVE_ENUM } from './enum/attendance-approve.enum';
import { differenceInYears } from 'date-fns';
import {
  UpdateOrganizationAttendanceApproveBaseDto,
  UpdatePartnerCompanyAttendanceApproveDto,
} from './dto/update-attendance-approve.dto';
import {
  FindContractorPermissionDto,
  FindPartnerCompanyPermissionDto,
  FindTeamPermissionDto,
  FindTongPlacePermissionDto,
} from '../permissions/dto/find-permission.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { UpsertTongPlacePermissionDto } from '../tong-place-permissions/dto/upsert-tong-place-permission.dto';
import { UpsertTeamPermissionDto } from '../team-permissions/dto/upsert-team-permission.dto';
import { UpsertPartnerCompanyPermissionDto } from '../partner-company-permissions/dto/upsert-partner-company-permission.dto';
import { UpsertContractorPermissionDto } from '../contractor-permissions/dto/upsert-contractor-permission.dto';
import { PermissionsService } from '../permissions/permissions.service';
import { TongPlaceAttendanceCountsService } from '../tong-place-attendance-counts/tong-place-attendance-counts.service';
import { ContractorAttendanceCountsService } from '../contractor-attendance-counts/contractor-attendance-counts.service';
import { PartnerCompanyAttendanceCountsService } from '../partner-company-attendance-counts/partner-company-attendance-counts.service';
import * as moment from 'moment-timezone';
import {
  getContractorUUIDFromContractorAttendanceEntity,
  getPartnerCompanyUUIDFromPartnerCompanyAttendanceEntity,
  getTongPlaceUUIDFromHongTongAttendanceEntity,
  getUserUUIDFromHongTongAttendanceEntity,
} from '../../utils/UUIDUtils';
import { Profile } from '../profiles/entities/profile.entity';
import { ManageContractorPermissionBodyDto } from '../contractor-permissions/dto/manage-contractor-permission.dto';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { FindContractorPermissionParamsDto } from '../contractor-permissions/dto/find-contractor-permission.dto';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { ManagePartnerCompanyPermissionBodyDto } from '../partner-company-permissions/dto/manage-partner-company-permission.dto';
import { FindPartnerCompanyPermissionParamsDto } from '../partner-company-permissions/dto/find-partner-company-permission.dto';

/**
 * attendance 는 바로 create
 * attendanceInfo 의 경우
 *  1. attendanceInfo 있음. deletedAt이 있을 때 -> recover + update(role, firstAttendanceTime 수정)
 *  2. attendanceInfo 있음. attendanceApproved: false -> firstAttendanceTime 은 현재 날짜로
 *  3. attendanceInfo 없음. -> create
 */
@Injectable()
export class AttendancesService {
  constructor(
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly tongPlaceAttendanceInfosService: TongPlaceAttendanceInfosService,
    private readonly contractorAttendancesService: ContractorAttendancesService,
    private readonly contractorAttendanceInfosService: ContractorAttendanceInfosService,
    private readonly partnerCompanyAttendancesService: PartnerCompanyAttendancesService,
    private readonly partnerCompanyAttendanceInfosService: PartnerCompanyAttendanceInfosService,
  ) {}

  attendanceInfoIsFirstAttendance(isFirstAttendance: boolean) {
    if (isFirstAttendance) return true;
    else return false;
  }

  async contractorAttendanceAndAttendanceInfo(
    params: CreateContractorAttendanceDto,
    queryRunner: QueryRunner,
  ) {
    // contractor attendance
    const contractorAttendance =
      await this.contractorAttendancesService.createContractorAttendance(
        params,
        queryRunner,
      );
    // find contractor attendance info
    const findParams = new FindContractorAttendanceInfoDto({
      userUUID: params.userUUID,
      contractorUUID: params.body.contractorUUID,
      tongPlaceUUID: params.body.tongPlaceUUID,
    });
    const findContractorAttendanceInfo =
      await this.contractorAttendanceInfosService.findOneContractorAttendanceInfo(
        findParams,
        true,
        queryRunner,
      );
    let contractorAttendanceInfo: ContractorAttendanceInfo;
    if (findContractorAttendanceInfo) {
      if (findContractorAttendanceInfo.deletedAt) {
        const recoveredContractorAttendanceInfo =
          await this.contractorAttendanceInfosService.recoverContractorAttendanceInfo(
            findContractorAttendanceInfo,
            queryRunner,
          );
        contractorAttendanceInfo =
          await this.contractorAttendanceInfosService.updateContractorAttendanceInfo(
            recoveredContractorAttendanceInfo,
            new UpdateAttendanceInfoDefaultDto({
              ...params.body,
              firstAttendanceTime: params.body.attendanceTime,
              lastAttendanceTime: params.body.attendanceTime,
              role: params.body.role
                ? params.body.role
                : USER_TYPE.COMMON_MEMBER,
            }),
            queryRunner,
          );
      } else if (
        !this.attendanceInfoIsFirstAttendance(params.body.isFirstAttendance)
      ) {
        contractorAttendanceInfo =
          await this.contractorAttendanceInfosService.updateContractorAttendanceInfo(
            findContractorAttendanceInfo,
            new UpdateAttendanceInfoDefaultDto({
              ...params.body,
              firstAttendanceTime:
                findContractorAttendanceInfo.firstAttendanceTime,
              lastAttendanceTime: params.body.attendanceTime,
              role: params.body.role
                ? params.body.role
                : findContractorAttendanceInfo.role,
            }),
            queryRunner,
          );
      } else {
        contractorAttendanceInfo =
          await this.contractorAttendanceInfosService.updateContractorAttendanceInfo(
            findContractorAttendanceInfo,
            new UpdateAttendanceInfoDefaultDto({
              ...params.body,
              firstAttendanceTime: params.body.attendanceTime,
              lastAttendanceTime: params.body.attendanceTime,
              role: params.body.role
                ? params.body.role
                : findContractorAttendanceInfo.role,
            }),
            queryRunner,
          );
      }
    } else {
      const createContractorAttendanceInfoParams =
        new CreateContractorAttendanceInfoDto({
          ...params.body,
          firstAttendanceTime: params.body.attendanceTime,
          lastAttendanceTime: params.body.attendanceTime,
          userUUID: params.userUUID,
          role: params.body.role ? params.body.role : USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: params.body.tongPlaceUUID,
        });
      contractorAttendanceInfo =
        await this.contractorAttendanceInfosService.createContractorAttendanceInfo(
          createContractorAttendanceInfoParams,
          queryRunner,
        );
    }
    return { contractorAttendance, contractorAttendanceInfo };
  }
  async partnerCompanyAttendanceAndAttendanceInfo(
    params: CreatePartnerCompanyAttendanceDto,
    queryRunner: QueryRunner,
  ) {
    // partner company attendance
    const partnerCompanyAttendance =
      await this.partnerCompanyAttendancesService.createPartnerCompanyAttendance(
        params,
        queryRunner,
      );
    // find partner company attendance info
    const findParams = new FindPartnerCompanyAttendanceInfoDto({
      userUUID: params.userUUID,
      partnerCompanyUUID: params.body.partnerCompanyUUID,
      tongPlaceUUID: params.body.tongPlaceUUID,
    });
    const findPartnerCompanyAttendanceInfo =
      await this.partnerCompanyAttendanceInfosService.findOnePartnerCompanyAttendanceInfo(
        findParams,
        true,
        queryRunner,
      );
    let partnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo;
    if (findPartnerCompanyAttendanceInfo) {
      if (findPartnerCompanyAttendanceInfo.deletedAt) {
        const recoveredPartnerCompanyAttendanceInfo =
          await this.partnerCompanyAttendanceInfosService.recoverPartnerCompanyAttendanceInfo(
            findPartnerCompanyAttendanceInfo,
            queryRunner,
          );
        partnerCompanyAttendanceInfo =
          await this.partnerCompanyAttendanceInfosService.updatePartnerCompanyAttendanceInfo(
            recoveredPartnerCompanyAttendanceInfo,
            new UpdateAttendanceInfoDefaultDto({
              ...params.body,
              firstAttendanceTime: params.body.attendanceTime,
              lastAttendanceTime: params.body.attendanceTime,
              role: params.body.role
                ? params.body.role
                : USER_TYPE.COMMON_MEMBER,
            }),
            queryRunner,
          );
      } else if (
        !this.attendanceInfoIsFirstAttendance(params.body.isFirstAttendance)
      ) {
        partnerCompanyAttendanceInfo =
          await this.partnerCompanyAttendanceInfosService.updatePartnerCompanyAttendanceInfo(
            findPartnerCompanyAttendanceInfo,
            new UpdateAttendanceInfoDefaultDto({
              ...params.body,
              firstAttendanceTime:
                findPartnerCompanyAttendanceInfo.firstAttendanceTime,
              lastAttendanceTime: params.body.attendanceTime,
              role: params.body.role
                ? params.body.role
                : findPartnerCompanyAttendanceInfo.role,
            }),
            queryRunner,
          );
      } else {
        partnerCompanyAttendanceInfo =
          await this.partnerCompanyAttendanceInfosService.updatePartnerCompanyAttendanceInfo(
            findPartnerCompanyAttendanceInfo,
            new UpdateAttendanceInfoDefaultDto({
              ...params.body,
              firstAttendanceTime: params.body.attendanceTime,
              lastAttendanceTime: params.body.attendanceTime,
              role: params.body.role
                ? params.body.role
                : findPartnerCompanyAttendanceInfo.role,
            }),
            queryRunner,
          );
      }
    } else {
      const createPartnerCompanyAttendanceInfoParams =
        new CreatePartnerCompanyAttendanceInfoDto({
          ...params.body,
          firstAttendanceTime: params.body.attendanceTime,
          lastAttendanceTime: params.body.attendanceTime,
          userUUID: params.userUUID,
          role: params.body.role ? params.body.role : USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: params.body.tongPlaceUUID,
        });
      partnerCompanyAttendanceInfo =
        await this.partnerCompanyAttendanceInfosService.createPartnerCompanyAttendanceInfo(
          createPartnerCompanyAttendanceInfoParams,
          queryRunner,
        );
    }
    return { partnerCompanyAttendance, partnerCompanyAttendanceInfo };
  }
  async tongPlaceAttendanceAndAttendanceInfo(
    params: CreateTongPlaceAttendanceDto,
    queryRunner: QueryRunner,
  ) {
    // tong place attendance
    const tongPlaceAttendance =
      await this.tongPlaceAttendancesService.createTongPlaceAttendance(
        params,
        queryRunner,
      );
    // find tong place attendance info
    const findParams = new FindTongPlaceAttendanceInfoDto({
      userUUID: params.userUUID,
      tongPlaceUUID: params.body.tongPlaceUUID,
    });
    const findTongPlaceAttendanceInfo =
      await this.tongPlaceAttendanceInfosService.findOneTongPlaceAttendanceInfo(
        findParams,
        true,
        queryRunner,
      );
    let tongPlaceAttendanceInfo: TongPlaceAttendanceInfo;
    if (findTongPlaceAttendanceInfo) {
      if (findTongPlaceAttendanceInfo.deletedAt) {
        const recoveredTongPlaceAttendanceInfo =
          await this.tongPlaceAttendanceInfosService.recoverTongPlaceAttendanceInfo(
            findTongPlaceAttendanceInfo,
            queryRunner,
          );
        tongPlaceAttendanceInfo =
          await this.tongPlaceAttendanceInfosService.updateTongPlaceAttendanceInfo(
            recoveredTongPlaceAttendanceInfo,
            new UpdateTongPlaceAttendanceInfoDto({
              ...params.body,
              firstAttendanceTime: params.body.attendanceTime,
              lastAttendanceTime: params.body.attendanceTime,
              role: params.body.role
                ? params.body.role
                : USER_TYPE.COMMON_MEMBER,
            }),
            queryRunner,
          );
      } else if (
        !this.attendanceInfoIsFirstAttendance(params.body.isFirstAttendance)
      ) {
        tongPlaceAttendanceInfo =
          await this.tongPlaceAttendanceInfosService.updateTongPlaceAttendanceInfo(
            findTongPlaceAttendanceInfo,
            new UpdateTongPlaceAttendanceInfoDto({
              ...params.body,
              firstAttendanceTime:
                findTongPlaceAttendanceInfo.firstAttendanceTime,
              lastAttendanceTime: params.body.attendanceTime,
              role: params.body.role
                ? params.body.role
                : findTongPlaceAttendanceInfo.role,
            }),
            queryRunner,
          );
      } else {
        tongPlaceAttendanceInfo =
          await this.tongPlaceAttendanceInfosService.updateTongPlaceAttendanceInfo(
            findTongPlaceAttendanceInfo,
            new UpdateTongPlaceAttendanceInfoDto({
              ...params.body,
              firstAttendanceTime: params.body.attendanceTime,
              lastAttendanceTime: params.body.attendanceTime,
              role: params.body.role
                ? params.body.role
                : findTongPlaceAttendanceInfo.role,
            }),
          );
      }
    } else {
      const createTongPlaceAttendanceInfoParams =
        new CreateTongPlaceAttendanceInfoDto({
          ...params.body,
          firstAttendanceTime: params.body.attendanceTime,
          lastAttendanceTime: params.body.attendanceTime,
          userUUID: params.userUUID,
          role: params.body.role ? params.body.role : USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: params.body.tongPlaceUUID,
        });
      tongPlaceAttendanceInfo =
        await this.tongPlaceAttendanceInfosService.createTongPlaceAttendanceInfo(
          createTongPlaceAttendanceInfoParams,
          queryRunner,
        );
    }
    return { tongPlaceAttendance, tongPlaceAttendanceInfo };
  }
  async rejectApproveContractorAttendanceAndAttendanceInfo(
    params: FindContractorAttendanceDto,
    permissionsService: PermissionsService,
    queryRunner?: QueryRunner,
  ) {
    const needRejectContractorAttendanceList =
      await this.contractorAttendancesService.findContractorAttendance(
        params,
        queryRunner,
      );
    const srcContractorAttendance = instanceToPlain<ContractorAttendance>(
      needRejectContractorAttendanceList,
    );
    if (needRejectContractorAttendanceList.length === 0) return;
    const needRejectContractorAttendanceInfoList = await Promise.all(
      Array.from(
        { length: needRejectContractorAttendanceList.length },
        (_k, v) => {
          const findContractorAttendanceInfoParams =
            new FindContractorAttendanceInfoDto({
              ...params,
              userUUID: (needRejectContractorAttendanceList[v].user as User)
                .uuid,
              contractorUUID: (
                needRejectContractorAttendanceList[v].contractor as Contractor
              ).uuid,
              tongPlaceUUID: (
                needRejectContractorAttendanceList[v].tongPlace as TongPlace
              ).uuid,
            });
          return this.contractorAttendanceInfosService.findOneContractorAttendanceInfo(
            findContractorAttendanceInfoParams,
            false,
            queryRunner,
          );
        },
      ),
    );
    await Promise.all([
      ...Array.from(
        { length: needRejectContractorAttendanceList.length },
        (_k, v) => {
          return this.contractorAttendancesService.rejectContractorAttendanceApprove(
            needRejectContractorAttendanceList[v],
            queryRunner,
          );
        },
      ),
      ...Array.from(
        { length: needRejectContractorAttendanceInfoList.length },
        (_k, v) => {
          if (!needRejectContractorAttendanceInfoList[v]) return;
          return this.contractorAttendanceInfosService.rejectContractorAttendanceInfoApprove(
            needRejectContractorAttendanceInfoList[v],
            needRejectContractorAttendanceList[v],
            this.contractorAttendancesService,
            queryRunner,
          );
        },
      ),
      ...Array.from(
        { length: needRejectContractorAttendanceInfoList.length },
        (_k, v) => {
          if (!needRejectContractorAttendanceInfoList[v]) return;
          return permissionsService.removeContractorPermissionAndPermissionProfile(
            needRejectContractorAttendanceInfoList[v],
            queryRunner,
          );
        },
      ),
    ]);
    return {
      updatedContractorAttendance: needRejectContractorAttendanceList,
      updatedContractorAttendanceInfo: needRejectContractorAttendanceInfoList,
      srcContractorAttendance,
    };
  }
  async upsertApproveContractorAttendanceAndAttendanceInfo(
    params: FindContractorAttendanceDto,
    queryRunner?: QueryRunner,
  ) {
    const needApproveContractorAttendanceList =
      await this.contractorAttendancesService.findContractorAttendance(
        params,
        queryRunner,
      );
    if (needApproveContractorAttendanceList.length === 0) return;
    const needApproveContractorAttendanceInfoList = await Promise.all(
      Array.from(
        { length: needApproveContractorAttendanceList.length },
        (_k, v) => {
          const findContractorAttendanceInfoParams =
            new FindContractorAttendanceInfoDto({
              ...params,
              userUUID: (needApproveContractorAttendanceList[v].user as User)
                .uuid,
              contractorUUID: (
                needApproveContractorAttendanceList[v].contractor as Contractor
              ).uuid,
              tongPlaceUUID: (
                needApproveContractorAttendanceList[v].tongPlace as TongPlace
              ).uuid,
            });
          return this.contractorAttendanceInfosService.findOneContractorAttendanceInfo(
            findContractorAttendanceInfoParams,
            false,
            queryRunner,
          );
        },
      ),
    );
    await Promise.all([
      ...Array.from(
        { length: needApproveContractorAttendanceList.length },
        (_k, v) => {
          if (!needApproveContractorAttendanceList[v]) return;
          return this.contractorAttendancesService.updateContractorAttendanceApprove(
            needApproveContractorAttendanceList[v],
            queryRunner,
          );
        },
      ),
      ...Array.from(
        { length: needApproveContractorAttendanceInfoList.length },
        (_k, v) => {
          if (!needApproveContractorAttendanceInfoList[v]) return;
          return this.contractorAttendanceInfosService.updateContractorAttendanceInfoApprove(
            needApproveContractorAttendanceInfoList[v],
            queryRunner,
          );
        },
      ),
    ]);
    return {
      updatedContractorAttendance: needApproveContractorAttendanceList,
      updatedContractorAttendanceInfo: needApproveContractorAttendanceInfoList,
    };
  }
  async rejectApprovePartnerCompanyAttendanceAndAttendanceInfo(
    params: FindPartnerCompanyAttendanceDto,
    permissionsService: PermissionsService,
    queryRunner?: QueryRunner,
  ): Promise<{
    updatedPartnerCompanyAttendance: PartnerCompanyAttendance[];
    updatedPartnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo[];
    srcPartnerCompanyAttendance: Array<any>;
  }> {
    const rejectApprovePartnerCompanyAttendanceList =
      await this.partnerCompanyAttendancesService.findPartnerCompanyAttendance(
        params,
        queryRunner,
      );
    const srcPartnerCompanyAttendance =
      instanceToPlain<PartnerCompanyAttendance>(
        rejectApprovePartnerCompanyAttendanceList,
      );
    if (rejectApprovePartnerCompanyAttendanceList.length === 0) return;
    const rejectApprovePartnerCompanyAttendanceInfoList = await Promise.all(
      Array.from(
        { length: rejectApprovePartnerCompanyAttendanceList.length },
        (_k, v) => {
          const findPartnerCompanyAttendanceInfoParams =
            new FindPartnerCompanyAttendanceInfoDto({
              ...params,
              userUUID: (
                rejectApprovePartnerCompanyAttendanceList[v].user as User
              ).uuid,
              partnerCompanyUUID: (
                rejectApprovePartnerCompanyAttendanceList[v]
                  .partnerCompany as PartnerCompany
              ).uuid,
              tongPlaceUUID: (
                rejectApprovePartnerCompanyAttendanceList[v]
                  .tongPlace as TongPlace
              ).uuid,
            });
          return this.partnerCompanyAttendanceInfosService.findOnePartnerCompanyAttendanceInfo(
            findPartnerCompanyAttendanceInfoParams,
            false,
            queryRunner,
          );
        },
      ),
    );
    await Promise.all([
      ...Array.from(
        { length: rejectApprovePartnerCompanyAttendanceList.length },
        (_k, v) => {
          if (!rejectApprovePartnerCompanyAttendanceList[v]) return;
          return this.partnerCompanyAttendancesService.rejectPartnerCompanyAttendanceApprove(
            rejectApprovePartnerCompanyAttendanceList[v],
            queryRunner,
          );
        },
      ),
      ...Array.from(
        { length: rejectApprovePartnerCompanyAttendanceInfoList.length },
        (_k, v) => {
          if (!rejectApprovePartnerCompanyAttendanceInfoList[v]) return;
          return this.partnerCompanyAttendanceInfosService.rejectPartnerCompanyAttendanceInfoApprove(
            rejectApprovePartnerCompanyAttendanceInfoList[v],
            rejectApprovePartnerCompanyAttendanceList[v],
            this.partnerCompanyAttendancesService,
            this.tongPlaceAttendancesService,
            queryRunner,
          );
        },
      ),
      ...Array.from(
        { length: rejectApprovePartnerCompanyAttendanceInfoList.length },
        (_k, v) => {
          if (!rejectApprovePartnerCompanyAttendanceInfoList[v]) return;
          return permissionsService.removePartnerCompanyPermissionAndPermissionProfile(
            rejectApprovePartnerCompanyAttendanceInfoList[v],
            queryRunner,
          );
        },
      ),
    ]);
    return {
      updatedPartnerCompanyAttendance:
        rejectApprovePartnerCompanyAttendanceList,
      updatedPartnerCompanyAttendanceInfo:
        rejectApprovePartnerCompanyAttendanceInfoList,
      srcPartnerCompanyAttendance,
    };
  }
  async upsertApprovePartnerCompanyAttendanceAndAttendanceInfo(
    params: FindPartnerCompanyAttendanceDto,
    queryRunner?: QueryRunner,
  ) {
    const needApprovePartnerCompanyAttendanceList =
      await this.partnerCompanyAttendancesService.findPartnerCompanyAttendance(
        params,
        queryRunner,
      );
    if (needApprovePartnerCompanyAttendanceList.length === 0) return;
    const needApprovePartnerCompanyAttendanceInfoList = await Promise.all(
      Array.from(
        { length: needApprovePartnerCompanyAttendanceList.length },
        (_k, v) => {
          const findPartnerCompanyAttendanceInfoParams =
            new FindPartnerCompanyAttendanceInfoDto({
              ...params,
              userUUID: (
                needApprovePartnerCompanyAttendanceList[v].user as User
              ).uuid,
              partnerCompanyUUID: (
                needApprovePartnerCompanyAttendanceList[v]
                  .partnerCompany as PartnerCompany
              ).uuid,
              tongPlaceUUID: (
                needApprovePartnerCompanyAttendanceList[v]
                  .tongPlace as TongPlace
              ).uuid,
            });
          return this.partnerCompanyAttendanceInfosService.findOnePartnerCompanyAttendanceInfo(
            findPartnerCompanyAttendanceInfoParams,
            false,
            queryRunner,
          );
        },
      ),
    );
    await Promise.all([
      ...Array.from(
        { length: needApprovePartnerCompanyAttendanceList.length },
        (_k, v) => {
          return this.partnerCompanyAttendancesService.updatePartnerCompanyAttendanceApprove(
            needApprovePartnerCompanyAttendanceList[v],
            queryRunner,
          );
        },
      ),
      ...Array.from(
        { length: needApprovePartnerCompanyAttendanceInfoList.length },
        (_k, v) => {
          if (!needApprovePartnerCompanyAttendanceInfoList[v]) return;
          return this.partnerCompanyAttendanceInfosService.updatePartnerCompanyAttendanceInfoApprove(
            needApprovePartnerCompanyAttendanceInfoList[v],
            queryRunner,
          );
        },
      ),
    ]);
    return {
      updatedPartnerCompanyAttendance: needApprovePartnerCompanyAttendanceList,
      updatedPartnerCompanyAttendanceInfo:
        needApprovePartnerCompanyAttendanceInfoList,
    };
  }

  async rejectApproveTongPlaceAttendanceAndAttendanceInfo(
    params: FindTongPlaceAttendanceDto,
    permissionsService: PermissionsService,
    queryRunner?: QueryRunner,
  ) {
    const needRejectTongPlaceAttendanceList =
      await this.tongPlaceAttendancesService.findTongPlaceAttendance(
        params,
        queryRunner,
      );
    const srcTongPlaceAttendance = instanceToPlain<TongPlaceAttendance>(
      needRejectTongPlaceAttendanceList,
    );
    if (needRejectTongPlaceAttendanceList.length === 0) return;
    const needRejectTongPlaceAttendanceInfoList = await Promise.all(
      Array.from(
        { length: needRejectTongPlaceAttendanceList.length },
        (_k, v) => {
          const findTongPlaceAttendanceInfoParams =
            new FindTongPlaceAttendanceInfoDto({
              ...params,
              userUUID: (needRejectTongPlaceAttendanceList[v].user as User)
                .uuid,
              tongPlaceUUID: (
                needRejectTongPlaceAttendanceList[v].tongPlace as TongPlace
              ).uuid,
            });
          return this.tongPlaceAttendanceInfosService.findOneTongPlaceAttendanceInfo(
            findTongPlaceAttendanceInfoParams,
            false,
            queryRunner,
          );
        },
      ),
    );
    await Promise.all([
      ...Array.from(
        { length: needRejectTongPlaceAttendanceList.length },
        (_k, v) => {
          return this.tongPlaceAttendancesService.rejectTongPlaceAttendanceApprove(
            needRejectTongPlaceAttendanceList[v],
            queryRunner,
          );
        },
      ),
      ...Array.from(
        { length: needRejectTongPlaceAttendanceInfoList.length },
        (_k, v) => {
          if (!needRejectTongPlaceAttendanceInfoList[v]) return;
          return this.tongPlaceAttendanceInfosService.updateTongPlaceAttendanceInfoReject(
            needRejectTongPlaceAttendanceInfoList[v],
            needRejectTongPlaceAttendanceList[v],
            this.tongPlaceAttendancesService,
            queryRunner,
          );
        },
      ),
      ...Array.from(
        { length: needRejectTongPlaceAttendanceInfoList.length },
        (_k, v) => {
          if (!needRejectTongPlaceAttendanceInfoList[v]) return;
          return permissionsService.removeTongPlacePermissionAndPermissionProfile(
            needRejectTongPlaceAttendanceInfoList[v],
            queryRunner,
          );
        },
      ),
    ]);
    return {
      updatedTongPlaceAttendance: needRejectTongPlaceAttendanceList,
      updatedTongPlaceAttendanceInfo: needRejectTongPlaceAttendanceInfoList,
      srcTongPlaceAttendance,
    };
  }
  async upsertApproveTongPlaceAttendanceAndAttendanceInfo(
    params: FindTongPlaceAttendanceDto,
    queryRunner?: QueryRunner,
  ) {
    const needApproveTongPlaceAttendanceList =
      await this.tongPlaceAttendancesService.findTongPlaceAttendance(
        params,
        queryRunner,
      );
    if (needApproveTongPlaceAttendanceList.length === 0) return;
    const needApproveTongPlaceAttendanceInfoList = await Promise.all(
      Array.from(
        { length: needApproveTongPlaceAttendanceList.length },
        (_k, v) => {
          const findTongPlaceAttendanceInfoParams =
            new FindTongPlaceAttendanceInfoDto({
              ...params,
              userUUID: (needApproveTongPlaceAttendanceList[v].user as User)
                .uuid,
              tongPlaceUUID: (
                needApproveTongPlaceAttendanceList[v].tongPlace as TongPlace
              ).uuid,
            });
          return this.tongPlaceAttendanceInfosService.findOneTongPlaceAttendanceInfo(
            findTongPlaceAttendanceInfoParams,
            false,
            queryRunner,
          );
        },
      ),
    );
    await Promise.all([
      ...Array.from(
        { length: needApproveTongPlaceAttendanceList.length },
        (_k, v) => {
          return this.tongPlaceAttendancesService.updateTongPlaceAttendanceApprove(
            needApproveTongPlaceAttendanceList[v],
            queryRunner,
          );
        },
      ),
      ...Array.from(
        { length: needApproveTongPlaceAttendanceInfoList.length },
        (_k, v) => {
          if (!needApproveTongPlaceAttendanceInfoList[v]) return;
          return this.tongPlaceAttendanceInfosService.updateTongPlaceAttendanceInfoApprove(
            needApproveTongPlaceAttendanceInfoList[v],
            queryRunner,
          );
        },
      ),
    ]);
    return {
      updatedTongPlaceAttendance: needApproveTongPlaceAttendanceList,
      updatedTongPlaceAttendanceInfo: needApproveTongPlaceAttendanceInfoList,
    };
  }

  async findContractorAttendanceForSystemLeave(
    contractorAttendance: ContractorAttendanceJobItemType,
    queryRunner?: QueryRunner,
  ): Promise<ContractorAttendance | null> {
    if (contractorAttendance.attendance) {
      const params = new FindContractorAttendanceDto({
        targetDayUTC: new Date(
          contractorAttendance.attendance.attendanceDateUTC,
        ),
        targetDay: new Date(
          contractorAttendance.attendance.attendanceDateLocal,
        ),
        contractorUUID: getContractorUUIDFromContractorAttendanceEntity(
          contractorAttendance.attendance,
        ),
        userUUID: getUserUUIDFromHongTongAttendanceEntity(
          contractorAttendance.attendance,
        ),
        tongPlaceUUID: getTongPlaceUUIDFromHongTongAttendanceEntity(
          contractorAttendance.attendance,
        ),
      });
      const existAttendance =
        await this.contractorAttendancesService.findOneContractorAttendance(
          params,
          queryRunner,
        );
      if (!existAttendance) return null;
      return existAttendance;
    } else {
      return null;
    }
  }

  async findPartnerCompanyAttendanceForSystemLeave(
    partnerCompanyAttendance: PartnerCompanyAttendanceJobItemType,
    queryRunner?: QueryRunner,
  ): Promise<PartnerCompanyAttendance | null> {
    if (partnerCompanyAttendance.attendance) {
      const params = new FindPartnerCompanyAttendanceDto({
        targetDayUTC: new Date(
          partnerCompanyAttendance.attendance.attendanceDateUTC,
        ),
        targetDay: new Date(
          partnerCompanyAttendance.attendance.attendanceDateLocal,
        ),
        partnerCompanyUUID:
          getPartnerCompanyUUIDFromPartnerCompanyAttendanceEntity(
            partnerCompanyAttendance.attendance,
          ),
        userUUID: getUserUUIDFromHongTongAttendanceEntity(
          partnerCompanyAttendance.attendance,
        ),
        tongPlaceUUID: getTongPlaceUUIDFromHongTongAttendanceEntity(
          partnerCompanyAttendance.attendance,
        ),
      });
      const existAttendance =
        await this.partnerCompanyAttendancesService.findOnePartnerCompanyAttendance(
          params,
          queryRunner,
        );
      if (!existAttendance) return null;
      return existAttendance;
    } else {
      return null;
    }
  }

  async findTongPlaceAttendanceForSystemLeave(
    tongPlaceAttendance: TongPlaceAttendanceJobItemType,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceAttendance | null> {
    if (tongPlaceAttendance.attendance) {
      const params = new FindTongPlaceAttendanceDto({
        targetDayUTC: new Date(
          tongPlaceAttendance.attendance.attendanceDateUTC,
        ),
        targetDay: new Date(tongPlaceAttendance.attendance.attendanceDateLocal),
        tongPlaceUUID: tongPlaceAttendance.attendance.tongPlace.toString(),
        contractorUUID: tongPlaceAttendance.attendance.contractorUUID,
        partnerCompanyUUID: tongPlaceAttendance.attendance.partnerCompanyUUID,
        userUUID: tongPlaceAttendance.attendance.user.toString(),
      });
      const existAttendance =
        await this.tongPlaceAttendancesService.findOneTongPlaceAttendance(
          params,
          queryRunner,
        );
      if (!existAttendance) return null;
      return existAttendance;
    } else {
      return null;
    }
  }

  async upsertRoleContractorAttendanceAndAttendanceInfo(
    params: FindContractorAttendanceDto,
    updateParams: UpdateAttendanceRoleDefaultDto,
    queryRunner?: QueryRunner,
  ) {
    const needUpdateContractorAttendance =
      await this.contractorAttendancesService.findLatestContractorAttendance(
        params,
        false,
        queryRunner,
      );
    const needUpdateContractorAttendanceInfo =
      await this.contractorAttendanceInfosService.findOneContractorAttendanceInfo(
        new FindContractorAttendanceInfoDto({
          userUUID: params.userUUID,
          contractorUUID: params.contractorUUID,
          tongPlaceUUID: params.tongPlaceUUID,
        }),
        false,
        queryRunner,
      );
    if (
      !needUpdateContractorAttendance ||
      !needUpdateContractorAttendanceInfo
    ) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} update latest update contractor attendance or attendance info.`,
      });
    }

    const [updatedContractorAttendance, updatedContractorAttendanceInfo] =
      await Promise.all([
        this.contractorAttendancesService.updateContractorAttendanceRole(
          needUpdateContractorAttendance,
          updateParams,
          queryRunner,
        ),
        this.contractorAttendanceInfosService.updateContractorAttendanceInfoRole(
          needUpdateContractorAttendanceInfo,
          updateParams,
          queryRunner,
        ),
      ]);
    return { updatedContractorAttendance, updatedContractorAttendanceInfo };
  }

  async upsertRolePartnerCompanyAttendanceAndAttendanceInfo(
    params: FindPartnerCompanyAttendanceDto,
    updateParams: UpdateAttendanceRoleDefaultDto,
    queryRunner?: QueryRunner,
  ) {
    const needUpdatePartnerCompanyAttendance =
      await this.partnerCompanyAttendancesService.findLatestPartnerCompanyAttendance(
        params,
        false,
        queryRunner,
      );
    const needUpdatePartnerCompanyAttendanceInfo =
      await this.partnerCompanyAttendanceInfosService.findOnePartnerCompanyAttendanceInfo(
        new FindPartnerCompanyAttendanceInfoDto({
          userUUID: params.userUUID,
          partnerCompanyUUID: params.partnerCompanyUUID,
          tongPlaceUUID: params.tongPlaceUUID,
        }),
        false,
        queryRunner,
      );
    if (
      !needUpdatePartnerCompanyAttendance ||
      !needUpdatePartnerCompanyAttendanceInfo
    ) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} update latest update partner company attendance or attendance info.`,
      });
    }

    const [
      updatedPartnerCompanyAttendance,
      updatedPartnerCompanyAttendanceInfo,
    ] = await Promise.all([
      this.partnerCompanyAttendancesService.updatePartnerCompanyAttendanceRole(
        needUpdatePartnerCompanyAttendance,
        updateParams,
        queryRunner,
      ),
      this.partnerCompanyAttendanceInfosService.updatePartnerCompanyAttendanceInfoRole(
        needUpdatePartnerCompanyAttendanceInfo,
        updateParams,
        queryRunner,
      ),
    ]);
    return {
      updatedPartnerCompanyAttendance,
      updatedPartnerCompanyAttendanceInfo,
    };
  }

  async upsertRoleTongPlaceAttendanceAndAttendanceInfo(
    params: FindTongPlaceAttendanceDto,
    updateParams: UpdateTongPlaceAttendanceRoleDto,
    queryRunner?: QueryRunner,
  ) {
    const needUpdateTongPlaceAttendance =
      await this.tongPlaceAttendancesService.findLatestTongPlaceAttendance(
        params,
        false,
        queryRunner,
      );
    const needUpdateTongPlaceAttendanceInfo =
      await this.tongPlaceAttendanceInfosService.findOneTongPlaceAttendanceInfo(
        new FindTongPlaceAttendanceInfoDto({
          userUUID: params.userUUID,
          tongPlaceUUID: params.tongPlaceUUID,
        }),
        false,
        queryRunner,
      );
    if (!needUpdateTongPlaceAttendance || !needUpdateTongPlaceAttendanceInfo) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} update latest update tong place attendance or attendance info.`,
      });
    }

    const [updatedTongPlaceAttendance, updatedTongPlaceAttendanceInfo] =
      await Promise.all([
        this.tongPlaceAttendancesService.updateTongPlaceAttendanceRole(
          needUpdateTongPlaceAttendance,
          updateParams,
          queryRunner,
        ),
        this.tongPlaceAttendanceInfosService.updateTongPlaceAttendanceInfoRole(
          needUpdateTongPlaceAttendanceInfo,
          updateParams,
          queryRunner,
        ),
      ]);
    return {
      updatedTongPlaceAttendance,
      updatedTongPlaceAttendanceInfo,
    };
  }

  async findContractorAttendanceForAddAnnouncement(
    params: FindAttendanceForAddContractorAnnouncementDto,
    queryRunner?: QueryRunner,
  ) {
    return this.contractorAttendancesService.findTodayAttendancesWithOutRelation(
      params,
      queryRunner,
    );
  }
  async findPartnerCompanyAttendanceForAddAnnouncement(
    params: FindAttendanceForAddPartnerCompanyAnnouncementDto,
    queryRunner?: QueryRunner,
  ) {
    return this.partnerCompanyAttendancesService.findTodayAttendancesWithOutRelation(
      params,
      queryRunner,
    );
  }
  async findTongPlaceAttendanceForAddAnnouncement(
    params: FindAttendanceForAddTongPlaceAnnouncementDto,
    queryRunner?: QueryRunner,
  ) {
    return this.tongPlaceAttendancesService.findTodayAttendancesWithOutRelation(
      params,
      queryRunner,
    );
  }

  async findTongPlaceAttendanceForALLAnnouncement(
    contractorUUID: string,
    queryRunner?: QueryRunner,
  ) {
    return this.tongPlaceAttendancesService.findTodayALLAttendancesByContractorUUIDWithOutRelation(
      contractorUUID,
      queryRunner,
    );
  }

  /**
   * 2024-08-29
   * TBM 확인자, 미확인자 리스트 생성 로직 수정에 따라 생성된 함수.
   * 이전 출근자들에 대해서 추가 할 수 있도록 출근자 정보 조회할 때 사용하는 함수.
   * 시공사의 경우는 위험성평가와 TBM 에 대해서는 시공사 근로자로 출근한 사람만 포함(onlyCommonMember = true).
   * 안전교육은 아님(onlyCommonMember=false).
   * 2025-02-10
   * 시공사의 경우는 위험성평가와 에 대해서는 시공사 근로자로 출근한 사람만 포함(onlyCommonMember = true).
   * 시공사의 경우는 TBM 에 대해서는 모든 출근한 사람 포함(onlyCommonMember = false, includeAll = true).
   * @param params
   * @param queryRunner
   */
  async findContractorAttendanceForInitRiskAssessmentConfirmAndUnConfirmList(
    params: FindContractorTongPlaceAttendanceForInitConfirmListDto,
    onlyCommonMember = false,
    includeAll = false,
    queryRunner?: QueryRunner,
  ): Promise<{
    contractorAttendances: Array<ContractorAttendance>;
    contractorAttendanceInfos: Array<ContractorAttendanceInfo>;
  }> {
    const contractorAttendances =
      await this.contractorAttendancesService.findTodayAttendancesWithOutRelationAndTargetUser(
        {
          contractorUUID: params.contractorUUID,
          tongPlace: params.tongPlaceEntity,
          onlyCommonMember,
          includeAll,
        },
        queryRunner,
      );
    const contractorAttendanceInfos =
      await this.contractorAttendanceInfosService.findContractorAttendanceInfoListWithTongPlaceUUID(
        {
          contractorUUID: params.contractorUUID,
          tongPlaceUUID: params.tongPlaceEntity.uuid,
          attendanceApproved: true,
        },
        contractorAttendances.map(
          (attendance) => (attendance.user as User).uuid,
        ),
        queryRunner,
      );
    return { contractorAttendances, contractorAttendanceInfos };
  }
  /**
   * 2024-08-29
   * TBM 확인자, 미확인자 리스트 생성 로직 수정에 따라 생성된 함수.
   * 이전 출근자들에 대해서 추가 할 수 있도록 출근자 정보 조회할 때 사용하는 함수.
   * @param params
   * @param queryRunner
   */
  async findPartnerCompanyAttendanceForInitRiskAssessmentConfirmAndUnConfirmList(
    params: FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    partnerCompanyAttendances: Array<PartnerCompanyAttendance>;
    partnerCompanyAttendanceInfos: Array<PartnerCompanyAttendanceInfo>;
  }> {
    const partnerCompanyAttendances =
      await this.partnerCompanyAttendancesService.findTodayAttendancesWithOutRelationAndTargetUser(
        {
          partnerCompanyUUID: params.partnerCompanyUUIDList
            ? In(params.partnerCompanyUUIDList)
            : Equal(params.partnerCompanyUUID),
          tongPlace: params.tongPlaceEntity,
        },
        queryRunner,
      );
    const partnerCompanyAttendanceInfos =
      await this.partnerCompanyAttendanceInfosService.findPartnerCompanyAttendanceInfoListWithTongPlaceUUID(
        {
          partnerCompanyUUID: params.partnerCompanyUUIDList
            ? In(params.partnerCompanyUUIDList)
            : Equal(params.partnerCompanyUUID),
          tongPlaceUUID: params.tongPlaceEntity.uuid,
          attendanceApproved: true,
        },
        partnerCompanyAttendances.map(
          (attendance) => (attendance.user as User).uuid,
        ),
        queryRunner,
      );
    return { partnerCompanyAttendances, partnerCompanyAttendanceInfos };
  }

  async findTongPlaceAttendanceForInitRiskAssessmentConfirmAndUnConfirmList(
    params: FindTongPlaceAttendanceForInitConfirmListDto,
    queryRunner?: QueryRunner,
  ) {
    const tongPlaceAttendances =
      await this.tongPlaceAttendancesService.findTodayAttendancesWithOutRelationAndTargetUser(
        {
          tongPlaceUUID: params.tongPlaceEntity.uuid,
          tongPlace: params.tongPlaceEntity,
        },
        queryRunner,
      );
    const tongPlaceAttendanceInfos =
      await this.tongPlaceAttendanceInfosService.findTongPlaceAttendanceInfoListWithTongPlaceUUID(
        {
          tongPlaceUUID: params.tongPlaceEntity.uuid,
          attendanceApproved: true,
        },
        tongPlaceAttendances.map(
          (attendance) => (attendance.user as User).uuid,
        ),
        queryRunner,
      );
    return { tongPlaceAttendances, tongPlaceAttendanceInfos };
  }

  /**
   * 출근 카운팅 업데이트(증가) 파라미터 생성 함수.
   * @param cls
   * @param updatedOrganizationData
   * @param purpose
   * @param params
   */
  updateAttendanceCountParamFactory<T extends UpdateAttendanceCountDto>(
    cls: ClassConstructor<T>,
    updatedOrganizationData: HongTongAttendanceEntity[],
    purpose: ATTENDANCE_APPROVE_ENUM,
    params:
      | UpdateAttendanceCountDtoConstructorParamsType
      | UpdateContractorAttendanceCountDtoConstructorParamsType
      | UpdatePartnerCompanyAttendanceCountDtoConstructorParamsType
      | UpdateTongPlaceAttendanceCountDtoConstructorParamsType,
  ): T | null {
    const updateAttendanceParamDto = new cls(params);
    updatedOrganizationData.forEach((item) => {
      if (
        !(
          this.isContractorAttendance(item) ||
          this.isPartnerCompanyAttendance(item) ||
          this.isTongPlaceAttendance(item)
        )
      )
        throw new Error(
          'updateAttendanceCountParamFactory supported only HongTongAttendanceEntity',
        );
      const birthDay = (item.user as User).profile.birthDay;
      updateAttendanceParamDto.counting += 1;
      if (item.role === USER_TYPE.COMMON_MEMBER) {
        updateAttendanceParamDto.commonMemberCounting += 1;
        if (purpose === ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE) {
          updateAttendanceParamDto.firstAttendanceCommonMemberCounting += 1;
        }
        if (birthDay !== null) {
          if (differenceInYears(new Date(), new Date(birthDay)) >= 65) {
            updateAttendanceParamDto.elderlyCommonMemberCounting += 1;
          }
        }
      } else if (item.role === USER_TYPE.VIEWER) {
        updateAttendanceParamDto.counting -= 1;
      } else {
        updateAttendanceParamDto.administratorCounting += 1;
        if (purpose === ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE) {
          updateAttendanceParamDto.firstAttendanceAdministratorCounting += 1;
        }
        if (birthDay !== null) {
          if (differenceInYears(new Date(), new Date(birthDay)) >= 65) {
            updateAttendanceParamDto.elderlyAdministratorCounting += 1;
          }
        }
      }
    });
    return updateAttendanceParamDto;
  }
  /**
   * 시공사 출근 정보와 권한 업데이트 하고 출근 승인 및 카운팅하는 함수.
   * @param updatedTongPlaceData
   * @param contractor
   * @param targetDay
   * @param purpose
   * @param body
   * @param queryRunner
   * @param providerUUID
   * @param permissionsService
   * @param contractorAttendanceCountsService
   */
  async rejectContractorAttendanceData(
    updatedTongPlaceData: TongPlaceAttendance[],
    contractor: Contractor,
    targetDay: Date,
    body: UpdateOrganizationAttendanceApproveBaseDto,
    permissionsService: PermissionsService,
    queryRunner: QueryRunner,
  ): Promise<
    | {
        updatedContractorAttendance: ContractorAttendance[];
        updatedContractorAttendanceInfo: ContractorAttendanceInfo[];
        srcContractorAttendance: Array<any>;
      }[]
    | undefined
  > {
    if (!contractor) return;
    const filteredContractorData = updatedTongPlaceData.filter(
      (item) => item.contractorUUID === contractor.uuid,
    );
    if (!filteredContractorData.length) return;
    const updatedContractorAttendanceResult = await Promise.all(
      Array.from({ length: filteredContractorData.length }, (_k, v) => {
        const initData = {
          targetDay: targetDay,
          attendanceApproved: false,
          contractorUUID: contractor.uuid,
          userUUID: (filteredContractorData[v].user as User).uuid,
          tongPlaceUUID: body.tongPlaceUUID,
        };
        const findContractorAttendanceParams = new FindContractorAttendanceDto(
          initData,
        );
        return this.rejectApproveContractorAttendanceAndAttendanceInfo(
          findContractorAttendanceParams,
          permissionsService,
          queryRunner,
        );
      }),
    );
    if (!updatedContractorAttendanceResult) return;
    const updatedContractorData = updatedContractorAttendanceResult
      .filter((item) => item !== undefined && item !== null)
      .map((item) => item.updatedContractorAttendance[0]);
    if (!updatedContractorData.length) return;
    return updatedContractorAttendanceResult;
  }
  /**
   * 시공사 출근 정보와 권한 업데이트 하고 출근 승인 및 카운팅하는 함수.
   * @param updatedTongPlaceData
   * @param contractor
   * @param targetDay
   * @param purpose
   * @param body
   * @param queryRunner
   * @param providerUUID
   * @param permissionsService
   * @param contractorAttendanceCountsService
   */
  async updateContractorAttendanceData(
    updatedTongPlaceData: TongPlaceAttendance[],
    contractor: Contractor,
    targetDay: Date,
    purpose: ATTENDANCE_APPROVE_ENUM,
    body: UpdateOrganizationAttendanceApproveBaseDto,
    queryRunner: QueryRunner,
    providerUUID: string,
    permissionsService: PermissionsService,
    contractorAttendanceCountsService: ContractorAttendanceCountsService,
  ): Promise<
    | {
        updatedContractorAttendance: ContractorAttendance[];
        updatedContractorAttendanceInfo: ContractorAttendanceInfo[];
      }[]
    | undefined
  > {
    if (!contractor) return;
    const filteredContractorData = updatedTongPlaceData.filter(
      (item) => item.contractorUUID === contractor.uuid,
    );
    if (!filteredContractorData.length) return;
    const updatedContractorAttendanceResult = await Promise.all(
      Array.from({ length: filteredContractorData.length }, (_k, v) => {
        const initData =
          filteredContractorData[v].isFirstAttendance === false
            ? {
                targetDay: targetDay,
                attendanceApproved: false,
                contractorUUID: contractor.uuid,
                userUUID: (filteredContractorData[v].user as User).uuid,
                tongPlaceUUID: body.tongPlaceUUID,
              }
            : {
                targetDay: targetDay,
                attendanceApproved: false,
                isFirstAttendance:
                  purpose === ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
                contractorUUID: contractor.uuid,
                userUUID: (filteredContractorData[v].user as User).uuid,
                tongPlaceUUID: body.tongPlaceUUID,
              };
        const findContractorAttendanceParams = new FindContractorAttendanceDto(
          initData,
        );
        return this.upsertApproveContractorAttendanceAndAttendanceInfo(
          findContractorAttendanceParams,
          queryRunner,
        );
      }),
    );
    if (!updatedContractorAttendanceResult) return;
    const updatedContractorData = updatedContractorAttendanceResult
      .filter((item) => item !== undefined && item !== null)
      .map((item) => item.updatedContractorAttendance[0]);
    if (!updatedContractorData.length) return;
    const updateContractorAttendanceCountParams =
      this.updateAttendanceCountParamFactory<UpdateContractorAttendanceCountDto>(
        UpdateContractorAttendanceCountDto,
        updatedContractorData,
        purpose,
        {
          targetDay: targetDay,
          counting: 0,
          administratorCounting: 0,
          commonMemberCounting: 0,
          firstAttendanceAdministratorCounting: 0,
          firstAttendanceCommonMemberCounting: 0,
          elderlyAdministratorCounting: 0,
          elderlyCommonMemberCounting: 0,
          contractorUUID: contractor.uuid,
          tongPlaceUUID: body.tongPlaceUUID,
        },
      );
    await Promise.all([
      // contractor attendance count update
      contractorAttendanceCountsService.updateContractorAttendanceCount(
        updateContractorAttendanceCountParams,
        queryRunner,
      ),
      // contractor permission, permission profile update
      ...Array.from({ length: updatedContractorData.length }, (_k, v) => {
        const findContractorPermissionParams = new FindContractorPermissionDto({
          userUUID: (updatedContractorData[v].user as User).uuid,
          role: updatedContractorData[v].role,
          state: PERMISSION_STATE.REQUESTED,
          contractorUUID: contractor.uuid,
        });
        return permissionsService.upsertContractorPermissionAndPermissionProfile(
          findContractorPermissionParams,
          new UpsertContractorPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: findContractorPermissionParams.role,
            providerUUID: providerUUID,
            userUUID: findContractorPermissionParams.userUUID,
            contractorUUID: contractor.uuid,
          }),
          queryRunner,
        );
      }),
    ]);
    return updatedContractorAttendanceResult;
  }

  /**
   * 협력사 출근 정보들과 권한 업데이트 하고 출근 승인 및 카운팅하는 함수.
   * @param updatedTongPlaceData
   * @param body
   * @param targetDay
   * @param purpose
   * @param queryRunner
   * @param providerUUID
   * @param permissionsService
   * @param partnerCompanyAttendanceCountsService
   */
  async rejectPartnerCompaniesAttendanceData(
    updatedTongPlaceData: TongPlaceAttendance[],
    body: UpdateOrganizationAttendanceApproveBaseDto,
    targetDay: Date,
    permissionsService: PermissionsService,
    queryRunner: QueryRunner,
  ): Promise<
    | {
        updatedPartnerCompanyAttendance: PartnerCompanyAttendance[];
        updatedPartnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo[];
        srcPartnerCompanyAttendance: Array<any>;
      }[]
    | undefined
  > {
    const tongPlaceDataByPartnerUUIDMap = new Map<
      string,
      TongPlaceAttendance[]
    >();
    updatedTongPlaceData.forEach((item) => {
      if (!item.partnerCompanyUUID) return;
      if (!tongPlaceDataByPartnerUUIDMap.has(item.partnerCompanyUUID)) {
        tongPlaceDataByPartnerUUIDMap.set(item.partnerCompanyUUID, [item]);
        return;
      }
      tongPlaceDataByPartnerUUIDMap.set(
        item.partnerCompanyUUID,
        tongPlaceDataByPartnerUUIDMap.get(item.partnerCompanyUUID).concat(item),
      );
    });
    if (!tongPlaceDataByPartnerUUIDMap.size) return;
    const updatedPartnerCompanyAttendanceResultList = await Promise.all(
      Array.from(tongPlaceDataByPartnerUUIDMap.entries()).map(
        ([partnerCompanyUUID, filteredPartnerCompanyData]) => {
          return Promise.all(
            filteredPartnerCompanyData.map((tongPlaceAttendance) => {
              const initData = {
                targetDay: targetDay,
                attendanceApproved: false,
                partnerCompanyUUID: partnerCompanyUUID,
                userUUID: (tongPlaceAttendance.user as User).uuid,
                tongPlaceUUID: body.tongPlaceUUID,
              };

              const findPartnerCompanyAttendanceDto =
                new FindPartnerCompanyAttendanceDto(initData);
              return this.rejectApprovePartnerCompanyAttendanceAndAttendanceInfo(
                findPartnerCompanyAttendanceDto,
                permissionsService,
                queryRunner,
              );
            }),
          );
        },
      ),
    );
    return updatedPartnerCompanyAttendanceResultList
      .filter((item) => item)
      .flat();
  }

  /**
   * 협력사 출근 정보들과 권한 업데이트 하고 출근 승인 및 카운팅하는 함수.
   * @param updatedTongPlaceData
   * @param body
   * @param targetDay
   * @param purpose
   * @param queryRunner
   * @param providerUUID
   * @param permissionsService
   * @param partnerCompanyAttendanceCountsService
   */
  async updatePartnerCompaniesAttendanceData(
    updatedTongPlaceData: TongPlaceAttendance[],
    body: UpdateOrganizationAttendanceApproveBaseDto,
    targetDay: Date,
    purpose: ATTENDANCE_APPROVE_ENUM,
    queryRunner: QueryRunner,
    providerUUID: string,
    permissionsService: PermissionsService,
    partnerCompanyAttendanceCountsService: PartnerCompanyAttendanceCountsService,
  ): Promise<
    | {
        updatedPartnerCompanyAttendance: PartnerCompanyAttendance[];
        updatedPartnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo[];
      }[]
    | undefined
  > {
    const tongPlaceDataByPartnerUUIDMap = new Map<
      string,
      TongPlaceAttendance[]
    >();
    updatedTongPlaceData.forEach((item) => {
      if (!item.partnerCompanyUUID) return;
      if (!tongPlaceDataByPartnerUUIDMap.has(item.partnerCompanyUUID)) {
        tongPlaceDataByPartnerUUIDMap.set(item.partnerCompanyUUID, [item]);
        return;
      }
      tongPlaceDataByPartnerUUIDMap.set(
        item.partnerCompanyUUID,
        tongPlaceDataByPartnerUUIDMap.get(item.partnerCompanyUUID).concat(item),
      );
    });
    if (!tongPlaceDataByPartnerUUIDMap.size) return;
    const updatedPartnerCompanyAttendanceResultList = await Promise.all(
      Array.from(tongPlaceDataByPartnerUUIDMap.entries()).map(
        ([partnerCompanyUUID, filteredPartnerCompanyData]) => {
          /**
           * updatePartnerCompanyAttendanceResult 생성부.
           */
          return Promise.all(
            filteredPartnerCompanyData.map((tongPlaceAttendance) => {
              const initData =
                tongPlaceAttendance.isFirstAttendance === false
                  ? {
                      targetDay: targetDay,
                      attendanceApproved: false,
                      partnerCompanyUUID: partnerCompanyUUID,
                      userUUID: (tongPlaceAttendance.user as User).uuid,
                      tongPlaceUUID: body.tongPlaceUUID,
                    }
                  : {
                      targetDay: targetDay,
                      attendanceApproved: false,
                      isFirstAttendance:
                        purpose === ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
                      partnerCompanyUUID: partnerCompanyUUID,
                      userUUID: (tongPlaceAttendance.user as User).uuid,
                      tongPlaceUUID: body.tongPlaceUUID,
                    };
              const findPartnerCompanyAttendanceDto =
                new FindPartnerCompanyAttendanceDto(initData);
              return this.upsertApprovePartnerCompanyAttendanceAndAttendanceInfo(
                findPartnerCompanyAttendanceDto,
                queryRunner,
              );
            }),
          );
        },
      ),
    );
    await Promise.all(
      Array.from(tongPlaceDataByPartnerUUIDMap.keys()).map(
        (partnerCompanyUUID, index) => {
          const updatedPartnerCompanyAttendanceResult =
            updatedPartnerCompanyAttendanceResultList[index];
          if (!updatedPartnerCompanyAttendanceResult) return;
          const updatedPartnerCompanyData =
            updatedPartnerCompanyAttendanceResult
              .filter((item) => item !== undefined && item !== null)
              .map((item) => item.updatedPartnerCompanyAttendance[0]);
          if (!updatedPartnerCompanyData) return;
          const updatePartnerCompanyAttendanceCountParams =
            this.updateAttendanceCountParamFactory<UpdatePartnerCompanyAttendanceCountDto>(
              UpdatePartnerCompanyAttendanceCountDto,
              updatedPartnerCompanyData,
              purpose,
              {
                targetDay: targetDay,
                counting: 0,
                administratorCounting: 0,
                commonMemberCounting: 0,
                firstAttendanceAdministratorCounting: 0,
                firstAttendanceCommonMemberCounting: 0,
                elderlyAdministratorCounting: 0,
                elderlyCommonMemberCounting: 0,
                partnerCompanyUUID,
                tongPlaceUUID: body.tongPlaceUUID,
              },
            );
          return Promise.all([
            // partner company attendance count update
            partnerCompanyAttendanceCountsService.updatePartnerCompanyAttendanceCount(
              updatePartnerCompanyAttendanceCountParams,
              queryRunner,
            ),
            // partner company permission, permission profile update
            ...Array.from(
              { length: updatedPartnerCompanyData.length },
              (_k, v) => {
                const findPartnerCompanyPermissionParams =
                  new FindPartnerCompanyPermissionDto({
                    userUUID: (updatedPartnerCompanyData[v].user as User).uuid,
                    role: updatedPartnerCompanyData[v].role,
                    state: PERMISSION_STATE.REQUESTED,
                    partnerCompanyUUID,
                  });
                return permissionsService.upsertPartnerCompanyPermissionAndPermissionProfile(
                  findPartnerCompanyPermissionParams,
                  new UpsertPartnerCompanyPermissionDto({
                    state: PERMISSION_STATE.ALLOWED,
                    role: findPartnerCompanyPermissionParams.role,
                    providerUUID: providerUUID,
                    userUUID: findPartnerCompanyPermissionParams.userUUID,
                    partnerCompanyUUID,
                  }),
                  queryRunner,
                );
              },
            ),
          ]);
        },
      ),
    );
    return updatedPartnerCompanyAttendanceResultList
      .filter((item) => item)
      .flat();
  }
  /**
   * 협력사 출근 정보와 권한 업데이트 하고 출근 승인 및 카운팅하는 함수.
   * @param updatedTongPlaceData
   * @param body
   * @param targetDay
   * @param permissionsService
   * @param queryRunner
   */
  async rejectPartnerCompanyAttendanceData(
    updatedTongPlaceData: TongPlaceAttendance[],
    body: UpdatePartnerCompanyAttendanceApproveDto,
    targetDay: Date,
    permissionsService: PermissionsService,
    queryRunner: QueryRunner,
  ) {
    const filteredPartnerCompanyData = updatedTongPlaceData.filter(
      (item) => item.partnerCompanyUUID === body.partnerCompanyUUID,
    );
    if (!filteredPartnerCompanyData.length) return;
    const updatedPartnerCompanyAttendanceResult = await Promise.all(
      Array.from({ length: filteredPartnerCompanyData.length }, (_k, v) => {
        const initData = {
          targetDay: targetDay,
          attendanceApproved: false,
          partnerCompanyUUID: body.partnerCompanyUUID,
          userUUID: (filteredPartnerCompanyData[v].user as User).uuid,
          tongPlaceUUID: body.tongPlaceUUID,
        };
        const findPartnerCompanyAttendanceParams =
          new FindPartnerCompanyAttendanceDto(initData);
        return this.rejectApprovePartnerCompanyAttendanceAndAttendanceInfo(
          findPartnerCompanyAttendanceParams,
          permissionsService,
          queryRunner,
        );
      }),
    );
    if (!updatedPartnerCompanyAttendanceResult) return;
    const updatedPartnerCompanyData = updatedPartnerCompanyAttendanceResult
      .filter((item) => item !== undefined && item !== null)
      .map((item) => item.updatedPartnerCompanyAttendance[0]);
    const updatedPartnerCompanyAttendanceInfoData =
      updatedPartnerCompanyAttendanceResult
        .filter((item) => item !== undefined && item !== null)
        .map((item) => item.updatedPartnerCompanyAttendanceInfo[0]);
    if (!updatedPartnerCompanyData) return;
    await Promise.all([
      ...Array.from(
        { length: updatedPartnerCompanyAttendanceInfoData.length },
        (_k, v) => {
          if (!updatedPartnerCompanyAttendanceInfoData[v]) return;
          return permissionsService.removePartnerCompanyPermissionAndPermissionProfile(
            updatedPartnerCompanyAttendanceInfoData[v],
            queryRunner,
          );
        },
      ),
    ]);

    return updatedPartnerCompanyAttendanceResult;
  }
  /**
   * 협력사 출근 정보와 권한 업데이트 하고 출근 승인 및 카운팅하는 함수.
   * @param updatedTongPlaceData
   * @param body
   * @param targetDay
   * @param purpose
   * @param queryRunner
   * @param providerUUID
   * @param permissionsService
   * @param partnerCompanyAttendanceCountsService
   */
  async updatePartnerCompanyAttendanceData(
    updatedTongPlaceData: TongPlaceAttendance[],
    body: UpdatePartnerCompanyAttendanceApproveDto,
    targetDay: Date,
    purpose: ATTENDANCE_APPROVE_ENUM,
    queryRunner: QueryRunner,
    providerUUID: string,
    permissionsService: PermissionsService,
    partnerCompanyAttendanceCountsService: PartnerCompanyAttendanceCountsService,
  ) {
    const filteredPartnerCompanyData = updatedTongPlaceData.filter(
      (item) => item.partnerCompanyUUID === body.partnerCompanyUUID,
    );
    if (!filteredPartnerCompanyData.length) return;
    const updatedPartnerCompanyAttendanceResult = await Promise.all(
      Array.from({ length: filteredPartnerCompanyData.length }, (_k, v) => {
        const initData =
          filteredPartnerCompanyData[v].isFirstAttendance === false
            ? {
                targetDay: targetDay,
                attendanceApproved: false,
                partnerCompanyUUID: body.partnerCompanyUUID,
                userUUID: (filteredPartnerCompanyData[v].user as User).uuid,
                tongPlaceUUID: body.tongPlaceUUID,
              }
            : {
                targetDay: targetDay,
                attendanceApproved: false,
                isFirstAttendance:
                  purpose === ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
                partnerCompanyUUID: body.partnerCompanyUUID,
                userUUID: (filteredPartnerCompanyData[v].user as User).uuid,
                tongPlaceUUID: body.tongPlaceUUID,
              };
        const findPartnerCompanyAttendanceParams =
          new FindPartnerCompanyAttendanceDto(initData);
        return this.upsertApprovePartnerCompanyAttendanceAndAttendanceInfo(
          findPartnerCompanyAttendanceParams,
          queryRunner,
        );
      }),
    );
    if (!updatedPartnerCompanyAttendanceResult) return;
    const updatedPartnerCompanyData = updatedPartnerCompanyAttendanceResult
      .filter((item) => item !== undefined && item !== null)
      .map((item) => item.updatedPartnerCompanyAttendance[0]);
    if (!updatedPartnerCompanyData) return;
    const updatePartnerCompanyAttendanceCountParams =
      this.updateAttendanceCountParamFactory<UpdatePartnerCompanyAttendanceCountDto>(
        UpdatePartnerCompanyAttendanceCountDto,
        updatedPartnerCompanyData,
        purpose,
        {
          targetDay: targetDay,
          counting: 0,
          administratorCounting: 0,
          commonMemberCounting: 0,
          firstAttendanceAdministratorCounting: 0,
          firstAttendanceCommonMemberCounting: 0,
          elderlyAdministratorCounting: 0,
          elderlyCommonMemberCounting: 0,
          partnerCompanyUUID: body.partnerCompanyUUID,
          tongPlaceUUID: body.tongPlaceUUID,
        },
      );
    await Promise.all([
      // partner company attendance count update
      partnerCompanyAttendanceCountsService.updatePartnerCompanyAttendanceCount(
        updatePartnerCompanyAttendanceCountParams,
        queryRunner,
      ),
      // partner company permission, permission profile update
      ...Array.from({ length: updatedPartnerCompanyData.length }, (_k, v) => {
        const findPartnerCompanyPermissionParams =
          new FindPartnerCompanyPermissionDto({
            userUUID: (updatedPartnerCompanyData[v].user as User).uuid,
            role: updatedPartnerCompanyData[v].role,
            state: PERMISSION_STATE.REQUESTED,
            partnerCompanyUUID: body.partnerCompanyUUID,
          });
        return permissionsService.upsertPartnerCompanyPermissionAndPermissionProfile(
          findPartnerCompanyPermissionParams,
          new UpsertPartnerCompanyPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: findPartnerCompanyPermissionParams.role,
            providerUUID: providerUUID,
            userUUID: findPartnerCompanyPermissionParams.userUUID,
            partnerCompanyUUID: body.partnerCompanyUUID,
          }),
          queryRunner,
        );
      }),
    ]);

    return updatedPartnerCompanyAttendanceResult;
  }
  /**
   * 현장 출근 정보 삭제 하는 함수(출근 거부에서. 취소는 다른 함수로 구현한다).
   * @param findTongPlaceAttendanceParams
   * @param queryRunner
   */
  async rejectTongPlaceAttendanceData(
    findTongPlaceAttendanceParams: FindTongPlaceAttendanceDto,
    permissionsService: PermissionsService,
    queryRunner: QueryRunner,
  ): Promise<
    Promise<{
      updatedTongPlaceAttendance: TongPlaceAttendance[];
      updatedTongPlaceAttendanceInfo: TongPlaceAttendanceInfo[];
      srcTongPlaceAttendance: Array<any>;
    }>
  > {
    const updatedTongPlaceAttendanceResult =
      await this.rejectApproveTongPlaceAttendanceAndAttendanceInfo(
        findTongPlaceAttendanceParams,
        permissionsService,
        queryRunner,
      );
    if (!updatedTongPlaceAttendanceResult)
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} update attendance.`,
      });
    return updatedTongPlaceAttendanceResult;
  }
  /**
   * 현장 출근 정보와 권한 업데이트 하고 출근 승인 및 카운팅하는 함수.
   * @param findTongPlaceAttendanceParams
   * @param targetDay
   * @param body
   * @param purpose
   * @param queryRunner
   * @param providerUUID
   * @param permissionsService
   * @param tongPlaceAttendanceCountsService
   */
  async updateTongPlaceAttendanceData(
    findTongPlaceAttendanceParams: FindTongPlaceAttendanceDto,
    targetDay: Date,
    body: UpdateOrganizationAttendanceApproveBaseDto,
    purpose: ATTENDANCE_APPROVE_ENUM,
    queryRunner: QueryRunner,
    providerUUID: string,
    permissionsService: PermissionsService,
    tongPlaceAttendanceCountsService: TongPlaceAttendanceCountsService,
  ): Promise<
    Promise<{
      updatedTongPlaceAttendance: TongPlaceAttendance[];
      updatedTongPlaceAttendanceInfo: TongPlaceAttendanceInfo[];
    }>
  > {
    const updatedTongPlaceAttendanceResult =
      await this.upsertApproveTongPlaceAttendanceAndAttendanceInfo(
        findTongPlaceAttendanceParams,
        queryRunner,
      );
    if (!updatedTongPlaceAttendanceResult)
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} update attendance.`,
      });
    const updatedTongPlaceData =
      updatedTongPlaceAttendanceResult.updatedTongPlaceAttendance;
    const updateTongPlaceAttendanceCountParams =
      this.updateAttendanceCountParamFactory<UpdateTongPlaceAttendanceCountDto>(
        UpdateTongPlaceAttendanceCountDto,
        updatedTongPlaceData,
        purpose,
        {
          targetDay: targetDay,
          counting: 0,
          administratorCounting: 0,
          commonMemberCounting: 0,
          firstAttendanceAdministratorCounting: 0,
          firstAttendanceCommonMemberCounting: 0,
          elderlyAdministratorCounting: 0,
          elderlyCommonMemberCounting: 0,
          tongPlaceUUID: body.tongPlaceUUID,
        },
      );
    await Promise.all([
      // tong place attendance count update
      tongPlaceAttendanceCountsService.updateTongPlaceAttendanceCount(
        updateTongPlaceAttendanceCountParams,
        queryRunner,
      ),
      // tong place permission, permission profile update
      ...Array.from({ length: updatedTongPlaceData.length }, (_k, v) => {
        const findTongPlacePermissionParams = new FindTongPlacePermissionDto({
          userUUID: (updatedTongPlaceData[v].user as User).uuid,
          role: updatedTongPlaceData[v].role,
          state: PERMISSION_STATE.REQUESTED,
          tongPlaceUUID: body.tongPlaceUUID,
        });
        return permissionsService.upsertTongPlacePermissionAndPermissionProfile(
          findTongPlacePermissionParams,
          new UpsertTongPlacePermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: findTongPlacePermissionParams.role,
            providerUUID: providerUUID,
            userUUID: findTongPlacePermissionParams.userUUID,
            tongPlaceUUID: body.tongPlaceUUID,
          }),
          updatedTongPlaceData[v].contractorUUID,
          updatedTongPlaceData[v].partnerCompanyUUID,
          queryRunner,
        );
      }),
      // team permission, permission profile update
      ...Array.from({ length: updatedTongPlaceData.length }, (_k, v) => {
        const findTeamPermissionParams = new FindTeamPermissionDto({
          userUUID: (updatedTongPlaceData[v].user as User).uuid,
          role: updatedTongPlaceData[v].role,
          state: PERMISSION_STATE.REQUESTED,
          teamUUID: updatedTongPlaceData[v].team.uuid,
        });
        return permissionsService.upsertTeamPermissionAndPermissionProfile(
          findTeamPermissionParams,
          new UpsertTeamPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: findTeamPermissionParams.role,
            providerUUID: providerUUID,
            userUUID: findTeamPermissionParams.userUUID,
            teamUUID: findTeamPermissionParams.teamUUID,
          }),
          queryRunner,
        );
      }),
    ]);
    return updatedTongPlaceAttendanceResult;
  }
  async findMyTodayApprovedTongPlaceAttendanceByTongPlaceUUID(
    myUUID: string,
    tongPlace: TongPlace,
    queryRunner?: QueryRunner,
  ) {
    const params = new FindTongPlaceAttendanceDto({
      userUUID: myUUID,
      tongPlaceUUID: tongPlace.uuid,
      targetDay: moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate(),
      attendanceApproved: true,
    });
    return this.tongPlaceAttendancesService.findOneTongPlaceAttendance(
      params,
      queryRunner,
    );
  }
  async findMyTodayApprovedTongPlaceAttendanceByTongPlaces(
    myUUID: string,
    tongPlaces: TongPlace[],
    queryRunner?: QueryRunner,
  ) {
    const params = tongPlaces.map(
      (tongPlace) =>
        new FindTongPlaceAttendanceDto({
          userUUID: myUUID,
          tongPlaceUUID: tongPlace.uuid,
          targetDay: moment
            .tz(new Date(), tongPlace.timeZoneLocale)
            .startOf('day')
            .toDate(),
          attendanceApproved: true,
        }),
    );
    return this.tongPlaceAttendancesService.findOneTongPlaceAttendancesByMultipleFindTongPlaceAttendanceDto(
      params,
      queryRunner,
    );
  }

  async updateApprovedContractorAttendanceDataWhenChangeContractorRole(
    userProfile: Profile,
    contractorPermission: ContractorPermission,
    contractorAttendanceList: ContractorAttendance[],
    params: FindContractorPermissionParamsDto,
    body: ManageContractorPermissionBodyDto,
    contractorAttendanceCountsService: ContractorAttendanceCountsService,
    queryRunner?: QueryRunner,
  ) {
    const birthDay = userProfile.birthDay;
    const isBirthDay = userProfile.birthDay !== null;
    const is65Age = isBirthDay
      ? differenceInYears(new Date(), new Date(birthDay)) >= 65
      : false;
    const administratorRole = [
      USER_TYPE.ADMIN,
      USER_TYPE.OWNER,
      USER_TYPE.CO_OWNER,
      USER_TYPE.MANAGER,
    ];
    const isAdmin = administratorRole.includes(
      USER_TYPE[contractorPermission.role],
    );
    const nextRoleIsCommonMember = body.role === USER_TYPE.COMMON_MEMBER;
    const currentRoleGroupIndex = isAdmin ? 0 : 1;
    const nextRoleGroupIndex = administratorRole.includes(USER_TYPE[body.role])
      ? 0
      : 1;
    if (currentRoleGroupIndex === nextRoleGroupIndex) {
      // 관리자 <-> 근로자 권한 변경이 아니라 관리자에서 관리자로 권한이 변경된 경우는 카운트를 수정할 필요 없다.
      // ex. manager 에서 co-owner 가 되는 경우
      return;
    }
    if (body.role === USER_TYPE.VIEWER) return;
    const countedContractorAttendanceList = contractorAttendanceList.filter(
      (contractorAttendance) => contractorAttendance.attendanceApproved,
    );
    if (isAdmin && nextRoleIsCommonMember) {
      await Promise.all([
        ...countedContractorAttendanceList.map((contractorAttendance) => {
          const commonMemberIncreaseContractorAttendanceCountParams =
            new UpdateContractorAttendanceCountDto({
              targetDay: new Date(contractorAttendance.attendanceDateLocal),
              administratorCounting: undefined,
              commonMemberCounting: 1,
              firstAttendanceAdministratorCounting: undefined,
              firstAttendanceCommonMemberCounting:
                contractorAttendance.isFirstAttendance === true ? 1 : undefined,
              elderlyAdministratorCounting: undefined,
              elderlyCommonMemberCounting: is65Age ? 1 : undefined,
              contractorUUID: params.contractorUUID,
              tongPlaceUUID:
                getTongPlaceUUIDFromHongTongAttendanceEntity(
                  contractorAttendance,
                ),
            });
          return contractorAttendanceCountsService.increaseContractorAttendanceCount(
            commonMemberIncreaseContractorAttendanceCountParams,
            queryRunner,
          );
        }),
        ...countedContractorAttendanceList.map((contractorAttendance) => {
          const commonMemberDecreaseContractorAttendanceCountParams =
            new UpdateContractorAttendanceCountDto({
              targetDay: new Date(contractorAttendance.attendanceDateLocal),
              administratorCounting: 1,
              commonMemberCounting: undefined,
              firstAttendanceAdministratorCounting:
                contractorAttendance.isFirstAttendance === true ? 1 : undefined,
              firstAttendanceCommonMemberCounting: undefined,
              elderlyAdministratorCounting: is65Age ? 1 : undefined,
              elderlyCommonMemberCounting: undefined,
              contractorUUID: params.contractorUUID,
              tongPlaceUUID:
                getTongPlaceUUIDFromHongTongAttendanceEntity(
                  contractorAttendance,
                ),
            });
          return contractorAttendanceCountsService.decreaseContractorAttendanceCount(
            commonMemberDecreaseContractorAttendanceCountParams,
            queryRunner,
          );
        }),
      ]);
    } else if (!isAdmin && !nextRoleIsCommonMember) {
      const result = await Promise.all([
        ...countedContractorAttendanceList.map((contractorAttendance) => {
          const administratorIncreaseContractorAttendanceCountParams =
            new UpdateContractorAttendanceCountDto({
              targetDay: new Date(contractorAttendance.attendanceDateLocal),
              administratorCounting: 1,
              commonMemberCounting: undefined,
              firstAttendanceAdministratorCounting:
                contractorAttendance.isFirstAttendance === true ? 1 : undefined,
              firstAttendanceCommonMemberCounting: undefined,
              elderlyAdministratorCounting: is65Age ? 1 : undefined,
              elderlyCommonMemberCounting: undefined,
              contractorUUID: params.contractorUUID,
              tongPlaceUUID:
                getTongPlaceUUIDFromHongTongAttendanceEntity(
                  contractorAttendance,
                ),
            });

          return contractorAttendanceCountsService.increaseContractorAttendanceCount(
            administratorIncreaseContractorAttendanceCountParams,
            queryRunner,
          );
        }),
        ...countedContractorAttendanceList.map((contractorAttendance) => {
          const administratorMemberDecreaseContractorAttendanceCountParams =
            new UpdateContractorAttendanceCountDto({
              targetDay: new Date(contractorAttendance.attendanceDateLocal),
              administratorCounting: undefined,
              commonMemberCounting: 1,
              firstAttendanceAdministratorCounting: undefined,
              firstAttendanceCommonMemberCounting:
                contractorAttendance.isFirstAttendance === true ? 1 : undefined,
              elderlyAdministratorCounting: undefined,
              elderlyCommonMemberCounting: is65Age ? 1 : undefined,
              contractorUUID: params.contractorUUID,
              tongPlaceUUID:
                getTongPlaceUUIDFromHongTongAttendanceEntity(
                  contractorAttendance,
                ),
            });
          return contractorAttendanceCountsService.decreaseContractorAttendanceCount(
            administratorMemberDecreaseContractorAttendanceCountParams,
            queryRunner,
          );
        }),
      ]);
    }
  }
  async updateApprovedPartnerCompanyAttendanceDataWhenChangePartnerCompanyRole(
    userProfile: Profile,
    partnerCompanyPermission: PartnerCompanyPermission,
    partnerCompanyAttendanceList: PartnerCompanyAttendance[],
    params: FindPartnerCompanyPermissionParamsDto,
    body: ManagePartnerCompanyPermissionBodyDto,
    partnerCompanyAttendanceCountsService: PartnerCompanyAttendanceCountsService,
    queryRunner?: QueryRunner,
  ) {
    const birthDay = userProfile.birthDay;
    const isBirthDay = userProfile.birthDay !== null;
    const is65Age = isBirthDay
      ? differenceInYears(new Date(), new Date(birthDay)) >= 65
      : false;
    const administratorRole = [
      USER_TYPE.ADMIN,
      USER_TYPE.OWNER,
      USER_TYPE.CO_OWNER,
      USER_TYPE.MANAGER,
    ];
    const isAdmin = administratorRole.includes(
      USER_TYPE[partnerCompanyPermission.role],
    );
    const nextRoleIsCommonMember = body.role === USER_TYPE.COMMON_MEMBER;
    const currentRoleGroupIndex = isAdmin ? 0 : 1;
    const nextRoleGroupIndex = administratorRole.includes(USER_TYPE[body.role])
      ? 0
      : 1;
    if (currentRoleGroupIndex === nextRoleGroupIndex) {
      // 관리자 <-> 근로자 권한 변경이 아니라 관리자에서 관리자로 권한이 변경된 경우는 카운트를 수정할 필요 없다.
      // ex. manager 에서 co-owner 가 되는 경우
      return;
    }
    if (body.role === USER_TYPE.VIEWER) return;
    const countedPartnerCompanyAttendanceList =
      partnerCompanyAttendanceList.filter(
        (partnerCompanyAttendance) =>
          partnerCompanyAttendance.attendanceApproved,
      );
    if (isAdmin && nextRoleIsCommonMember) {
      await Promise.all([
        ...countedPartnerCompanyAttendanceList.map(
          (partnerCompanyAttendance) => {
            const commonMemberIncreasePartnerCompanyAttendanceCountParams =
              new UpdatePartnerCompanyAttendanceCountDto({
                targetDay: new Date(
                  partnerCompanyAttendance.attendanceDateLocal,
                ),
                administratorCounting: undefined,
                commonMemberCounting: 1,
                firstAttendanceAdministratorCounting: undefined,
                firstAttendanceCommonMemberCounting:
                  partnerCompanyAttendance.isFirstAttendance === true
                    ? 1
                    : undefined,
                elderlyAdministratorCounting: undefined,
                elderlyCommonMemberCounting: is65Age ? 1 : undefined,
                partnerCompanyUUID: params.partnerCompanyUUID,
                tongPlaceUUID: getTongPlaceUUIDFromHongTongAttendanceEntity(
                  partnerCompanyAttendance,
                ),
              });
            return partnerCompanyAttendanceCountsService.increasePartnerCompanyAttendanceCount(
              commonMemberIncreasePartnerCompanyAttendanceCountParams,
              queryRunner,
            );
          },
        ),
        ...countedPartnerCompanyAttendanceList.map(
          (partnerCompanyAttendance) => {
            const commonMemberDecreasePartnerCompanyAttendanceCountParams =
              new UpdatePartnerCompanyAttendanceCountDto({
                targetDay: new Date(
                  partnerCompanyAttendance.attendanceDateLocal,
                ),
                administratorCounting: 1,
                commonMemberCounting: undefined,
                firstAttendanceAdministratorCounting:
                  partnerCompanyAttendance.isFirstAttendance === true
                    ? 1
                    : undefined,
                firstAttendanceCommonMemberCounting: undefined,
                elderlyAdministratorCounting: is65Age ? 1 : undefined,
                elderlyCommonMemberCounting: undefined,
                partnerCompanyUUID: params.partnerCompanyUUID,
                tongPlaceUUID: getTongPlaceUUIDFromHongTongAttendanceEntity(
                  partnerCompanyAttendance,
                ),
              });
            return partnerCompanyAttendanceCountsService.decreasePartnerCompanyAttendanceCount(
              commonMemberDecreasePartnerCompanyAttendanceCountParams,
              queryRunner,
            );
          },
        ),
      ]);
    } else if (!isAdmin && !nextRoleIsCommonMember) {
      await Promise.all([
        ...countedPartnerCompanyAttendanceList.map(
          (partnerCompanyAttendance) => {
            const administratorIncreasePartnerCompanyAttendanceCountParams =
              new UpdatePartnerCompanyAttendanceCountDto({
                targetDay: new Date(
                  partnerCompanyAttendance.attendanceDateLocal,
                ),
                administratorCounting: 1,
                commonMemberCounting: undefined,
                firstAttendanceAdministratorCounting:
                  partnerCompanyAttendance.isFirstAttendance === true
                    ? 1
                    : undefined,
                firstAttendanceCommonMemberCounting: undefined,
                elderlyAdministratorCounting: is65Age ? 1 : undefined,
                elderlyCommonMemberCounting: undefined,
                partnerCompanyUUID: params.partnerCompanyUUID,
                tongPlaceUUID: getTongPlaceUUIDFromHongTongAttendanceEntity(
                  partnerCompanyAttendance,
                ),
              });

            return partnerCompanyAttendanceCountsService.increasePartnerCompanyAttendanceCount(
              administratorIncreasePartnerCompanyAttendanceCountParams,
              queryRunner,
            );
          },
        ),
        ...countedPartnerCompanyAttendanceList.map(
          (partnerCompanyAttendance) => {
            const administratorMemberDecreasePartnerCompanyAttendanceCountParams =
              new UpdatePartnerCompanyAttendanceCountDto({
                targetDay: new Date(
                  partnerCompanyAttendance.attendanceDateLocal,
                ),
                administratorCounting: undefined,
                commonMemberCounting: 1,
                firstAttendanceAdministratorCounting: undefined,
                firstAttendanceCommonMemberCounting:
                  partnerCompanyAttendance.isFirstAttendance === true
                    ? 1
                    : undefined,
                elderlyAdministratorCounting: undefined,
                elderlyCommonMemberCounting: is65Age ? 1 : undefined,
                partnerCompanyUUID: params.partnerCompanyUUID,
                tongPlaceUUID: getTongPlaceUUIDFromHongTongAttendanceEntity(
                  partnerCompanyAttendance,
                ),
              });
            return partnerCompanyAttendanceCountsService.decreasePartnerCompanyAttendanceCount(
              administratorMemberDecreasePartnerCompanyAttendanceCountParams,
              queryRunner,
            );
          },
        ),
      ]);
    }
  }

  private isContractorAttendance(
    hongTongAttendanceEntity: HongTongAttendanceEntity,
  ): hongTongAttendanceEntity is ContractorAttendance {
    return hongTongAttendanceEntity instanceof ContractorAttendance;
  }

  private isPartnerCompanyAttendance(
    hongTongAttendanceEntity: HongTongAttendanceEntity,
  ): hongTongAttendanceEntity is PartnerCompanyAttendance {
    return hongTongAttendanceEntity instanceof PartnerCompanyAttendance;
  }

  private isTongPlaceAttendance(
    hongTongAttendanceEntity: HongTongAttendanceEntity,
  ): hongTongAttendanceEntity is TongPlaceAttendance {
    return hongTongAttendanceEntity instanceof TongPlaceAttendance;
  }
}
