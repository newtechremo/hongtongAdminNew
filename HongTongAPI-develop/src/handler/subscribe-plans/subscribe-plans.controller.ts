import { Body, Controller, Get, Post, ValidationPipe } from '@nestjs/common';
import { SubscribePlansService } from './subscribe-plans.service';
import { CreateSubscribePlanDto } from './dto/create-subscribe-plan.dto';
import { RequestQuery } from '../../decorators/RequestQuery';
import { FindSubscribePlanQueryDto } from './dto/find-subscribe-plan.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { GetPageNo } from '../../utils/PageNationUtils';
import {
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiGoneResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiRequestTimeoutResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
import { TooManyRequestResponse } from '../../baseResponse/tooManyRequestResponse';
import { UnAuthorizationResponse } from '../../baseResponse/unAuthorizationResponse';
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
import { SubscribePlanDefaultSuccessResponse } from './responses/subscribe-plan.success.response';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/subscribe-plans'])
@Controller({ version: '1', path: RESOURCE_ENUM['/subscribe-plans'] })
export class SubscribePlansController {
  constructor(private readonly subscribePlansService: SubscribePlansService) {}

  @ApiOperation({
    summary: `구독 플랜 생성 API.`,
    description: `구독 플랜 생성 API.`,
    deprecated: true,
  })
  @Post()
  async create(@Body() createSubscribePlanDto: CreateSubscribePlanDto) {
    return this.subscribePlansService.createSubscribePlan(
      createSubscribePlanDto,
    );
  }

  @ApiOperation({
    summary: `주문 가능한 구독 플랜 조회 API.`,
    description: `주문 가능한 구독 플랜 조회 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 구독 플랜`,
    type: [SubscribePlanDefaultSuccessResponse],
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
  @ApiQuery({
    type: FindSubscribePlanQueryDto,
  })
  // @ApiBearerAuth('authorization')
  // @UseGuards(JWTUserGuard)
  @Get('/available/list')
  async findAllOrderAvailableSubscribePlan(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindSubscribePlanQueryDto,
  ) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const page = GetPageNo(query.page);
    query.page = page;
    query.count = pageItemCount;
    return this.subscribePlansService.findAll(query);
  }
}
