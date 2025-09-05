import {
  Body,
  Controller,
  ForbiddenException,
  Inject,
  Patch,
  Req,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { PartnerCompanyPermissionsService } from './partner-company-permissions.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiGoneResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiRequestTimeoutResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { PERMISSION_STATE, RESOURCE_ENUM } from '../../settings/QuotaManager';
import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import { ProfilesService } from '../profiles/profiles.service';
import { RemoLogger } from '../../logger/RemoLogger';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { UsersService } from '../users/users.service';
import { generateGFMTable, lineBreakFromMD } from '../../utils/MarkDownUtils';
import { USER_TYPE } from '../users/enum/user-type.enum';
import {
  AccessAllowedRoleListForCoOwner,
  AccessAllowedRoleListForManager,
  AccessAllowedRoleListForOwner,
} from '../../constants/RoleListForDocsConstants';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { UnAuthorizationResponse } from '../../baseResponse/unAuthorizationResponse';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { TooManyRequestResponse } from '../../baseResponse/tooManyRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { Roles } from '../../decorators/roles.decorator';
import { RoleGuardDTOFactory, TRole } from '../../guard/dto/role-guard.dto';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { RequestParam } from '../../decorators/RequestParam';
import { Request } from 'express';
import { FindPartnerCompanyPermissionParamsDto } from './dto/find-partner-company-permission.dto';
import { ManagePartnerCompanyPermissionBodyDto } from './dto/manage-partner-company-permission.dto';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { intersection } from 'lodash';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import {
  FindOneTongPlacePermissionByUserUUIDDto,
  FindPartnerCompanyPermissionDto,
  FindPartnerCompanyPermissionWithOutRoleDto,
} from '../permissions/dto/find-permission.dto';
import { UpsertPartnerCompanyPermissionDto } from './dto/upsert-partner-company-permission.dto';
import {
  isBeyondAuthority,
  isManageAllowedRole,
  isNotAllowedOwnerRestrictCondition,
} from '../../utils/ManageRoleRestrictChecker';
import { PartnerCompanyManagePermissionsSuccessResponse } from './responses/manage-partner-company-permission.success.response';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { TokenInterceptor } from '../../interceptors/tokenInterceptor';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import { UpdatePermissionDto } from '../permissions/dto/update-permission.dto';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { FindTongPlacePermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { UpdatePermissionProfileDto } from '../permissions/dto/update-permission-profile.dto';
import { AttendancesService } from '../attendances/attendances.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { PartnerCompanyAttendancesService } from '../partner-company-attendances/partner-company-attendances.service';
import { PartnerCompanyAttendanceCountsService } from '../partner-company-attendance-counts/partner-company-attendance-counts.service';
import {
  FindPartnerCompanyAttendanceDto,
  FindTongPlaceAttendanceDto,
} from '../attendances/dto/find-attendance.dto';
import * as moment from 'moment-timezone';
import {
  UpdateAttendanceRoleDefaultDto,
  UpdateTongPlaceAttendanceRoleDto,
} from '../attendances/dto/update-attendance-role.dto';
import {
  getPartnerCompanyUUIDFromPartnerCompanyAttendanceEntity,
  getTongPlaceUUIDFromHongTongAttendanceEntity,
} from '../../utils/UUIDUtils';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/partner-company-permissions'])
@Controller({
  version: '1',
  path: RESOURCE_ENUM['/partner-company-permissions'],
})
export class PartnerCompanyPermissionsController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly usersService: UsersService,
    private readonly tongPlacePermissionsService: TongPlacePermissionsService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly attendancesService: AttendancesService,
    private readonly partnerCompanyService: PartnerCompaniesService,
    private readonly partnerCompanyPermissionsService: PartnerCompanyPermissionsService,
    private readonly partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService,
    private readonly partnerCompanyAttendancesService: PartnerCompanyAttendancesService,
    private readonly partnerCompanyAttendanceCountsService: PartnerCompanyAttendanceCountsService,
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly profilesService: ProfilesService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `협력사 운영자 정보 관리(수정) API (user 토큰 재발급)`,
    description: `협력사 운영자 정보 관리(수정) API 로 호출 가능한 Role 과 해당 Role 이 수정 가능한 Role 은 다음과 같다.${lineBreakFromMD}
    추가적으로 해당 협력사가 속한 시공사의 권한자(Viewer 와 CommonMember 제외)는 협력사의 운영자 정보에 대해서 수정이 가능하다. 
    ${lineBreakFromMD}
    ${generateGFMTable([
      ['API 요청자 Role', '수정 가능한 Role'],
      [USER_TYPE.OWNER, `${AccessAllowedRoleListForOwner.join(',')}`],
      [USER_TYPE.CO_OWNER, `${AccessAllowedRoleListForCoOwner.join(',')}`],
      [USER_TYPE.MANAGER, `${AccessAllowedRoleListForManager.join(',')}`],
    ])},`,
  })
  @ApiOkResponse({
    description: `수정 성공.`,
    type: PartnerCompanyManagePermissionsSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiNotFoundResponse({
    description: NOT_FOUND_RESPONSE_MESSAGE,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiGoneResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiParam({
    name: `partnerCompanyUUID`,
    description: 'Permission 찾을 PartnerCompany UUID',
    required: true,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @UseInterceptors(TokenInterceptor)
  @Patch('/manage/:partnerCompanyUUID')
  async managePartnerCompanyPermission(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindPartnerCompanyPermissionParamsDto,
    @Body() body: ManagePartnerCompanyPermissionBodyDto,
    @Req() req: Request,
  ) {
    const partnerCompany =
      await this.partnerCompanyService.findPartnerCompanyRelationContractor(
        params.partnerCompanyUUID,
      );
    const relatedContractor = await partnerCompany.contractor;
    const requesterPermission = req.decodedToken.user.permission;
    const requesterUUID = req.decodedToken.user.user.uuid;
    const requesterPartnerCompanyPermissions: Array<TRole> | undefined =
      requesterPermission.PartnerCompany
        ? requesterPermission.PartnerCompany[params.partnerCompanyUUID]
        : undefined;
    let requesterRelatedContractorPermissions = undefined;
    if (relatedContractor) {
      requesterRelatedContractorPermissions = requesterPermission.Contractor
        ? requesterPermission.Contractor[relatedContractor.uuid]
        : undefined;
    }
    const allowedContractorPermissions = requesterRelatedContractorPermissions
      ? intersection(requesterRelatedContractorPermissions, [
          USER_TYPE.OWNER,
          USER_TYPE.CO_OWNER,
          USER_TYPE.MANAGER,
        ])
      : [];
    if (
      !requesterPartnerCompanyPermissions &&
      !requesterRelatedContractorPermissions
    )
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} Not exist valid Contractor & PartnerCompany Permission for manage partner company permissions`,
      });
    else if (
      !requesterPartnerCompanyPermissions &&
      allowedContractorPermissions.length === 0
    ) {
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} Not exist valid Contractor Permission for manage partner company permissions`,
      });
    } else {
      /**
       * 소속된 시공사의 권한이 있거나 협력사의 권한이 있으므로 넘어간다.
       */
    }

    const findOneTongPlacePermissionByUserUUIDDto =
      new FindOneTongPlacePermissionByUserUUIDDto();
    findOneTongPlacePermissionByUserUUIDDto.userUUID = body.userUUID;
    findOneTongPlacePermissionByUserUUIDDto.tongPlaceUUID = body.tongPlaceUUID;
    findOneTongPlacePermissionByUserUUIDDto.roles = [
      USER_TYPE.OWNER,
      USER_TYPE.CO_OWNER,
      USER_TYPE.MANAGER,
      USER_TYPE.COMMON_MEMBER,
    ];
    const findTongPlacePermissionProfileDto =
      new FindTongPlacePermissionProfileDto();
    findTongPlacePermissionProfileDto.userUUID = body.userUUID;
    findTongPlacePermissionProfileDto.tongPlaceUUID = body.tongPlaceUUID;
    const findPartnerCompanyPermissionWithOutRoleDto =
      new FindPartnerCompanyPermissionWithOutRoleDto();
    const findPartnerCompanyViewerPermissionDto =
      new FindPartnerCompanyPermissionDto();
    findPartnerCompanyViewerPermissionDto.partnerCompanyUUID =
      params.partnerCompanyUUID;
    findPartnerCompanyViewerPermissionDto.userUUID = body.userUUID;
    findPartnerCompanyViewerPermissionDto.role = USER_TYPE.VIEWER;
    findPartnerCompanyPermissionWithOutRoleDto.partnerCompanyUUID =
      params.partnerCompanyUUID;
    findPartnerCompanyPermissionWithOutRoleDto.userUUID = body.userUUID;
    const upsertPartnerCompanyPermissionDto =
      new UpsertPartnerCompanyPermissionDto();
    upsertPartnerCompanyPermissionDto.partnerCompanyUUID =
      params.partnerCompanyUUID;
    upsertPartnerCompanyPermissionDto.providerUUID = requesterUUID;
    if (body.isIncludeAttendanceAggregation !== undefined)
      upsertPartnerCompanyPermissionDto.isIncludeAttendanceAggregation =
        body.isIncludeAttendanceAggregation;
    Object.entries(body).forEach(([key, value]) => {
      if (
        key === 'userName' ||
        key === 'role' ||
        key === 'userUUID' ||
        key === 'jobTitleUUID' ||
        key === 'teamUUID' ||
        key === 'phone'
      ) {
        if (value !== undefined) {
          upsertPartnerCompanyPermissionDto[key] = value;
        }
      }
    });
    /**
     * @TODO 다음 작업에서 FCM 연동등이 완료 되고 기획이 나오면 주석 풀고 다시 작업한다.
     * 아래 이슈에 따라 시공사 권한 수정에 대해서 상태를 ALLOWED 로 세팅하도록 한다.
     * https://github.com/remo-web-dev/HongTongAPI/issues/844
     */
    // upsertPartnerCompanyPermissionDto.state =
    //   requesterUUID === upsertPartnerCompanyPermissionDto.userUUID
    //     ? upsertPartnerCompanyPermissionDto.role
    //       ? PERMISSION_STATE.ALLOWED
    //       : undefined
    //     : upsertPartnerCompanyPermissionDto.role
    //     ? PERMISSION_STATE.REQUESTED
    //     : undefined;
    /**
     * @TODO 권합 변경시 변경 대상자의 승인 절차 없이 변경되도록 이야기 되었으므로 주석처리하고 위에서 파라미터에 세팅되도록 처리한다.
     */
    upsertPartnerCompanyPermissionDto.state = PERMISSION_STATE.ALLOWED;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const [
          partnerCompanyPermission,
          partnerCompanyViewerPermission,
          partnerCompanyOwnerPermissionList,
          partnerCompanyPermissionProfile,
        ] = await Promise.all([
          this.partnerCompanyPermissionsService.findPartnerCompanyPermissionWithOutViewerRole(
            findPartnerCompanyPermissionWithOutRoleDto,
            false,
            queryRunner,
          ),
          this.partnerCompanyPermissionsService.findOnePartnerCompanyPermission(
            findPartnerCompanyViewerPermissionDto,
            false,
            queryRunner,
          ),
          this.partnerCompanyPermissionsService.findPartnerCompanyOwnerPermissionList(
            findPartnerCompanyPermissionWithOutRoleDto,
            queryRunner,
          ),
          this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
            findPartnerCompanyPermissionWithOutRoleDto,
            false,
            queryRunner,
          ),
        ]);
        isNotAllowedOwnerRestrictCondition(
          upsertPartnerCompanyPermissionDto,
          partnerCompanyOwnerPermissionList,
          body,
        );
        if (
          !allowedContractorPermissions.length &&
          isBeyondAuthority(
            partnerCompanyPermission,
            requesterPartnerCompanyPermissions,
          )
        ) {
          throw new ForbiddenException({
            message: `${FORBIDDEN_RESPONSE_MESSAGE} is beyond authority for manage partner company permission`,
          });
        }
        if (body.role) {
          const isAllowed = allowedContractorPermissions.length
            ? true
            : isManageAllowedRole(
                requesterPartnerCompanyPermissions,
                body.role,
              );
          if (!isAllowed)
            throw new ForbiddenException({
              message: `${FORBIDDEN_RESPONSE_MESSAGE} Not exist allowed permissions. for manage ${body.role}`,
            });
        }
        if (partnerCompanyPermission && body.role) {
          // attendance role 변경
          const partnerCompanyAttendanceList =
            await this.partnerCompanyAttendancesService.findPartnerCompanyAttendance(
              new FindPartnerCompanyAttendanceDto({
                targetDay: moment
                  .tz(new Date(), partnerCompany.timeZoneLocale)
                  .startOf('day')
                  .toDate(),
                userUUID: body.userUUID,
                partnerCompanyUUID: params.partnerCompanyUUID,
              }),
              queryRunner,
            );
          const tongPlaceAttendanceListBefore = await Promise.all(
            Array.from(
              { length: partnerCompanyAttendanceList.length },
              (_k, v) => {
                return this.tongPlaceAttendancesService.findOneTongPlaceAttendance(
                  new FindTongPlaceAttendanceDto({
                    targetDay:
                      partnerCompanyAttendanceList[v].attendanceDateLocal,
                    userUUID: body.userUUID,
                    tongPlaceUUID:
                      partnerCompanyAttendanceList[v].tongPlace.toString(),
                    partnerCompanyUUID: params.partnerCompanyUUID,
                  }),
                  queryRunner,
                );
              },
            ),
          );
          const tongPlaceAttendanceList = tongPlaceAttendanceListBefore.filter(
            (item) => item !== null && item !== undefined,
          );

          if (partnerCompanyAttendanceList.length !== 0) {
            const updatedPartnerCompanyAttendance = await Promise.all(
              Array.from(
                { length: partnerCompanyAttendanceList.length },
                (_k, v) => {
                  return this.attendancesService.upsertRolePartnerCompanyAttendanceAndAttendanceInfo(
                    new FindPartnerCompanyAttendanceDto({
                      uuid: partnerCompanyAttendanceList[v].uuid,
                      userUUID: body.userUUID,
                      partnerCompanyUUID:
                        getPartnerCompanyUUIDFromPartnerCompanyAttendanceEntity(
                          partnerCompanyAttendanceList[v],
                        ),
                    }),
                    new UpdateAttendanceRoleDefaultDto({
                      role: body.role,
                    }),
                    queryRunner,
                  );
                },
              ),
            );
          }
          if (tongPlaceAttendanceList.length !== 0) {
            const updatedTongPlaceAttendance = await Promise.all(
              Array.from(
                { length: tongPlaceAttendanceList.length },
                (_k, v) => {
                  const updateRoleParams =
                    new UpdateTongPlaceAttendanceRoleDto();
                  updateRoleParams.partnerCompanyRole = body.role;
                  return this.attendancesService.upsertRoleTongPlaceAttendanceAndAttendanceInfo(
                    new FindTongPlaceAttendanceDto({
                      uuid: tongPlaceAttendanceList[v].uuid,
                      userUUID: body.userUUID,
                      tongPlaceUUID:
                        getTongPlaceUUIDFromHongTongAttendanceEntity(
                          tongPlaceAttendanceList[v],
                        ),
                    }),
                    updateRoleParams,
                    queryRunner,
                  );
                },
              ),
            );
          }
          const userProfile = await this.profilesService.findProfile(
            body.userUUID,
            false,
            queryRunner,
          );
          await this.attendancesService.updateApprovedPartnerCompanyAttendanceDataWhenChangePartnerCompanyRole(
            userProfile,
            partnerCompanyPermission,
            partnerCompanyAttendanceList,
            params,
            body,
            this.partnerCompanyAttendanceCountsService,
            queryRunner,
          );
        }
        const updatedPermission =
          await this.partnerCompanyPermissionsService.upsertPartnerCompanyPermission(
            partnerCompanyPermission,
            partnerCompanyViewerPermission,
            upsertPartnerCompanyPermissionDto,
            queryRunner,
          );
        const updatedPartnerCompanyPermissionProfile =
          await this.partnerCompanyPermissionProfilesService.upsertPartnerCompanyPermission(
            partnerCompanyPermissionProfile,
            updatedPermission,
            upsertPartnerCompanyPermissionDto,
            queryRunner,
          );
        const tongPlacePermission =
          await this.tongPlacePermissionsService.findOneTongPlacePermissionByUserUUID(
            findOneTongPlacePermissionByUserUUIDDto,
            queryRunner,
          );
        const tongPlacePermissionProfile =
          await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
            findTongPlacePermissionProfileDto,
            false,
            queryRunner,
          );
        const updatePermissionDto = new UpdatePermissionDto();
        updatePermissionDto.role = body.role;
        updatePermissionDto.state = upsertPartnerCompanyPermissionDto.state;
        const updatePermissionProfileDto = new UpdatePermissionProfileDto();
        updatePermissionProfileDto.state =
          upsertPartnerCompanyPermissionDto.state;
        const updatedTongPlacePermission =
          await this.tongPlacePermissionsService.updateTongPlacePermission(
            tongPlacePermission,
            updatePermissionDto,
            queryRunner,
          );
        await this.tongPlacePermissionProfilesService.updateTongPlacePermissionProfileNotThrowError(
          tongPlacePermissionProfile,
          updatePermissionProfileDto,
          null,
          partnerCompany.uuid,
          queryRunner,
        );

        if (
          upsertPartnerCompanyPermissionDto.phone ||
          upsertPartnerCompanyPermissionDto.userName
        ) {
          const params = {};
          if (upsertPartnerCompanyPermissionDto.phone)
            params['phone'] = upsertPartnerCompanyPermissionDto.phone;
          if (upsertPartnerCompanyPermissionDto.userName)
            params['name'] = upsertPartnerCompanyPermissionDto.userName;
          const updatedProfile = await this.profilesService.updateProfile(
            params,
            upsertPartnerCompanyPermissionDto.userUUID,
            queryRunner,
          );
          return {
            profile: updatedProfile,
            partnerCompanyPermission: updatedPermission,
            partnerCompanyPermissionProfile:
              updatedPartnerCompanyPermissionProfile,
          };
        }
        return {
          partnerCompanyPermission: updatedPermission,
          partnerCompanyPermissionProfile:
            updatedPartnerCompanyPermissionProfile,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    result.isIncludeAttendanceAggregation = body.isIncludeAttendanceAggregation;
    return result;
  }
}
