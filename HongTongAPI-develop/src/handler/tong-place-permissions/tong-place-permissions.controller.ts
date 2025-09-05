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
import { TongPlacePermissionsService } from './tong-place-permissions.service';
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
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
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
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { UsersService } from '../users/users.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { PartnerCompanyPermissionsService } from '../partner-company-permissions/partner-company-permissions.service';
import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import { ProfilesService } from '../profiles/profiles.service';
import { RemoLogger } from '../../logger/RemoLogger';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { ContractorsService } from '../contractors/contractors.service';
import { ManageTongPlacePermissionBodyDto } from './dto/manage-tong-place-permission.dto';
import { FindTongPlacePermissionParamsDto } from './dto/find-tong-place-permission.dto';
import { TongPlacesService } from '../tong-places/tong-places.service';

import {
  FindTongPlacePermissionDto,
  FindTongPlacePermissionWithOutRoleDto,
} from '../permissions/dto/find-permission.dto';
import { UpsertTongPlacePermissionDto } from './dto/upsert-tong-place-permission.dto';
import {
  isBeyondAuthority,
  isManageAllowedRole,
  isNotAllowedOwnerRestrictCondition,
} from '../../utils/ManageRoleRestrictChecker';
import { TongPlaceManagePermissionsSuccessResponse } from './responses/manage-tong-place-permission.success.response';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TokenInterceptor } from '../../interceptors/tokenInterceptor';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { intersection } from 'lodash';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/tong-place-permissions'])
@Controller({ version: '1', path: RESOURCE_ENUM['/tong-place-permissions'] })
export class TongPlacePermissionsController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly usersService: UsersService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly tongPlacePermissionsService: TongPlacePermissionsService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly partnerCompanyService: PartnerCompaniesService,
    private readonly contractorsService: ContractorsService,
    private readonly partnerCompanyPermissionsService: PartnerCompanyPermissionsService,
    private readonly partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService,
    private readonly profilesService: ProfilesService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `현장 운영자 정보 관리(수정) API (user 토큰 재발급)`,
    description: `현장 운영자 정보 관리(수정) API 로 호출 가능한 Role 과 해당 Role 이 수정 가능한 Role 은 다음과 같다.${lineBreakFromMD}
    추가적으로 해당 협력사가 속한 시공사,협력사의 권한자(Viewer 와 CommonMember 제외)는 현장의 운영자 정보에 대해서 수정이 가능하다. 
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
    type: TongPlaceManagePermissionsSuccessResponse,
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
    name: `tongPlaceUUID`,
    description: 'Permission 찾을 TongPlace UUID',
    required: true,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @UseInterceptors(TokenInterceptor)
  @Patch('/manage/:tongPlaceUUID')
  async manageTongPlacePermission(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlacePermissionParamsDto,
    @Body() body: ManageTongPlacePermissionBodyDto,
    @Req() req: Request,
  ) {
    const tongPlace =
      await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
        params.tongPlaceUUID,
        { contractor: true, partnerCompanyJoinToTongPlaceList: true },
      );
    const [relatedContractor, relatedPartnerCompanies] = await Promise.all([
      tongPlace.contractor,
      Promise.all(tongPlace.partnerCompanyJoinToTongPlaceList),
    ]);
    const requesterPermission = req.decodedToken.user.permission;
    const requesterUUID = req.decodedToken.user.user.uuid;
    const relatedPartnerCompanyUUIDList = relatedPartnerCompanies.map(
      (partnerCompanyJoinToTongPlace) =>
        partnerCompanyJoinToTongPlace.partnerCompany as string,
    );
    requesterPermission.PartnerCompany = requesterPermission.PartnerCompany
      ? requesterPermission.PartnerCompany
      : {};
    const requesterPartnerCompanyPermissionsDict = {};
    relatedPartnerCompanyUUIDList.forEach((relatedPartnerCompanyUUID) => {
      if (requesterPermission.PartnerCompany[relatedPartnerCompanyUUID]) {
        requesterPermission.PartnerCompany[relatedPartnerCompanyUUID].forEach(
          (role: TRole) => {
            requesterPartnerCompanyPermissionsDict[role] = role;
          },
        );
      }
    });

    const requesterRelatedContractorPermissions: Array<TRole> | undefined =
      requesterPermission.Contractor
        ? requesterPermission.Contractor[relatedContractor.uuid]
        : undefined;
    const requesterPartnerCompanyPermissions: Array<TRole> | undefined =
      Object.keys(requesterPartnerCompanyPermissionsDict).length
        ? (Object.keys(requesterPartnerCompanyPermissionsDict) as Array<TRole>)
        : undefined;
    const requesterTongPlacePermissions: Array<TRole> | undefined =
      requesterPermission.TongPlace
        ? requesterPermission.TongPlace[tongPlace.uuid]
        : undefined;
    const allowedContractorPermissions = requesterRelatedContractorPermissions
      ? intersection(requesterRelatedContractorPermissions, [
          USER_TYPE.OWNER,
          USER_TYPE.CO_OWNER,
          USER_TYPE.MANAGER,
        ])
      : [];
    const allowedPartnerCompanyPermissions = requesterPartnerCompanyPermissions
      ? intersection(requesterPartnerCompanyPermissions, [
          USER_TYPE.OWNER,
          USER_TYPE.CO_OWNER,
          USER_TYPE.MANAGER,
        ])
      : [];
    if (
      !requesterPartnerCompanyPermissions &&
      !requesterRelatedContractorPermissions &&
      !requesterTongPlacePermissions
    )
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} Not exist valid Contractor & PartnerCompany & TongPlace Permission for manage tong place permissions`,
      });
    else if (
      !requesterTongPlacePermissions &&
      allowedContractorPermissions.length === 0 &&
      allowedPartnerCompanyPermissions.length === 0
    ) {
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} Not exist valid Contractor & PartnerCompany Permission for manage tong place permissions`,
      });
    } else {
      /**
       * 소속된 시공사 혹은 협력사의 권한이 있거나 현장에 대한 권한이 있으므로 넘어간다.
       */
    }
    const findTongPlacePermissionWithOutRoleDto =
      new FindTongPlacePermissionWithOutRoleDto();
    const findTongPlaceViewerPermissionDto = new FindTongPlacePermissionDto();
    findTongPlaceViewerPermissionDto.tongPlaceUUID = params.tongPlaceUUID;
    findTongPlaceViewerPermissionDto.userUUID = body.userUUID;
    findTongPlaceViewerPermissionDto.role = USER_TYPE.VIEWER;
    findTongPlacePermissionWithOutRoleDto.tongPlaceUUID = params.tongPlaceUUID;
    findTongPlacePermissionWithOutRoleDto.userUUID = body.userUUID;
    const upsertTongPlacePermissionDto = new UpsertTongPlacePermissionDto();
    upsertTongPlacePermissionDto.tongPlaceUUID = params.tongPlaceUUID;
    upsertTongPlacePermissionDto.providerUUID = requesterUUID;
    if (body.isIncludeAttendanceAggregation !== undefined)
      upsertTongPlacePermissionDto.isIncludeAttendanceAggregation =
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
          upsertTongPlacePermissionDto[key] = value;
        }
      }
      if (key === 'permissionState') {
        if (value !== undefined) upsertTongPlacePermissionDto['state'] = value;
      }
    });
    /**
     * @description 2024-03-29 타인의 권한 수정시 확인 절차 없이 권항 허용 상태 변경 가능하도록 허용.(feat kim,bae)
     */
    // upsertTongPlacePermissionDto.state =
    //   requesterUUID === upsertTongPlacePermissionDto.userUUID
    //     ? upsertTongPlacePermissionDto.role
    //       ? PERMISSION_STATE.ALLOWED
    //       : undefined
    //     : upsertTongPlacePermissionDto.role
    //     ? PERMISSION_STATE.REQUESTED
    //     : undefined;

    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const [
          tongPlacePermission,
          tongPlaceViewerPermission,
          tongPlaceOwnerPermissionList,
          tongPlacePermissionProfile,
        ] = await Promise.all([
          this.tongPlacePermissionsService.findTongPlacePermissionWithOutViewerRole(
            findTongPlacePermissionWithOutRoleDto,
            false,
            queryRunner,
          ),
          this.tongPlacePermissionsService.findOneTongPlacePermission(
            findTongPlaceViewerPermissionDto,
            false,
            queryRunner,
          ),
          this.tongPlacePermissionsService.findTOngPlaceOwnerPermissionList(
            findTongPlacePermissionWithOutRoleDto,
            queryRunner,
          ),
          this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
            findTongPlacePermissionWithOutRoleDto,
            false,
            queryRunner,
          ),
        ]);
        isNotAllowedOwnerRestrictCondition(
          upsertTongPlacePermissionDto,
          tongPlaceOwnerPermissionList,
          body,
        );
        if (
          !allowedContractorPermissions.length &&
          !allowedPartnerCompanyPermissions.length &&
          isBeyondAuthority(tongPlacePermission, requesterTongPlacePermissions)
        ) {
          throw new ForbiddenException({
            message: `${FORBIDDEN_RESPONSE_MESSAGE} is beyond authority for manage tong place permission`,
          });
        } else if (!allowedContractorPermissions.length) {
          if (
            !allowedPartnerCompanyPermissions.length &&
            isBeyondAuthority(
              tongPlacePermission,
              requesterTongPlacePermissions,
            )
          ) {
            throw new ForbiddenException({
              message: `${FORBIDDEN_RESPONSE_MESSAGE} is beyond authority for manage tong place permission`,
            });
          }
          /**
           * 허용된 시공사 권한이 없을 때 허용된 협력사 권한이 있거나 현장에 대한 접근권한이 권한을 벗어나지 않는 경우로
           * 넘어간다.
           */
        } else if (!allowedPartnerCompanyPermissions.length) {
          if (
            !allowedContractorPermissions.length &&
            isBeyondAuthority(
              tongPlacePermission,
              requesterTongPlacePermissions,
            )
          ) {
            throw new ForbiddenException({
              message: `${FORBIDDEN_RESPONSE_MESSAGE} is beyond authority for manage tong place permission`,
            });
          }
          /**
           * 허용된 협력사 권한이 없을 때 허용된 시공사 권한이 있거나 현장에 대한 접근권한이 권한을 벗어나지 않는 경우로
           * 넘어간다.
           */
        }
        if (body.role) {
          const isAllowed = allowedContractorPermissions.length
            ? true
            : allowedPartnerCompanyPermissions.length
            ? true
            : isManageAllowedRole(requesterTongPlacePermissions, body.role);
          if (!isAllowed)
            throw new ForbiddenException({
              message: `${FORBIDDEN_RESPONSE_MESSAGE} Not exist allowed permissions. for manage ${body.role}`,
            });
        }
        const updatedPermission =
          await this.tongPlacePermissionsService.upsertTongPlacePermission(
            tongPlacePermission,
            tongPlaceViewerPermission,
            upsertTongPlacePermissionDto,
            queryRunner,
          );
        const updatedTongPlacePermissionProfile =
          await this.tongPlacePermissionProfilesService.upsertTongPlacePermission(
            tongPlacePermissionProfile,
            updatedPermission,
            upsertTongPlacePermissionDto,
            queryRunner,
          );
        if (
          upsertTongPlacePermissionDto.phone ||
          upsertTongPlacePermissionDto.userName
        ) {
          const params = {};
          if (upsertTongPlacePermissionDto.phone)
            params['phone'] = upsertTongPlacePermissionDto.phone;
          if (upsertTongPlacePermissionDto.userName)
            params['name'] = upsertTongPlacePermissionDto.userName;
          const updatedProfile = await this.profilesService.updateProfile(
            params,
            upsertTongPlacePermissionDto.userUUID,
            queryRunner,
          );
          return {
            profile: updatedProfile,
            tongPlacePermission: updatedPermission,
            tongPlacePermissionProfile: updatedTongPlacePermissionProfile,
          };
        }
        return {
          tongPlacePermission: updatedPermission,
          tongPlacePermissionProfile: updatedTongPlacePermissionProfile,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    result.isIncludeAttendanceAggregation = body.isIncludeAttendanceAggregation;
    return result;
  }
}
