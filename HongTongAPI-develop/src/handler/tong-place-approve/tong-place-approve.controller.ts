import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiOperation,
  ApiRequestTimeoutResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import {
  Body,
  Controller,
  Headers,
  Inject,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { TongPlaceApproveService } from './tong-place-approve.service';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { JWTBackOfficeAdminGuard } from '../../guard/JWTBackOfficeAdminGuard';
import { AdminAccessTokenHeaderDTO } from '../../base/refresh-token.dto';
import { Request } from 'express';
import { ApproveBodyDto, ApproveDto } from './dto/approveDto';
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
import { TongPlaceApproveSignSuccessResponse } from './responses/tong-place-approve.success.response';
import { JWTSalesManagerGuard } from '../../guard/JWTSalesManagerGuard';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/approve'])
@Controller({ version: '1', path: RESOURCE_ENUM['/approve'] })
export class TongPlaceApproveController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly tongPlaceApproveService: TongPlaceApproveService,
  ) {}
  @ApiOperation({
    summary: `백오피스 관리자가 현장 결재 데이터 생성 API.`,
    description: `백오피스 관리자가 현장 결재 데이터 생성 API.`,
  })
  @ApiCreatedResponse({
    description: `결재 정보.`,
    type: TongPlaceApproveSignSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTBackOfficeAdminGuard)
  @Post('back-office/tong-places')
  async signApproveDataByAdmin(
    @Body() body: ApproveBodyDto,
    @Headers() headers: AdminAccessTokenHeaderDTO,
    @Req() req: Request,
  ) {
    const signerUUID = req.decodedToken.user.user.uuid;
    const approveData = new ApproveDto({
      ...body,
      signerUUID,
    });
    const signResult = await this.tongPlaceApproveService.sign(approveData);
    return { approveData: signResult };
  }
  @ApiOperation({
    summary: `영업 파트너(Sales Manager)가 현장 결재 데이터 생성 API.`,
    description: `영업 파트너(Sales Manager)가 현장 결재 데이터 생성 API.`,
  })
  @ApiCreatedResponse({
    description: `결재 정보.`,
    type: TongPlaceApproveSignSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTSalesManagerGuard)
  @Post('sales-managers/tong-places')
  async signApproveDataBySalesManager(
    @Body() body: ApproveBodyDto,
    @Headers() headers: AdminAccessTokenHeaderDTO,
    @Req() req: Request,
  ) {
    const signerUUID = req.decodedToken.user.user.uuid;
    const approveData = new ApproveDto({
      ...body,
      signerUUID,
    });
    const signResult = await this.tongPlaceApproveService.sign(approveData);
    return { approveData: signResult };
  }
}
