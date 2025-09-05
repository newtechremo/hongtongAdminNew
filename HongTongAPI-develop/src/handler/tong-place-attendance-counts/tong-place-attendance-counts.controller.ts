import {
  Controller,
  Get,
  Inject,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { TongPlaceAttendanceCountsService } from './tong-place-attendance-counts.service';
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
  ApiQuery,
  ApiRequestTimeoutResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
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
import { RequestQuery } from '../../decorators/RequestQuery';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { GetAttendanceCountsWithRangeDto } from '../attendance-counts/dto/get-attendance-counts-with-date.dto';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { TongPlaceAttendanceCountWithRangeSuccessResponse } from '../attendance-counts/responses/attendance-counts-with-range-response';
import { RoleGuard } from '../../guard/RoleGuard';
import { Roles } from '../../decorators/roles.decorator';
import { RoleGuardDTOFactory } from '../../guard/dto/role-guard.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import * as moment from 'moment-timezone';
import { AttendanceAccidentsService } from '../attendance-accidents/attendance-accidents.service';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/tong-place-attendance-counts'])
@Controller({
  version: '1',
  path: RESOURCE_ENUM['/tong-place-attendance-counts'],
})
export class TongPlaceAttendanceCountsController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly tongPlaceAttendanceCountsService: TongPlaceAttendanceCountsService,
    private readonly attendanceAccidentsService: AttendanceAccidentsService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `기간별 현장 출근 카운트 조회 API.`,
    description: `기간별 현장 출근 카운트 조회 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: TongPlaceAttendanceCountWithRangeSuccessResponse,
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
    name: `tongPlaceUUID`,
    description: `조회할 현장의 uuid`,
  })
  @ApiQuery({ type: () => GetAttendanceCountsWithRangeDto })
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
        roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @Get('/:tongPlaceUUID')
  async getTongPlaceAttendanceCountsWithRange(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetAttendanceCountsWithRangeDto,
  ) {
    query.startDate = moment(query.startDate).startOf('day').toDate();
    query.endDate = moment(query.endDate).endOf('day').toDate();
    return executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.tongPlaceAttendanceCountsService.getTongPlaceAttendanceCountsWithRange(
          params,
          query,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }
}
