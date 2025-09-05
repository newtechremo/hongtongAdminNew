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
import { ContractorPermissionsService } from './contractor-permissions.service';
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
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { generateGFMTable, lineBreakFromMD } from '../../utils/MarkDownUtils';
import { USER_TYPE } from '../users/enum/user-type.enum';
import {
  AccessAllowedRoleListForCoOwner,
  AccessAllowedRoleListForManager,
  AccessAllowedRoleListForOwner,
} from '../../constants/RoleListForDocsConstants';
import { RequestParam } from '../../decorators/RequestParam';
import { FindContractorPermissionParamsDto } from './dto/find-contractor-permission.dto';
import { ManageContractorPermissionBodyDto } from './dto/manage-contractor-permission.dto';
import { Request } from 'express';
import { RoleGuard } from '../../guard/RoleGuard';
import { UsersService } from '../users/users.service';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { Roles } from '../../decorators/roles.decorator';
import { RoleGuardDTOFactory, TRole } from '../../guard/dto/role-guard.dto';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { RemoLogger } from '../../logger/RemoLogger';
import {
  FindContractorPermissionDto,
  FindContractorPermissionWithOutRoleDto,
} from '../permissions/dto/find-permission.dto';
import { UpsertContractorPermissionDto } from './dto/upsert-contractor-permission.dto';
import {
  isBeyondAuthority,
  isManageAllowedRole,
  isNotAllowedOwnerRestrictCondition,
} from '../../utils/ManageRoleRestrictChecker';
import { ProfilesService } from '../profiles/profiles.service';
import { ContractorManagePermissionsSuccessResponse } from './responses/manage-contractor-permission.success.response';
import { Contractor } from '../contractors/entities/contractor.entity';
import { TokenInterceptor } from '../../interceptors/tokenInterceptor';
import { ContractorAttendancesService } from '../contractor-attendances/contractor-attendances.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { ContractorAttendanceCountsService } from '../contractor-attendance-counts/contractor-attendance-counts.service';
import {
  FindContractorAttendanceDto,
  FindContractorUserTodayAttendanceDto,
  FindTongPlaceAttendanceDto,
} from '../attendances/dto/find-attendance.dto';
import { ContractorsService } from '../contractors/contractors.service';
import { FindContractorDto } from '../contractors/dto/find-contractor.dto';
import { AttendancesService } from '../attendances/attendances.service';
import {
  UpdateAttendanceRoleDefaultDto,
  UpdateTongPlaceAttendanceRoleDto,
} from '../attendances/dto/update-attendance-role.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/contractor-permissions'])
@Controller({ version: '1', path: RESOURCE_ENUM['/contractor-permissions'] })
export class ContractorPermissionsController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly usersService: UsersService,
    private readonly profilesService: ProfilesService,
    private readonly contractorPermissionsService: ContractorPermissionsService,
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
    private readonly attendancesService: AttendancesService,
    private readonly contractorsService: ContractorsService,
    private readonly contractorAttendancesService: ContractorAttendancesService,
    private readonly contractorAttendanceCountsService: ContractorAttendanceCountsService,
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `시공사 운영자 정보 관리(수정) API (user 토큰 재발급)`,
    description: `시공사 운영자 정보 관리(수정) API 로 호출 가능한 Role 과 해당 Role 이 수정 가능한 Role 은 다음과 같다.${lineBreakFromMD}
    ${generateGFMTable([
      ['API 요청자 Role', '수정 가능한 Role'],
      [USER_TYPE.OWNER, `${AccessAllowedRoleListForOwner.join(',')}`],
      [USER_TYPE.CO_OWNER, `${AccessAllowedRoleListForCoOwner.join(',')}`],
      [USER_TYPE.MANAGER, `${AccessAllowedRoleListForManager.join(',')}`],
    ])},`,
  })
  @ApiOkResponse({
    description: `수정 성공.`,
    type: ContractorManagePermissionsSuccessResponse,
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
    name: `contractorUUID`,
    description: 'Permission 찾을 Contractor UUID',
    required: true,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @UseInterceptors(TokenInterceptor)
  @Patch('/manage/:contractorUUID')
  async manageContractorPermission(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindContractorPermissionParamsDto,
    @Body() body: ManageContractorPermissionBodyDto,
    @Req() req: Request,
  ) {
    const requesterPermission = req.decodedToken.user.permission;
    const requesterUUID = req.decodedToken.user.user.uuid;
    const requesterContractorPermissions: Array<TRole> | undefined =
      requesterPermission.Contractor[params.contractorUUID];
    if (!requesterContractorPermissions)
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} Not exist valid contractor permissions`,
      });
    const findContractorPermissionDto =
      new FindContractorPermissionWithOutRoleDto();
    const findContractorViewerPermissionDto = new FindContractorPermissionDto();
    findContractorViewerPermissionDto.contractorUUID = params.contractorUUID;
    findContractorViewerPermissionDto.userUUID = body.userUUID;
    findContractorViewerPermissionDto.role = USER_TYPE.VIEWER;
    findContractorPermissionDto.contractorUUID = params.contractorUUID;
    findContractorPermissionDto.userUUID = body.userUUID;
    const upsertContractorPermissionDto = new UpsertContractorPermissionDto();
    upsertContractorPermissionDto.contractorUUID = params.contractorUUID;
    upsertContractorPermissionDto.providerUUID = requesterUUID;
    if (body.isIncludeAttendanceAggregation !== undefined)
      upsertContractorPermissionDto.isIncludeAttendanceAggregation =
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
          upsertContractorPermissionDto[key] = value;
        }
      }
      if (key === 'permissionState') {
        if (value !== undefined) upsertContractorPermissionDto['state'] = value;
      }
    });
    /**
     * @TODO 다음 작업에서 FCM 연동등이 완료 되고 기획이 나오면 주석 풀고 다시 작업한다.
     * 아래 이슈에 따라 시공사 권한 수정에 대해서 상태를 ALLOWED 로 세팅하도록 한다.
     * https://github.com/remo-web-dev/HongTongAPI/issues/844
     */
    // upsertContractorPermissionDto.state =
    //   requesterUUID === upsertContractorPermissionDto.userUUID
    //     ? upsertContractorPermissionDto.role
    //       ? PERMISSION_STATE.ALLOWED
    //       : undefined
    //     : upsertContractorPermissionDto.role
    //     ? PERMISSION_STATE.REQUESTED
    //     : undefined;
    /**
     * @TODO 권합 변경시 변경 대상자의 승인 절차 없이 변경되도록 이야기 되었으므로 주석처리하고 위에서 파라미터에 세팅되도록 처리한다.
     */
    // upsertContractorPermissionDto.state =
    //   requesterUUID === upsertContractorPermissionDto.userUUID
    //     ? upsertContractorPermissionDto.role
    //       ? PERMISSION_STATE.ALLOWED
    //       : undefined
    //     : upsertContractorPermissionDto.role
    //     ? PERMISSION_STATE.ALLOWED
    //     : undefined;
    upsertContractorPermissionDto.state = PERMISSION_STATE.ALLOWED;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const [
          contractorPermission,
          contractorViewerPermission,
          contractorOwnerPermissionList,
          contractorPermissionProfile,
        ] = await Promise.all([
          this.contractorPermissionsService.findContractorPermissionWithOutViewerRole(
            findContractorPermissionDto,
            false,
            queryRunner,
          ),
          this.contractorPermissionsService.findOneContractorPermission(
            findContractorViewerPermissionDto,
            false,
            queryRunner,
          ),
          this.contractorPermissionsService.findContractorOwnerPermissionList(
            findContractorPermissionDto,
            queryRunner,
          ),
          this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
            findContractorPermissionDto,
            false,
            queryRunner,
          ),
        ]);
        isNotAllowedOwnerRestrictCondition(
          upsertContractorPermissionDto,
          contractorOwnerPermissionList,
          body,
        );
        if (
          isBeyondAuthority(
            contractorPermission,
            requesterContractorPermissions,
          )
        )
          throw new ForbiddenException({
            message: `${FORBIDDEN_RESPONSE_MESSAGE} is beyond authority for manage contractor permission`,
          });

        /**
         * Role 가드에서 해당 리소스에 대한 권한은 체크 되었으므로 파라미터로 들어온 Role 에 대한 검증만
         * 하고 permission 생성하고 응답한다.
         * 여기서 검증이란 manager 는 common member 와 viewer 만 세팅 가능하므로 파라미터의 role 이 해당
         * 권한을 넘어가는지 검증을 의미
         */
        if (body.role) {
          const isAllowed = isManageAllowedRole(
            requesterContractorPermissions,
            body.role,
          );
          if (!isAllowed)
            throw new ForbiddenException({
              message: `${FORBIDDEN_RESPONSE_MESSAGE} Not exist allowed contractor permissions. for manage ${body.role}`,
            });
        }

        if (contractorPermission && body.role) {
          // attendance role 변경
          const findContractorParams = new FindContractorDto();
          findContractorParams.contractorUUID = params.contractorUUID;
          const contractor = await this.contractorsService.findContractor(
            findContractorParams,
            queryRunner,
          );
          /**
           * 2025-01-13
           * 권한 수정 요청 시점의 날에 출근데이터들에 대해서 권한변경 해주기 위해서 들어갔음.
           * 오늘은 시공사 시점에서 바라봐야하고 한국 시간기준 1월4일이면
           * utc0 기준으로 1월 3일 15시 ~ 1월 4일 14시59분59초 까지임
           * 고로 기존 targetDay Equal 이 아니라(타임존 모두 동일하다는 가정하에 돌아감)
           * 범위로 다른 타임존들 출근에 대한 처리로 변경 함.
           * @TODO 테스트 후 문제 없을 시 주석 코드는 삭제 하도록 한다.
           */
          // const contractorAttendanceList =
          //   await this.contractorAttendancesService.findContractorAttendance(
          //     new FindContractorAttendanceDto({
          //       targetDay: moment
          //         .tz(new Date(), contractor.timeZoneLocale)
          //         .startOf('day')
          //         .toDate(),
          //       userUUID: body.userUUID,
          //       contractorUUID: params.contractorUUID,
          //     }),
          //     queryRunner,
          //   );
          /*
           * @TODO 타임존 적용한 UTC 0 로 변환한 date 보다 큰 attendanceTime(UTC0) 출근들 찾기로 수정
           */
          const contractorAttendanceList =
            await this.contractorAttendancesService.findTodayAttendances(
              new FindContractorUserTodayAttendanceDto({
                contractor,
                userUUID: body.userUUID,
              }),
              queryRunner,
            );
          const tongPlaceAttendanceListBefore = await Promise.all(
            Array.from({ length: contractorAttendanceList.length }, (_k, v) => {
              return this.tongPlaceAttendancesService.findOneTongPlaceAttendance(
                new FindTongPlaceAttendanceDto({
                  targetDay: contractorAttendanceList[v].attendanceDateLocal,
                  userUUID: body.userUUID,
                  tongPlaceUUID:
                    contractorAttendanceList[v].tongPlace.toString(),
                  contractorUUID: params.contractorUUID,
                }),
                queryRunner,
              );
            }),
          );
          const tongPlaceAttendanceList = tongPlaceAttendanceListBefore.filter(
            (item) => item !== null && item !== undefined,
          );

          if (contractorAttendanceList.length !== 0) {
            const updatedContractorAttendance = await Promise.all(
              Array.from(
                { length: contractorAttendanceList.length },
                (_k, v) => {
                  return this.attendancesService.upsertRoleContractorAttendanceAndAttendanceInfo(
                    new FindContractorAttendanceDto({
                      uuid: contractorAttendanceList[v].uuid,
                      userUUID: body.userUUID,
                      contractorUUID:
                        contractorAttendanceList[v].contractor instanceof
                        Contractor
                          ? (
                              contractorAttendanceList[v]
                                .contractor as Contractor
                            ).uuid
                          : contractorAttendanceList[v].contractor.toString(),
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
                  updateRoleParams.contractorRole = body.role;
                  return this.attendancesService.upsertRoleTongPlaceAttendanceAndAttendanceInfo(
                    new FindTongPlaceAttendanceDto({
                      uuid: tongPlaceAttendanceList[v].uuid,
                      userUUID: body.userUUID,
                      tongPlaceUUID:
                        tongPlaceAttendanceList[v].tongPlace instanceof
                        TongPlace
                          ? (tongPlaceAttendanceList[v].tongPlace as TongPlace)
                              .uuid
                          : tongPlaceAttendanceList[v].tongPlace.toString(),
                    }),
                    updateRoleParams,
                    queryRunner,
                  );
                },
              ),
            );
          }

          // count 변경
          const userProfile = await this.profilesService.findProfile(
            body.userUUID,
            false,
            queryRunner,
          );
          /**
           * @TODO 2024-11-26 확인 후 수정한다.
           * 2024-11-25 디크리즈중 - 값 나오는 경우 확인 위해서 정리중인 함수.
           */
          await this.attendancesService.updateApprovedContractorAttendanceDataWhenChangeContractorRole(
            userProfile,
            contractorPermission,
            contractorAttendanceList,
            params,
            body,
            this.contractorAttendanceCountsService,
            queryRunner,
          );
          /**
           * 2024-11-25 디크리즈중 - 값 나오는 경우 확인 위해서
           * 로직 검증 위해 임시로 주석.
           */
          // const birthDay = userProfile.birthDay;
          // const isBirthDay = userProfile.birthDay !== null;
          // const is65Age = isBirthDay
          //   ? differenceInYears(new Date(), new Date(birthDay)) >= 65
          //   : false;
          // const administratorRole = [
          //   USER_TYPE.ADMIN,
          //   USER_TYPE.OWNER,
          //   USER_TYPE.CO_OWNER,
          //   USER_TYPE.MANAGER,
          // ];
          // if (body.role !== USER_TYPE.VIEWER) {
          //   const countedContractorAttendanceList =
          //     contractorAttendanceList.filter(
          //       (contractorAttendance) =>
          //         contractorAttendance.attendanceApproved,
          //     );
          //   if (
          //     administratorRole.includes(
          //       USER_TYPE[contractorPermission.role],
          //     ) &&
          //     body.role === USER_TYPE.COMMON_MEMBER
          //   ) {
          //     await Promise.all([
          //       ...countedContractorAttendanceList.map(
          //         (contractorAttendance) => {
          //           const commonMemberIncreaseContractorAttendanceCountParams =
          //             new UpdateContractorAttendanceCountDto({
          //               targetDay: new Date(
          //                 contractorAttendance.attendanceDateLocal,
          //               ),
          //               administratorCounting: undefined,
          //               commonMemberCounting: 1,
          //               firstAttendanceAdministratorCounting: undefined,
          //               firstAttendanceCommonMemberCounting:
          //                 contractorAttendance.isFirstAttendance === true
          //                   ? 1
          //                   : undefined,
          //               elderlyAdministratorCounting: undefined,
          //               elderlyCommonMemberCounting: is65Age ? 1 : undefined,
          //               contractorUUID: params.contractorUUID,
          //               tongPlaceUUID:
          //                 getTongPlaceUUIDFromHongTongAttendanceEntity(
          //                   contractorAttendance,
          //                 ),
          //             });
          //           return this.contractorAttendanceCountsService.increaseContractorAttendanceCount(
          //             commonMemberIncreaseContractorAttendanceCountParams,
          //             queryRunner,
          //           );
          //         },
          //       ),
          //       ...countedContractorAttendanceList.map(
          //         (contractorAttendance) => {
          //           const commonMemberDecreaseContractorAttendanceCountParams =
          //             new UpdateContractorAttendanceCountDto({
          //               targetDay: new Date(
          //                 contractorAttendance.attendanceDateLocal,
          //               ),
          //               administratorCounting: 1,
          //               commonMemberCounting: undefined,
          //               firstAttendanceAdministratorCounting:
          //                 contractorAttendance.isFirstAttendance === true
          //                   ? 1
          //                   : undefined,
          //               firstAttendanceCommonMemberCounting: undefined,
          //               elderlyAdministratorCounting: is65Age ? 1 : undefined,
          //               elderlyCommonMemberCounting: undefined,
          //               contractorUUID: params.contractorUUID,
          //               tongPlaceUUID:
          //                 getTongPlaceUUIDFromHongTongAttendanceEntity(
          //                   contractorAttendance,
          //                 ),
          //             });
          //           return this.contractorAttendanceCountsService.decreaseContractorAttendanceCount(
          //             commonMemberDecreaseContractorAttendanceCountParams,
          //             queryRunner,
          //           );
          //         },
          //       ),
          //     ]);
          //   } else if (
          //     !administratorRole.includes(
          //       USER_TYPE[contractorPermission.role],
          //     ) &&
          //     body.role !== USER_TYPE.COMMON_MEMBER
          //   ) {
          //     await Promise.all([
          //       ...countedContractorAttendanceList.map(
          //         (contractorAttendance) => {
          //           const administratorIncreaseContractorAttendanceCountParams =
          //             new UpdateContractorAttendanceCountDto({
          //               targetDay: new Date(
          //                 contractorAttendance.attendanceDateLocal,
          //               ),
          //               administratorCounting: 1,
          //               commonMemberCounting: undefined,
          //               firstAttendanceAdministratorCounting:
          //                 contractorAttendance.isFirstAttendance === true
          //                   ? 1
          //                   : undefined,
          //               firstAttendanceCommonMemberCounting: undefined,
          //               elderlyAdministratorCounting: is65Age ? 1 : undefined,
          //               elderlyCommonMemberCounting: undefined,
          //               contractorUUID: params.contractorUUID,
          //               tongPlaceUUID:
          //                 getTongPlaceUUIDFromHongTongAttendanceEntity(
          //                   contractorAttendance,
          //                 ),
          //             });
          //
          //           return this.contractorAttendanceCountsService.increaseContractorAttendanceCount(
          //             administratorIncreaseContractorAttendanceCountParams,
          //             queryRunner,
          //           );
          //         },
          //       ),
          //       ...countedContractorAttendanceList.map(
          //         (contractorAttendance) => {
          //           const administratorMemberDecreaseContractorAttendanceCountParams =
          //             new UpdateContractorAttendanceCountDto({
          //               targetDay: new Date(
          //                 contractorAttendance.attendanceDateLocal,
          //               ),
          //               administratorCounting: undefined,
          //               commonMemberCounting: 1,
          //               firstAttendanceAdministratorCounting: undefined,
          //               firstAttendanceCommonMemberCounting:
          //                 contractorAttendance.isFirstAttendance === true
          //                   ? 1
          //                   : undefined,
          //               elderlyAdministratorCounting: undefined,
          //               elderlyCommonMemberCounting: is65Age ? 1 : undefined,
          //               contractorUUID: params.contractorUUID,
          //               tongPlaceUUID:
          //                 getTongPlaceUUIDFromHongTongAttendanceEntity(
          //                   contractorAttendance,
          //                 ),
          //             });
          //           return this.contractorAttendanceCountsService.decreaseContractorAttendanceCount(
          //             administratorMemberDecreaseContractorAttendanceCountParams,
          //             queryRunner,
          //           );
          //         },
          //       ),
          //     ]);
          //   } else {
          //     // 관리자 <-> 근로자 권한 변경이 아니라 관리자에서 관리자로 권한이 변경된 경우는 카운트를 수정할 필요 없다.
          //     // ex. manager 에서 co-owner 가 되는 경우
          //   }
          // }
        }
        /**
         * @TODO 협력사 권한 수정처럼 현장 권한 주는 걸로 할지 확인 하도록 한다.
         */
        const updatedPermission =
          await this.contractorPermissionsService.upsertContractorPermission(
            contractorPermission,
            contractorViewerPermission,
            upsertContractorPermissionDto,
            queryRunner,
          );
        const updatedContractorPermissionProfile =
          await this.contractorPermissionProfilesService.upsertContractorPermission(
            contractorPermissionProfile,
            updatedPermission,
            upsertContractorPermissionDto,
            queryRunner,
          );
        if (
          upsertContractorPermissionDto.phone ||
          upsertContractorPermissionDto.userName
        ) {
          const params = {};
          if (upsertContractorPermissionDto.phone)
            params['phone'] = upsertContractorPermissionDto.phone;
          if (upsertContractorPermissionDto.userName)
            params['name'] = upsertContractorPermissionDto.userName;
          const updatedProfile = await this.profilesService.updateProfile(
            params,
            upsertContractorPermissionDto.userUUID,
            queryRunner,
          );
          return {
            profile: updatedProfile,
            contractorPermission: updatedPermission,
            contractorPermissionProfile: updatedContractorPermissionProfile,
          };
        }
        return {
          contractorPermission: updatedPermission,
          contractorPermissionProfile: updatedContractorPermissionProfile,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    result.isIncludeAttendanceAggregation = body.isIncludeAttendanceAggregation;
    return result;
  }
}
