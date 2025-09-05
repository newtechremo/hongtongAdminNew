import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiRequestTimeoutResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import {
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { RemoLogger } from '../../logger/RemoLogger';
import { NationalHolidaysService } from './national-holidays.service';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { UnAuthorizationResponse } from '../../baseResponse/unAuthorizationResponse';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { ConflictResponse } from '../../baseResponse/conflictResponse';
import { TooManyRequestResponse } from '../../baseResponse/tooManyRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { InternalAuthGuard } from '../../guard/InternalAuthGuard';
import { NationalHoliday } from './entities/national-holiday.entity';
import { GetNationalHolliDaysResponse } from './responses/get-national-holli-days.response';
import {
  GetNationalHolidayNationalParamsDto,
  GetNationalHolidayQueryDto,
  GetNationalHolliDaysDto,
} from './dto/get-national-holiday.dto';
import * as moment from 'moment-timezone';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import { GetMetaDataResponse } from './responses/get-meta-data.response';
import { UpsertMetaDataResponse } from './responses/upsert-meta-data.response';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/national-holli-days'])
@Controller({ version: '1', path: RESOURCE_ENUM['/national-holli-days'] })
export class NationalHolidaysController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    private readonly nationalHolidaysService: NationalHolidaysService,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}
  @ApiOperation({
    summary: `구글 캘린더 MetaData 조회 API.`,
    description: `국가별 공휴일 조회용으로 만들어놓은 구글캘린더 MetaData 조회 API.${lineBreakFromMD}
    임시로 만들어진 API 로 호출하지 않도록 한다.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 모든 국가 공휴일과 해당 국가 캘린더 metadata 리스트 담고 있는 응답`,
    type: GetMetaDataResponse,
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
  @ApiConflictResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
    type: ConflictResponse,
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
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, InternalAuthGuard)
  @Get('/meta-data')
  async getMetaData() {
    const result =
      this.nationalHolidaysService.fetchGoogleCalendarHolliDaysMetaData();
    return { nationalHolliDaysWithMetaData: result };
  }
  @ApiOperation({
    summary: `구글 캘린더 MetaData 저장(Upsert) API.`,
    description: `국가별 공휴일 조회용으로 만들어놓은 구글캘린더 MetaData 이용해서 지원 국가 공휴일 저장(Upsert) API.${lineBreakFromMD}
    해당 API 는 크론작업에서만 호출 하고 별도로 API 호출 하지 않도록 한다.`,
  })
  @ApiCreatedResponse({
    description: `Upsert 성공. 업데이트 혹은 생성된 국가별 공휴일 데이터`,
    type: UpsertMetaDataResponse,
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
  @ApiConflictResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
    type: ConflictResponse,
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
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, InternalAuthGuard)
  @Patch('/meta-data')
  async upsertMetaData(): Promise<{ nationalHolliDays: NationalHoliday[] }> {
    const holliDays =
      await this.nationalHolidaysService.fetchGoogleCalendarHolliDaysMetaData();
    return await executeQueryWithTransaction(
      this.dataSource,
      (queryRunner) => {
        return this.nationalHolidaysService.upsertNationalHolliDayEntities(
          holliDays,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `DB에 저장된 국가별 공휴일 조회 API.`,
    description: `DB에 저장된 국가별 공휴일 조회 API.${lineBreakFromMD}
    공휴일 조회를 위해서 사용하는 API 로 앱이나 기타 시스템 조회용으로는 이 API 를 사용하도록 한다.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 모든 국가 공휴일`,
    type: GetNationalHolliDaysResponse,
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
  @ApiConflictResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
    type: ConflictResponse,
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
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, InternalAuthGuard)
  @Get('/list/:nationalCode')
  async getNationalHolliDays(
    @Param() params: GetNationalHolidayNationalParamsDto,
    @Query() query: GetNationalHolidayQueryDto,
  ): Promise<{
    nationalHolliDays: Array<NationalHoliday>;
  }> {
    const holyDayUTC0 = query.startOfYearDate
      ? moment
          .tz(new Date(query.startOfYearDate), 'utc')
          .startOf('year')
          .toDate()
      : moment.tz(new Date(), 'utc').startOf('year').toDate();
    const paramsDto = new GetNationalHolliDaysDto({
      nationalCode: params.nationalCode,
      holyDayUTC0,
    });
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.nationalHolidaysService.getPublicHolidaysByYearAndCountry(
          paramsDto,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }
}
