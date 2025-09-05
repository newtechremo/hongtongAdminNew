import {
  BadRequestException,
  Controller,
  Get,
  Inject,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { PartnerCompanyAttendanceInfosService } from './partner-company-attendance-infos.service';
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
import { DataSource } from 'typeorm';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { RemoLogger } from '../../logger/RemoLogger';
import { TongPlaceAttendanceInfosService } from '../tong-place-attendance-infos/tong-place-attendance-infos.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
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
import { Roles } from '../../decorators/roles.decorator';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { RoleGuard } from '../../guard/RoleGuard';
import { RoleGuardDTOFactory } from '../../guard/dto/role-guard.dto';
import { executeQueryAndOperationWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { GetAttendanceInfoDefaultQueryDto } from '../attendances/dto/getAttendanceInfoByKeywordQuery.dto';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { getResourceAttendanceInfosSuccessResponse } from '../tong-place-attendance-infos/responses/tong-place-attendance-info-with-total-count.success.response';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';
import { TongPlaceAttendanceInfoWithAttendanceCountType } from '../tong-place-attendance-infos/types/aggregate-type';

@ApiTags(
  RESOURCE_ENUM['/v1'],
  RESOURCE_ENUM['/partner-company-attendance-infos'],
)
@Controller({
  version: '1',
  path: RESOURCE_ENUM['/partner-company-attendance-infos'],
})
export class PartnerCompanyAttendanceInfosController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly partnerCompanyAttendanceInfosService: PartnerCompanyAttendanceInfosService,
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly tongPlaceAttendanceInfosService: TongPlaceAttendanceInfosService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `협력사 출퇴근 내역 상세 조회 API.`,
    description: `협력사 출퇴근 내역 상세 조회 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: getResourceAttendanceInfosSuccessResponse,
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
  @ApiQuery({ type: () => GetAttendanceInfoDefaultQueryDto })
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
  async getPartnerCompanyAttendanceInfos(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetAttendanceInfoDefaultQueryDto,
  ) {
    if (!query.partnerCompanyUUID) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} partner company attendance info need partnerCompanyUUID.`,
      });
    }
    query.startDate = new Date(query.startDate);
    query.endDate = new Date(query.endDate);
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { tongPlaceAttendanceInfo, count } =
          await this.tongPlaceAttendanceInfosService.getTongPlaceAttendanceInfos(
            params,
            query,
            true,
            queryRunner,
          );
        if (tongPlaceAttendanceInfo.length !== 0) {
          const userUUIDList = tongPlaceAttendanceInfo.map(
            (item) => item.userUUID,
          );
          const userAttendanceCount =
            await this.tongPlaceAttendancesService.getTongPlaceAttendanceCountInRangeWithUserUUIDList(
              userUUIDList,
              params,
              query,
              queryRunner,
            );

          tongPlaceAttendanceInfo.forEach((item) => {
            const attendanceCount = userAttendanceCount.filter(
              (countItem) => countItem.userUUID === item.userUUID,
            )[0];
            Object.assign(item, {
              attendanceCount: attendanceCount
                ? Number(attendanceCount.total)
                : 0,
            });
          });
        }
        const tongPlaceAttendanceInfoFilter = tongPlaceAttendanceInfo.filter(
          (item: any) => item.attendanceCount !== 0,
        );
        return {
          partnerCompanyAttendanceInfo:
            tongPlaceAttendanceInfoFilter as TongPlaceAttendanceInfoWithAttendanceCountType[],
          count,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }
}
