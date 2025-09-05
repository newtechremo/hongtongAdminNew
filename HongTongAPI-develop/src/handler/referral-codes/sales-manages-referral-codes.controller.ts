import {
  Body,
  Controller,
  Get,
  Inject,
  Patch,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiExtraModels,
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
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { RemoLogger } from '../../logger/RemoLogger';
import { ReferralCodesService } from './referral-codes.service';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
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
import { Request } from 'express';
import {
  GetCodeListFromSalesManagerDto,
  GetCodeListFromSalesManagerQueryDto,
} from './dto/get-code.dto';
import {
  GetReferralCodeRegisterCodeListSuccessResponse,
  GetReferralCodeRegisterContractorListWithAllRelationsItemResponse,
  GetReferralCodeRegisterTongPlaceListWithAllRelationsItemResponse,
} from './responses/get-referral-code-list.success.response';
import { JWTSalesManagerGuard } from '../../guard/JWTSalesManagerGuard';
import { IssueReferralCodeSuccessResponse } from './responses/issue-referral-code.success.response';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { ReferralCodesRegisterContractorService } from './referral-codes-register-contractor.service';
import { ReferralCodesRegisterTongPlaceService } from './referral-codes-register-tong-place.service';
import {
  UpdateReferralCodeBodyDto,
  UpdateReferralCodeDto,
} from './dto/update-code.dto';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';

@ApiExtraModels(
  GetReferralCodeRegisterTongPlaceListWithAllRelationsItemResponse,
  GetReferralCodeRegisterContractorListWithAllRelationsItemResponse,
)
@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/sales-managers/referral-codes'])
@Controller({
  version: '1',
  path: RESOURCE_ENUM['/sales-managers/referral-codes'],
})
@UseGuards(HealthStatusCheckGuard, JWTSalesManagerGuard)
export class SalesManagesReferralCodesController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly referralCodesService: ReferralCodesService,
    private readonly referralCodesRegisterContractorService: ReferralCodesRegisterContractorService,
    private readonly referralCodesRegisterTongPlaceService: ReferralCodesRegisterTongPlaceService,
    private readonly httpService: HttpService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `추천 코드 사용 리스트 죄회하는 API`,
    description: `슈퍼관리자면 전체 조회. 일반 관리자면 본인 발행 추천코드 사용 리스트 조회하는 API`,
  })
  @ApiOkResponse({
    description: `조회 성공, 추천코드 사용 리스트`,
    type: GetReferralCodeRegisterCodeListSuccessResponse,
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
  @ApiBearerAuth('authorization')
  @Get('list')
  async getAllReferralCodes(
    @Query() query: GetCodeListFromSalesManagerQueryDto,
    @Req() req: Request,
  ) {
    const admin = req.decodedToken.user.user;
    const getCodeListDto = new GetCodeListFromSalesManagerDto({
      ...query,
      isSuperAdmin: false,
      referralCodesRegisterContractorService:
        this.referralCodesRegisterContractorService,
      referralCodesRegisterTongPlaceService:
        this.referralCodesRegisterTongPlaceService,
    });
    return await this.referralCodesService.findCodesByOwnerUUID(
      getCodeListDto,
      admin.uuid,
    );
  }
  @ApiOperation({
    summary: `추천 코드 수정하는 API`,
    description: `추천 코드 수정하는 API. Sales Manager 본인에게 발행된 추천코드를 수정할 때 사용하는 API..`,
  })
  @ApiCreatedResponse({
    description: `수정 성공, 수정된 추천코드`,
    type: IssueReferralCodeSuccessResponse,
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
  @ApiBearerAuth('authorization')
  @Patch()
  async updateReferralCode(
    @Body() body: UpdateReferralCodeBodyDto,
    @Req() req: Request,
  ) {
    const salesManager = req.decodedToken.user.user;
    const paramsDto = new UpdateReferralCodeDto({
      ...body,
    });
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const referralCode =
          await this.referralCodesService.updateSalesManagerCodeBySalesManager(
            paramsDto,
            salesManager.uuid,
            queryRunner,
          );
        return { referralCode };
      },
      getSerializedErrorHandler(this.logger),
    );
  }
}
