import {
  Body,
  Controller,
  Get,
  Inject,
  Patch,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { AttendanceAccidentsService } from './attendance-accidents.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiGoneResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiRequestTimeoutResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
import { TooManyRequestResponse } from '../../baseResponse/tooManyRequestResponse';
import { UnAuthorizationResponse } from '../../baseResponse/unAuthorizationResponse';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  GONE_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { RequestParam } from '../../decorators/RequestParam';
import { FindAttendanceAccidentWithAttendanceUUIDDto } from './dto/find-attendance-accident.dto';
import { User } from '../users/entities/user.entity';
import {
  FindAttendanceAccidentSuccessResponse,
  FindAttendanceAccidentWithQuerySuccessResponse,
} from './responses/find-attendance-accident.success.response';
import { Request } from 'express';
import {
  UpdateAttendanceAccidentDto,
  UpdateAttendanceAccidentResponderInfoDto,
} from './dto/update-attendance-accident.dto';
import { getKenAndValueArrayFromEnum } from '../../utils/EnumUtil';
import { generateGFMTable, lineBreakFromMD } from '../../utils/MarkDownUtils';
import {
  ATTENDANCE_ACCIDENT_RESPONDER,
  ATTENDANCE_ACCIDENT_SWAGGER,
} from './enum/attendance-accident-responder.enum';
import {
  executeQueryAndOperationWithTransaction,
  executeQueryWithTransaction,
} from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FindResponderPermissionProfileDefaultResponse } from './responses/find-attendance-accident-responder-profile.response';
import { ModifyAttendanceAccidentDto } from './dto/modify-attendance-accident.dto';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import {
  FindContractorAttendanceDto,
  FindPartnerCompanyAttendanceDto,
  FindTongPlaceAttendanceDto,
} from '../attendances/dto/find-attendance.dto';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { ATTENDANCE_NOTE } from '../attendances/enum/attendance-note.enum';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { ContractorAttendancesService } from '../contractor-attendances/contractor-attendances.service';
import { PartnerCompanyAttendancesService } from '../partner-company-attendances/partner-company-attendances.service';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { RequestQuery } from '../../decorators/RequestQuery';
import { GetAttendanceAccidentQueryDto } from './dto/get-attendance-accident.dto';
import { FindTongPlacePermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { RoleGuard } from '../../guard/RoleGuard';
import { Roles } from '../../decorators/roles.decorator';
import { RoleGuardDTOFactory } from '../../guard/dto/role-guard.dto';
import * as moment from 'moment-timezone';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/attendance-accidents'])
@Controller({ version: '1', path: RESOURCE_ENUM['/attendance-accidents'] })
export class AttendanceAccidentsController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly attendanceAccidentsService: AttendanceAccidentsService,
    private readonly contractorAttendancesService: ContractorAttendancesService,
    private readonly partnerCompanyAttendancesService: PartnerCompanyAttendancesService,
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `사고가 등록된 출근의 사고내용 조회 API.`,
    description: `사고가 등록된 출근의 사고내용 조회 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 사고 내역.`,
    type: FindAttendanceAccidentSuccessResponse,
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
    description: GONE_RESPONSE_MESSAGE,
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
    name: 'tongPlaceAttendanceUUID',
    description: '사고내역 조회할 출근 UUID',
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/:tongPlaceAttendanceUUID')
  async findOneAttendanceAccidentWithAttendanceUUID(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindAttendanceAccidentWithAttendanceUUIDDto,
  ) {
    const result =
      await this.attendanceAccidentsService.findOneAttendanceAccidentWithAttendanceUUID(
        params,
      );
    const attendanceAccident = {
      ...result,
      register: {
        name: (result.tongPlaceAttendance.user as User).profile.name,
        phone: (result.tongPlaceAttendance.user as User).profile.phone,
        affiliatedCompany: result.tongPlaceAttendance.affiliatedCompany,
        affiliatedCompanyType: result.tongPlaceAttendance.affiliatedCompanyType,
        jobTitle: result.tongPlaceAttendance.jobTitle,
      },
      responder: {
        contractorResponder: result.responderContractorPermissionProfile,
        partnerCompanyResponder:
          result.responderPartnerCompanyPermissionProfile,
        tongPlaceResponder: result.responderTongPlacePermissionProfile,
      },
    };
    delete attendanceAccident.tongPlaceAttendance;
    delete attendanceAccident.responderContractorPermissionProfile;
    delete attendanceAccident.responderPartnerCompanyPermissionProfile;
    delete attendanceAccident.responderTongPlacePermissionProfile;
    return attendanceAccident;
  }

  @ApiOperation({
    summary: `사고 발생 조치란에서 관리자 정보를 표현할 permission profile 조회 API.`,
    description: `사고 발생 조치란에서 관리자 정보를 표현할 permission profile 조회 API.`,
  })
  @ApiCreatedResponse({
    description: `조회 성공. 조회된 관리자의 permission profile`,
    type: FindResponderPermissionProfileDefaultResponse,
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
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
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
    name: 'resource',
    description: `관리자 소속 ${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(ATTENDANCE_ACCIDENT_SWAGGER),
    ])}`,
  })
  @ApiParam({
    name: 'resourceUUID',
    description: `관리자 소속 UUID${lineBreakFromMD}
  시공사 관리자라면 시공사UUID, 협력사 관리자는 협력사 UUID, 현장 관리자는 현장 UUID`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/responder-permission-profile/:resource/:resourceUUID')
  async findResponderPermissionProfile(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdateAttendanceAccidentResponderInfoDto,
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    const result =
      await this.attendanceAccidentsService.findResponderPermissionProfile(
        params,
        userUUID,
      );
    return result;
  }

  @ApiOperation({
    summary: `사고 조치 내역 업데이트 API.`,
    description: `사고 조치 내역 업데이트 API. 조치자의 경우  user, team 항목은 제외하고 permission profile과 resource, jobTitle만 내려보낸다.`,
  })
  @ApiCreatedResponse({
    description: `수정 성공. 수정된 사고 내역.`,
    type: FindAttendanceAccidentSuccessResponse,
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
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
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
    name: 'resource',
    description: `관리자 소속 ${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(ATTENDANCE_ACCIDENT_SWAGGER),
    ])}`,
  })
  @ApiParam({
    name: 'resourceUUID',
    description: `관리자 소속 UUID${lineBreakFromMD}
  시공사 관리자라면 시공사UUID, 협력사 관리자는 협력사 UUID, 현장 관리자는 현장 UUID`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Patch('update-measure/:resource/:resourceUUID')
  async updateAttendanceAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdateAttendanceAccidentResponderInfoDto,
    @Body() body: UpdateAttendanceAccidentDto,
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        let responderContractorPermissionProfile = null;
        let responderPartnerCompanyPermissionProfile = null;
        let responderTongPlacePermissionProfile = null;
        if (params.resource === ATTENDANCE_ACCIDENT_RESPONDER.CONTRACTOR) {
          responderContractorPermissionProfile =
            await this.attendanceAccidentsService.findResponderPermissionProfile(
              params,
              userUUID,
              queryRunner,
            );
        } else if (
          params.resource === ATTENDANCE_ACCIDENT_RESPONDER.PARTNER_COMPANY
        ) {
          responderPartnerCompanyPermissionProfile =
            await this.attendanceAccidentsService.findResponderPermissionProfile(
              params,
              userUUID,
              queryRunner,
            );
        } else if (
          params.resource === ATTENDANCE_ACCIDENT_RESPONDER.TONG_PLACE
        ) {
          responderTongPlacePermissionProfile =
            await this.attendanceAccidentsService.findResponderPermissionProfile(
              params,
              userUUID,
              queryRunner,
            );
        }
        const updateAttendanceAccident =
          await this.attendanceAccidentsService.updateAttendanceAccident(
            body,
            responderContractorPermissionProfile,
            responderPartnerCompanyPermissionProfile,
            responderTongPlacePermissionProfile,
            queryRunner,
          );

        const findTongPlaceAttendanceParams = new FindTongPlaceAttendanceDto({
          uuid: body.tongPlaceAttendanceUUID,
        });
        const updateNoteTongPlaceAttendance =
          await this.tongPlaceAttendancesService.findOneTongPlaceAttendance(
            findTongPlaceAttendanceParams,
            queryRunner,
          );
        await this.tongPlaceAttendancesService.updateTongPlaceAttendanceNote(
          updateNoteTongPlaceAttendance,
          ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
          queryRunner,
        );

        const targetDayUTC = updateNoteTongPlaceAttendance.attendanceDateUTC;
        if (updateNoteTongPlaceAttendance.contractorUUID) {
          const findContractorAttendanceParams =
            new FindContractorAttendanceDto({
              targetDayUTC: targetDayUTC,
              userUUID: (updateNoteTongPlaceAttendance.user as User).uuid,
              contractorUUID: updateNoteTongPlaceAttendance.contractorUUID,
              tongPlaceUUID: (
                updateNoteTongPlaceAttendance.tongPlace as TongPlace
              ).uuid,
            });
          const updateNoteContractorAttendance =
            await this.contractorAttendancesService.findOneContractorAttendance(
              findContractorAttendanceParams,
              queryRunner,
            );
          await this.contractorAttendancesService.updateContractorAttendanceNote(
            updateNoteContractorAttendance,
            ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
            queryRunner,
          );
        }
        if (updateNoteTongPlaceAttendance.partnerCompanyUUID) {
          const findPartnerCompanyAttendanceParams =
            new FindPartnerCompanyAttendanceDto({
              targetDayUTC: targetDayUTC,
              userUUID: (updateNoteTongPlaceAttendance.user as User).uuid,
              partnerCompanyUUID:
                updateNoteTongPlaceAttendance.partnerCompanyUUID,
              tongPlaceUUID: (
                updateNoteTongPlaceAttendance.tongPlace as TongPlace
              ).uuid,
            });
          const updateNotePartnerCompanyAttendance =
            await this.partnerCompanyAttendancesService.findOnePartnerCompanyAttendance(
              findPartnerCompanyAttendanceParams,
              queryRunner,
            );
          await this.partnerCompanyAttendancesService.updatePartnerCompanyAttendanceNote(
            updateNotePartnerCompanyAttendance,
            ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
            queryRunner,
          );
        }
        return updateAttendanceAccident;
      },
      getSerializedErrorHandler(this.logger),
    );
    const updatedAttendanceAccident = {
      ...result,
      register: {
        name: (result.tongPlaceAttendance.user as User).profile.name,
        affiliatedCompany: result.tongPlaceAttendance.affiliatedCompany,
        affiliatedCompanyType: result.tongPlaceAttendance.affiliatedCompanyType,
        jobTitle: result.tongPlaceAttendance.jobTitle,
      },
      responder: {
        contractorResponder: result.responderContractorPermissionProfile,
        partnerCompanyResponder:
          result.responderPartnerCompanyPermissionProfile,
        tongPlaceResponder: result.responderTongPlacePermissionProfile,
      },
    };
    delete updatedAttendanceAccident.tongPlaceAttendance;
    delete updatedAttendanceAccident.responderContractorPermissionProfile;
    delete updatedAttendanceAccident.responderPartnerCompanyPermissionProfile;
    delete updatedAttendanceAccident.responderTongPlacePermissionProfile;
    return updatedAttendanceAccident;
  }

  @ApiOperation({
    summary: `사고 조치 내역 수정 API.`,
    description: `사고 조치 내역 수정 API. 사고 발생 사유, 조치 내역만 수정 가능하다.`,
  })
  @ApiCreatedResponse({
    description: `수정 성공. 수정된 사고 내역.`,
    type: FindAttendanceAccidentSuccessResponse,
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
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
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
    name: 'resource',
    description: `관리자 소속 ${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(ATTENDANCE_ACCIDENT_SWAGGER),
    ])}`,
  })
  @ApiParam({
    name: 'resourceUUID',
    description: `관리자 소속 UUID${lineBreakFromMD}
  시공사 관리자라면 시공사UUID, 협력사 관리자는 협력사 UUID, 현장 관리자는 현장 UUID`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Patch('/modify/:resource/:resourceUUID')
  async modifyAttendanceAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdateAttendanceAccidentResponderInfoDto,
    @Body() body: ModifyAttendanceAccidentDto,
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        let responderContractorPermissionProfile = null;
        let responderPartnerCompanyPermissionProfile = null;
        let responderTongPlacePermissionProfile = null;
        if (params.resource === ATTENDANCE_ACCIDENT_RESPONDER.CONTRACTOR) {
          responderContractorPermissionProfile =
            await this.attendanceAccidentsService.findResponderPermissionProfile(
              params,
              userUUID,
              queryRunner,
            );
        } else if (
          params.resource === ATTENDANCE_ACCIDENT_RESPONDER.PARTNER_COMPANY
        ) {
          responderPartnerCompanyPermissionProfile =
            await this.attendanceAccidentsService.findResponderPermissionProfile(
              params,
              userUUID,
              queryRunner,
            );
        } else if (
          params.resource === ATTENDANCE_ACCIDENT_RESPONDER.TONG_PLACE
        ) {
          responderTongPlacePermissionProfile =
            await this.attendanceAccidentsService.findResponderPermissionProfile(
              params,
              userUUID,
              queryRunner,
            );
        }

        const modifiedAttendanceAccident =
          await this.attendanceAccidentsService.modifyAttendanceAccident(
            body,
            responderContractorPermissionProfile,
            responderPartnerCompanyPermissionProfile,
            responderTongPlacePermissionProfile,
            queryRunner,
          );
        return modifiedAttendanceAccident;
      },
      getSerializedErrorHandler(this.logger),
    );
    const modifiedAttendanceAccident = {
      ...result,
      register: {
        name: (result.tongPlaceAttendance.user as User).profile.name,
        phone: (result.tongPlaceAttendance.user as User).profile.phone,
        affiliatedCompany: result.tongPlaceAttendance.affiliatedCompany,
        affiliatedCompanyType: result.tongPlaceAttendance.affiliatedCompanyType,
        jobTitle: result.tongPlaceAttendance.jobTitle,
      },
      responder: {
        contractorResponder: result.responderContractorPermissionProfile,
        partnerCompanyResponder:
          result.responderPartnerCompanyPermissionProfile,
        tongPlaceResponder: result.responderTongPlacePermissionProfile,
      },
    };
    delete modifiedAttendanceAccident.tongPlaceAttendance;
    delete modifiedAttendanceAccident.responderContractorPermissionProfile;
    delete modifiedAttendanceAccident.responderPartnerCompanyPermissionProfile;
    delete modifiedAttendanceAccident.responderTongPlacePermissionProfile;
    return modifiedAttendanceAccident;
  }

  @ApiOperation({
    summary: `사고자 목록 조회 API.`,
    description: `사고자 목록 조회 API. ${lineBreakFromMD}
    accidentMeasure이 null이면 사고발생, null이 아니면 사고조치완료 상태이다.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 사고 등록된 출근 리스트.`,
    type: FindAttendanceAccidentWithQuerySuccessResponse,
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
    description: GONE_RESPONSE_MESSAGE,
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
    name: 'tongPlaceUUID',
    description: '사고자 목록 조회할 현장 UUID',
  })
  @ApiQuery({
    type: () => GetAttendanceAccidentQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @Get('/get-list/:tongPlaceUUID')
  async findResourceAttendanceAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetAttendanceAccidentQueryDto,
  ) {
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        query.targetDay = moment(query.targetDay).startOf('day').toDate();
        const { attendanceAccident, count } =
          await this.attendanceAccidentsService.findResourceAttendanceAccident(
            params,
            query,
            null,
            true,
            queryRunner,
          );

        if (attendanceAccident.length !== 0) {
          const userTongPlacePermissionProfileList = await Promise.all(
            Array.from({ length: attendanceAccident.length }, (k, v) => {
              const findTongPlacePermissionParams =
                new FindTongPlacePermissionProfileDto({
                  userUUID: (
                    attendanceAccident[v].tongPlaceAttendance.user as User
                  ).uuid,
                  tongPlaceUUID: params.tongPlaceUUID,
                });
              return this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
                findTongPlacePermissionParams,
                true,
                queryRunner,
              );
            }),
          );
          const modifyAttendanceAccident = attendanceAccident.map(
            (item, idx) => {
              const modifiedAttendanceAccident = {
                ...item,
                register: {
                  name: (item.tongPlaceAttendance.user as User).profile.name,
                  phone: userTongPlacePermissionProfileList[idx].phone,
                  affiliatedCompany: item.tongPlaceAttendance.affiliatedCompany,
                  affiliatedCompanyType:
                    item.tongPlaceAttendance.affiliatedCompanyType,
                  jobTitle: item.tongPlaceAttendance.jobTitle,
                },
                responder: {
                  contractorResponder:
                    item.responderContractorPermissionProfile,
                  partnerCompanyResponder:
                    item.responderPartnerCompanyPermissionProfile,
                  tongPlaceResponder: item.responderTongPlacePermissionProfile,
                },
              };
              delete modifiedAttendanceAccident.tongPlaceAttendance;
              delete modifiedAttendanceAccident.responderContractorPermissionProfile;
              delete modifiedAttendanceAccident.responderPartnerCompanyPermissionProfile;
              delete modifiedAttendanceAccident.responderTongPlacePermissionProfile;
              return modifiedAttendanceAccident;
            },
          );
          return { attendanceAccident: modifyAttendanceAccident, count };
        } else {
          return { attendanceAccident, count };
        }
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }
}
