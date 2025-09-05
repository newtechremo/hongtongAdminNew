import { QueryRunner } from 'typeorm';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import { CreateTongPlaceAttendanceBodyDto } from '../../attendances/dto/create-attendance.dto';
import {
  CreateContractorPermissionDto,
  CreatePartnerCompanyPermissionDto,
  CreateTeamPermissionDto,
  CreateTongPlacePermissionDto,
} from '../../permissions/dto/create-permission.dto';
import { PermissionsService } from '../../permissions/permissions.service';
import { ATTENDANCE_COMPANY_TYPE } from '../../tong-place-attendance-infos/enum/affiliated-company-type';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { Request } from 'express';
import { BadRequestException } from '@nestjs/common';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';
import {
  FindContractorPermissionDto,
  FindPartnerCompanyPermissionDto,
  FindTeamPermissionDto,
  FindTongPlacePermissionDto,
} from '../../permissions/dto/find-permission.dto';
import { UpsertTongPlacePermissionDto } from '../../tong-place-permissions/dto/upsert-tong-place-permission.dto';
import { TongPlaceAttendancesService } from '../tong-place-attendances.service';
import { FindTongPlaceAttendanceDto } from '../../attendances/dto/find-attendance.dto';
import { TeamPermissionsService } from '../../team-permissions/team-permissions.service';
import { ContractorPermissionsService } from '../../contractor-permissions/contractor-permissions.service';
import { PartnerCompanyPermissionsService } from '../../partner-company-permissions/partner-company-permissions.service';
import { TongPlacePermissionsService } from '../../tong-place-permissions/tong-place-permissions.service';
import { ContractorPermission } from '../../contractor-permissions/entities/contractor-permission.entity';
import { PartnerCompanyPermission } from '../../partner-company-permissions/entities/partner-company-permission.entity';
import { TongPlacePermission } from '../../tong-place-permissions/entities/tong-place-permission.entity';
import {
  CreateContractorPermissionProfileDto,
  CreatePartnerCompanyPermissionProfileDto,
  CreateTeamPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from '../../permissions/dto/create-permission-profile.dto';
import { HongTongPermissionEntity } from '../../../base/hongTongBaseEntity';
import { TeamPermission } from '../../team-permissions/entities/team-permission.entity';

export const getPermission = <T extends HongTongPermissionEntity>(
  permissions: T[],
): T | null => {
  if (permissions.length >= 2) {
    const viewerPermission = permissions.filter(
      (item) => item.role === USER_TYPE.VIEWER,
    );
    return !viewerPermission.length ? permissions[0] : viewerPermission[0];
  } else if (permissions.length === 1) return permissions[0];
  return null;
};
// 현장 찾아 출근하기에서 사용
export const attendancePermissionCheck = async (
  body: CreateTongPlaceAttendanceBodyDto,
  req: Request,
  tongPlaceAttendancesService: TongPlaceAttendancesService,
  permissionsService: PermissionsService,
  contractorPermissionsService: ContractorPermissionsService,
  partnerCompanyPermissionsService: PartnerCompanyPermissionsService,
  tongPlacePermissionsService: TongPlacePermissionsService,
  teamPermissionsService: TeamPermissionsService,
  queryRunner?: QueryRunner,
) => {
  const userUUID = req.decodedToken.user.user.uuid;

  // let contractorPermission: ContractorPermission;
  // let partnerCompanyPermission: PartnerCompanyPermission;
  // let tongPlacePermission: TongPlacePermission;
  // let teamPermission: TeamPermission;

  const findContractorPermissionParam = new FindContractorPermissionDto();
  findContractorPermissionParam.userUUID = userUUID;
  findContractorPermissionParam.contractorUUID = body.contractorUUID;
  const findPartnerCompanyPermissionParam =
    new FindPartnerCompanyPermissionDto();
  findPartnerCompanyPermissionParam.userUUID = userUUID;
  findPartnerCompanyPermissionParam.partnerCompanyUUID =
    body.partnerCompanyUUID;
  const findTongPlacePermissionParam = new FindTongPlacePermissionDto();
  findTongPlacePermissionParam.userUUID = userUUID;
  findTongPlacePermissionParam.tongPlaceUUID = body.tongPlaceUUID;
  const findTeamPermissionParams = new FindTeamPermissionDto();
  findTeamPermissionParams.userUUID = userUUID;
  findTeamPermissionParams.teamUUID = body.teamUUID;

  const contractorPermissions = body.contractorUUID
    ? await contractorPermissionsService.findAllContractorPermission(
        findContractorPermissionParam,
        true,
        queryRunner,
      )
    : [];
  const partnerCompanyPermissions = body.partnerCompanyUUID
    ? await partnerCompanyPermissionsService.findAllPartnerCompanyPermission(
        findPartnerCompanyPermissionParam,
        true,
        queryRunner,
      )
    : [];
  const tongPlacePermissions =
    await tongPlacePermissionsService.findAllTongPlacePermission(
      findTongPlacePermissionParam,
      true,
      queryRunner,
    );
  const teamPermissions = await teamPermissionsService.findAllTeamPermission(
    findTeamPermissionParams,
    true,
    queryRunner,
  );

  /**
   * resource permission 정리
   * permission 의 길이가 2면 VIEWER permission 을 찾아서 세팅
   * permission 의 길이가 1이면 [0]번째 permission 을 세팅
   * permission 의 길이가 0이면 null 세팅
   */
  let contractorPermission: ContractorPermission | null =
    getPermission<ContractorPermission>(contractorPermissions);
  let partnerCompanyPermission: PartnerCompanyPermission | null =
    getPermission<PartnerCompanyPermission>(partnerCompanyPermissions);
  let tongPlacePermission: TongPlacePermission | null =
    getPermission<TongPlacePermission>(tongPlacePermissions);
  let teamPermission: TeamPermission | null =
    getPermission<TeamPermission>(teamPermissions);

  // latest tong place attendance 의 teamUUID 와 body 의 teamUUID 가 다르면
  // 기존 팀 권한 삭제 후 새로운 팀 생성
  const latestTongPlaceAttendance =
    await tongPlaceAttendancesService.findLatestTongPlaceAttendance(
      new FindTongPlaceAttendanceDto({
        userUUID: userUUID,
        tongPlaceUUID: body.tongPlaceUUID,
      }),
    );
  if (latestTongPlaceAttendance) {
    const latestTeamUUID = latestTongPlaceAttendance.team.uuid;
    if (body.teamUUID !== latestTeamUUID) {
      // 기존 팀 권한 삭제
      const removeTeamFindParams = new FindTeamPermissionDto();
      removeTeamFindParams.userUUID = userUUID;
      removeTeamFindParams.teamUUID = latestTeamUUID;
      await permissionsService.removeTeamPermissionAndPermissionProfile(
        removeTeamFindParams,
        queryRunner,
      );
      // 새로운 팀 권한 생성
      const createTeamPermissionParams = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.REQUESTED,
        role: body.role ? body.role : USER_TYPE.COMMON_MEMBER,
        jobTitleUUID: body.jobTitleUUID,
        teamUUID: body.teamUUID,
        userUUID: userUUID,
      });
      const createTeamPermission =
        await permissionsService.teamPermissionAndPermissionProfile(
          createTeamPermissionParams,
          new CreateTeamPermissionProfileDto({
            ...createTeamPermissionParams,
            teamUUID: body.teamUUID,
          }),
          queryRunner,
        );
      teamPermission = createTeamPermission.teamPermission;
    }
  }
  if (!teamPermission) {
    const createTeamPermissionParams = new CreateTeamPermissionDto({
      state: PERMISSION_STATE.REQUESTED,
      role: body.role ? body.role : USER_TYPE.COMMON_MEMBER,
      jobTitleUUID: body.jobTitleUUID,
      teamUUID: body.teamUUID,
      userUUID: userUUID,
    });
    const createTeamPermission =
      await permissionsService.teamPermissionAndPermissionProfile(
        createTeamPermissionParams,
        new CreateTeamPermissionProfileDto({
          ...createTeamPermissionParams,
          teamUUID: body.teamUUID,
        }),
        queryRunner,
      );
    teamPermission = createTeamPermission.teamPermission;
  }

  if (body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR) {
    const contractorPermissionAndProfile =
      await permissionsService.contractorPermissionAndPermissionProfile(
        new CreateContractorPermissionDto({
          state: contractorPermission
            ? contractorPermission.state
            : PERMISSION_STATE.REQUESTED,
          role: contractorPermission
            ? contractorPermission.role
            : body.role
            ? body.role
            : USER_TYPE.COMMON_MEMBER,
          jobTitleUUID: body.jobTitleUUID,
          teamUUID: body.teamUUID,
          userUUID: userUUID,
          contractorUUID: body.contractorUUID,
        }),
        new CreateContractorPermissionProfileDto({
          state: contractorPermission
            ? contractorPermission.state
            : PERMISSION_STATE.REQUESTED,
          jobTitleUUID: body.jobTitleUUID,
          teamUUID: body.teamUUID,
          userUUID: userUUID,
          contractorUUID: body.contractorUUID,
        }),
        queryRunner,
      );
    contractorPermission = contractorPermissionAndProfile.contractorPermission;

    const tongPlacePermissionAndProfile =
      await permissionsService.tongPlacePermissionAndPermissionProfile(
        new CreateTongPlacePermissionDto({
          state: tongPlacePermission
            ? tongPlacePermission.state
            : PERMISSION_STATE.REQUESTED,
          role: tongPlacePermission
            ? tongPlacePermission.role
            : body.role
            ? body.role
            : USER_TYPE.COMMON_MEMBER,
          jobTitleUUID: body.jobTitleUUID,
          teamUUID: body.teamUUID,
          userUUID: userUUID,
          tongPlaceUUID: body.tongPlaceUUID,
        }),
        new CreateTongPlacePermissionProfileDto({
          state: tongPlacePermission
            ? tongPlacePermission.state
            : PERMISSION_STATE.REQUESTED,
          affiliation: body.affiliatedCompany,
          jobTitleUUID: body.jobTitleUUID,
          teamUUID: body.teamUUID,
          userUUID: userUUID,
          tongPlaceUUID: body.tongPlaceUUID,
          contractorUUID: body.contractorUUID,
          partnerCompanyUUID: null,
        }),
        queryRunner,
      );
    tongPlacePermission = tongPlacePermissionAndProfile.tongPlacePermission;
  } else if (
    body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
  ) {
    /**
     * @TODO 협력사 출근시 시공사 UUID 미세팅하는 규칙으로 변경 되었으므로 필요없는 코드.
     * 하지만 기존 다른곳에서 사용중인 시나리오에 문제 있을 수 있으므로 확인 후 삭제하도록 한다.
     */
    // if (body.contractorUUID) {
    //   const contractorPermissionAndProfile =
    //     await permissionsService.contractorPermissionAndPermissionProfile(
    //       new CreateContractorPermissionDto({
    //         state: contractorPermission
    //           ? contractorPermission.state
    //           : PERMISSION_STATE.REQUESTED,
    //         role: contractorPermission
    //           ? contractorPermission.role
    //           : body.role
    //           ? body.role
    //           : USER_TYPE.COMMON_MEMBER,
    //         jobTitleUUID: body.jobTitleUUID,
    //         teamUUID: body.teamUUID,
    //         userUUID: userUUID,
    //         contractorUUID: body.contractorUUID,
    //       }),
    //       new CreateContractorPermissionProfileDto({
    //         state: contractorPermission
    //           ? contractorPermission.state
    //           : PERMISSION_STATE.REQUESTED,
    //         jobTitleUUID: body.jobTitleUUID,
    //         teamUUID: body.teamUUID,
    //         userUUID: userUUID,
    //         contractorUUID: body.contractorUUID,
    //       }),
    //       queryRunner,
    //     );
    //   contractorPermission =
    //     contractorPermissionAndProfile.contractorPermission;
    // }

    const partnerCompanyPermissionAndProfile =
      await permissionsService.partnerCompanyPermissionAndPermissionProfile(
        new CreatePartnerCompanyPermissionDto({
          state: partnerCompanyPermission
            ? partnerCompanyPermission.state
            : PERMISSION_STATE.REQUESTED,
          role: partnerCompanyPermission
            ? partnerCompanyPermission.role
            : body.role
            ? body.role
            : USER_TYPE.COMMON_MEMBER,
          jobTitleUUID: body.jobTitleUUID,
          teamUUID: body.teamUUID,
          userUUID: userUUID,
          partnerCompanyUUID: body.partnerCompanyUUID,
        }),
        new CreatePartnerCompanyPermissionProfileDto({
          state: partnerCompanyPermission
            ? partnerCompanyPermission.state
            : PERMISSION_STATE.REQUESTED,
          jobTitleUUID: body.jobTitleUUID,
          teamUUID: body.teamUUID,
          userUUID: userUUID,
          partnerCompanyUUID: body.partnerCompanyUUID,
        }),
        queryRunner,
      );
    partnerCompanyPermission =
      partnerCompanyPermissionAndProfile.partnerCompanyPermission;

    const tongPlacePermissionAndProfile =
      await permissionsService.tongPlacePermissionAndPermissionProfile(
        new CreateTongPlacePermissionDto({
          state: tongPlacePermission
            ? tongPlacePermission.state
            : PERMISSION_STATE.REQUESTED,
          role: tongPlacePermission
            ? tongPlacePermission.role
            : body.role
            ? body.role
            : USER_TYPE.COMMON_MEMBER,
          jobTitleUUID: body.jobTitleUUID,
          teamUUID: body.teamUUID,
          userUUID: userUUID,
          tongPlaceUUID: body.tongPlaceUUID,
        }),
        new CreateTongPlacePermissionProfileDto({
          state: tongPlacePermission
            ? tongPlacePermission.state
            : PERMISSION_STATE.REQUESTED,
          affiliation: body.affiliatedCompany,
          jobTitleUUID: body.jobTitleUUID,
          teamUUID: body.teamUUID,
          userUUID: userUUID,
          tongPlaceUUID: body.tongPlaceUUID,
          contractorUUID: body.contractorUUID ? body.contractorUUID : null,
          partnerCompanyUUID: body.partnerCompanyUUID,
        }),
        queryRunner,
      );
    tongPlacePermission = tongPlacePermissionAndProfile.tongPlacePermission;
  } else if (
    body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.TONG_PLACE
  ) {
    const tongPlacePermissionAndProfile =
      await permissionsService.tongPlacePermissionAndPermissionProfile(
        new CreateTongPlacePermissionDto({
          state: tongPlacePermission
            ? tongPlacePermission.state
            : PERMISSION_STATE.REQUESTED,
          role: tongPlacePermission
            ? tongPlacePermission.role
            : body.role
            ? body.role
            : USER_TYPE.COMMON_MEMBER,
          jobTitleUUID: body.jobTitleUUID,
          teamUUID: body.teamUUID,
          userUUID: userUUID,
          tongPlaceUUID: body.tongPlaceUUID,
        }),
        new CreateTongPlacePermissionProfileDto({
          state: tongPlacePermission
            ? tongPlacePermission.state
            : PERMISSION_STATE.REQUESTED,
          affiliation: body.affiliatedCompany,
          jobTitleUUID: body.jobTitleUUID,
          teamUUID: body.teamUUID,
          userUUID: userUUID,
          tongPlaceUUID: body.tongPlaceUUID,
        }),
        queryRunner,
      );
    tongPlacePermission = tongPlacePermissionAndProfile.tongPlacePermission;
  }

  return {
    contractorPermission,
    partnerCompanyPermission,
    tongPlacePermission,
    teamPermission,
  };
};

// 내 현장 출근에서 사용
export const attendanceWithLatestAttendancePermissionCheck = async (
  body: CreateTongPlaceAttendanceBodyDto,
  req: Request,
  permissionsService: PermissionsService,
  contractorPermissionsService: ContractorPermissionsService,
  partnerCompanyPermissionsService: PartnerCompanyPermissionsService,
  tongPlacePermissionsService: TongPlacePermissionsService,
  queryRunner?: QueryRunner,
) => {
  const userUUID = req.decodedToken.user.user.uuid;
  const permission = req.decodedToken.user.permission;

  // let contractorPermission: ContractorPermission;
  // let partnerCompanyPermission: PartnerCompanyPermission;
  // let tongPlacePermission: TongPlacePermission;

  const findContractorPermissionParam = new FindContractorPermissionDto();
  findContractorPermissionParam.userUUID = userUUID;
  findContractorPermissionParam.contractorUUID = body.contractorUUID;
  findContractorPermissionParam.state = PERMISSION_STATE.ALLOWED;
  const findPartnerCompanyPermissionParam =
    new FindPartnerCompanyPermissionDto();
  findPartnerCompanyPermissionParam.userUUID = userUUID;
  findPartnerCompanyPermissionParam.partnerCompanyUUID =
    body.partnerCompanyUUID;
  findPartnerCompanyPermissionParam.state = PERMISSION_STATE.ALLOWED;
  const findTongPlacePermissionParam = new FindTongPlacePermissionDto();
  findTongPlacePermissionParam.userUUID = userUUID;
  findTongPlacePermissionParam.tongPlaceUUID = body.tongPlaceUUID;
  findTongPlacePermissionParam.state = PERMISSION_STATE.ALLOWED;

  const contractorPermissions = body.contractorUUID
    ? await contractorPermissionsService.findAllContractorPermission(
        findContractorPermissionParam,
        true,
        queryRunner,
      )
    : [];
  const partnerCompanyPermissions = body.partnerCompanyUUID
    ? await partnerCompanyPermissionsService.findAllPartnerCompanyPermission(
        findPartnerCompanyPermissionParam,
        true,
        queryRunner,
      )
    : [];
  const tongPlacePermissions =
    await tongPlacePermissionsService.findAllTongPlacePermission(
      findTongPlacePermissionParam,
      true,
      queryRunner,
    );

  /**
   * resource permission 정리
   * permission 의 길이가 2면 VIEWER permission 을 찾아서 세팅
   * permission 의 길이가 1이면 [0]번째 permission 을 세팅
   * permission 의 길이가 0이면 null 세팅
   */
  const contractorPermission: ContractorPermission | null =
    getPermission<ContractorPermission>(contractorPermissions);
  const partnerCompanyPermission: PartnerCompanyPermission | null =
    getPermission<PartnerCompanyPermission>(partnerCompanyPermissions);
  const tongPlacePermission: TongPlacePermission | null =
    getPermission<TongPlacePermission>(tongPlacePermissions);

  if (!permission.TongPlace || !permission.TongPlace[body.tongPlaceUUID]) {
    if (!tongPlacePermission) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} need approval for the first tong place attendance.`,
      });
    } else {
      // upsert tong place permission, permission profile
      const findTongPlacePermissionParams = new FindTongPlacePermissionDto({
        userUUID: userUUID,
        tongPlaceUUID: body.tongPlaceUUID,
        role: tongPlacePermission.role,
        state: PERMISSION_STATE.ALLOWED,
      });
      await permissionsService.upsertTongPlacePermissionAndPermissionProfile(
        findTongPlacePermissionParams,
        new UpsertTongPlacePermissionDto({
          userUUID: findTongPlacePermissionParams.userUUID,
          tongPlaceUUID: findTongPlacePermissionParams.tongPlaceUUID,
          role: findTongPlacePermissionParams.role,
        }),
        body.contractorUUID ? body.contractorUUID : null,
        body.partnerCompanyUUID ? body.partnerCompanyUUID : null,
        queryRunner,
      );
    }
  } else {
    // upsert tong place permission, permission profile
    const findTongPlacePermissionParams = new FindTongPlacePermissionDto({
      userUUID: userUUID,
      tongPlaceUUID: body.tongPlaceUUID,
      role: permission.TongPlace[body.tongPlaceUUID].includes(USER_TYPE.VIEWER)
        ? USER_TYPE.VIEWER
        : permission.TongPlace[body.tongPlaceUUID][0],
      state: PERMISSION_STATE.ALLOWED,
    });
    await permissionsService.upsertTongPlacePermissionAndPermissionProfile(
      findTongPlacePermissionParams,
      new UpsertTongPlacePermissionDto({
        userUUID: findTongPlacePermissionParams.userUUID,
        tongPlaceUUID: findTongPlacePermissionParams.tongPlaceUUID,
        role: findTongPlacePermissionParams.role,
      }),
      body.contractorUUID ? body.contractorUUID : null,
      body.partnerCompanyUUID ? body.partnerCompanyUUID : null,
      queryRunner,
    );
  }
  if (body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR) {
    if (!permission.Contractor || !permission.Contractor[body.contractorUUID]) {
      if (!contractorPermission) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} need approval for the first contractor attendance.`,
        });
      }
    }
  } else if (
    body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
  ) {
    if (body.contractorUUID) {
      if (
        !permission.Contractor ||
        !permission.Contractor[body.contractorUUID]
      ) {
        if (!contractorPermission) {
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} need approval for the first contractor attendance.`,
          });
        }
      }
    }
    if (
      !permission.PartnerCompany ||
      !permission.PartnerCompany[body.partnerCompanyUUID]
    ) {
      if (!partnerCompanyPermission) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} need approval for the first partner company attendance.`,
        });
      }
    }
  }
  return {
    contractorPermission,
    partnerCompanyPermission,
    tongPlacePermission,
  };
};
