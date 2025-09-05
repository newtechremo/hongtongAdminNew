import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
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
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { RemoLogger } from '../../logger/RemoLogger';
import { JWTBackOfficeAdminGuard } from '../../guard/JWTBackOfficeAdminGuard';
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
import { GetCodeListDto, GetCodeListQueryDto } from './dto/get-code.dto';
import { GetReferralCodeListSuccessResponse } from './responses/get-referral-code-list.success.response';
import { IssueCodeBodyDto, IssueCodeDto } from './dto/issue-code.dto';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { IssueReferralCodeSuccessResponse } from './responses/issue-referral-code.success.response';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import { ReferralCodesRegisterTongPlaceService } from './referral-codes-register-tong-place.service';
import { ReferralCodesRegisterContractorService } from './referral-codes-register-contractor.service';
import {
  UpdateReferralCodeBodyDto,
  UpdateReferralCodeDto,
} from './dto/update-code.dto';
import { DiscardCodeDto, DiscardCodeParamsDto } from './dto/discard-code.dto';
import { RemoveCodeDto, RemoveCodeDtoParamsDto } from './dto/remove-code.dto';
import { DeleteReferralCodeSuccessResponse } from './responses/delete-referral-code.success.response';
import { SESService } from '../../aws/ses.service';
import { ConfigService } from '@nestjs/config';
import { GenerateMailTemplateReferralCodeDto } from '../../aws/dto/generate-mail-template-welcome.dto';
import { CountryCode, parsePhoneNumber } from 'libphonenumber-js';
import { AdminProfilesService } from '../admin-profiles/admin-profiles.service';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/admins/referral-codes'])
@Controller({ version: '1', path: RESOURCE_ENUM['/admins/referral-codes'] })
@UseGuards(JWTBackOfficeAdminGuard)
export class AdminsReferralCodesController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly referralCodesService: ReferralCodesService,
    private readonly referralCodesRegisterContractorService: ReferralCodesRegisterContractorService,
    private readonly referralCodesRegisterTongPlaceService: ReferralCodesRegisterTongPlaceService,
    private readonly adminProfilesService: AdminProfilesService,
    private readonly sesService: SESService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `추천 코드 리스트 죄회하는 API`,
    description: `슈퍼관리자면 전체 조회 API`,
  })
  @ApiOkResponse({
    description: `조회 성공, 추천코드 리스트`,
    type: GetReferralCodeListSuccessResponse,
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
  @UseGuards(JWTBackOfficeAdminGuard)
  @ApiBearerAuth('authorization')
  @Get('list')
  async getAllReferralCodes(
    @Query() query: GetCodeListQueryDto,
    @Req() req: Request,
  ) {
    const getCodeListDto = new GetCodeListDto({
      ...query,
      isSuperAdmin: true,
    });
    return await this.referralCodesService.findAllCodes(getCodeListDto);
  }
  @ApiOperation({
    summary: `추천 코드 발급하는 API`,
    description: `추천 코드 발급하는 API. 백오피스 관리자 페이지에서 세일즈매니저에 추천코드 발행시 사용한다.${lineBreakFromMD}
    기획이 나중에 바뀔 경우를 생각해서 일단 ownerUUID(발행한 추천코드를 소유할 소유자 여기서는 세일즈 매니저) 는 optional 처리 되어있으며${lineBreakFromMD}
    현재 기획에서는 무조건 해당 추천코드 소유할 세일즈 매니저 uuid 를 ownerUUID 에 세팅해서 보내도록한다.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공, 생성된 추천코드`,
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
  @Post()
  async issueReferralCode(@Body() body: IssueCodeBodyDto, @Req() req: Request) {
    const admin = req.decodedToken.user.user;
    const expiredAt = this.referralCodesService.generateExpiredAt(
      body.expiredParams.expiredValue,
      body.expiredParams.offset,
    );
    const paramsDto = new IssueCodeDto({
      ...body,
      expiredAt,
      issuerUUID: admin.uuid,
    });
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const referralCode = await this.referralCodesService.issueCode(
          paramsDto,
          queryRunner,
        );
        return { referralCode };
      },
      getSerializedErrorHandler(this.logger),
    );
    if (paramsDto.ownerUUID) {
      const salesManagerHost = this.configService.get('SALES_MANAGER_HOST');
      const tongContactEmail = this.configService.get(
        'TONG_PEOPLE_CONTACT_EMAIL',
      );
      const tongContactPhone = this.configService.get(
        'TONG_PEOPLE_CONTACT_PHONE',
      );
      const { userProfile } =
        await this.adminProfilesService.findOneSalesManagerProfileByUUID(
          paramsDto.ownerUUID,
        );
      if (!userProfile) return result;
      const tongContactPhoneNumberInstance = parsePhoneNumber(
        tongContactPhone,
        'KR',
      );
      const salesManagerPhoneNumberInstance = parsePhoneNumber(
        userProfile.owner.phone,
        userProfile.owner.locale.split('-')[1] as CountryCode,
      );
      await this.sesService.sendReferralCodeSalesPartnerEmail(
        new GenerateMailTemplateReferralCodeDto({
          accessSiteURL: `https://${salesManagerHost}`,
          contactEmailAddress: tongContactEmail,
          contactPhone: tongContactPhoneNumberInstance.formatInternational(),
          salesPartnerEmail: userProfile.email,
          phone: salesManagerPhoneNumberInstance.formatInternational(),
          referralCode: result.referralCode.code,
          salesPartnerCompanyName: userProfile.salesPartnerCompanyName,
        }),
        this.configService,
      );
    }
    return result;
  }

  @ApiOperation({
    summary: `추천 코드 수정하는 API`,
    description: `추천 코드 수정하는 API. 리모 관리자가 Sales Manager 에게 발행된 추천코드를 수정할 때 사용하는 API.`,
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
    const paramsDto = new UpdateReferralCodeDto({
      ...body,
    });
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const referralCode =
          await this.referralCodesService.updateSalesManagerCodeByAdmin(
            paramsDto,
            queryRunner,
          );
        return { referralCode };
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `추천 코드 폐기(삭제랑 다름) API`,
    description: `추천 코드 폐기(삭제랑 다름) API. 리모 관리자가 Sales Manager 에게 발행된 추천코드를 폐기(사용불가처리) 때 사용하는 API.${lineBreakFromMD}
    새로운 추천코드를 발행해서 등록하지 않는 한 해당 Sales Manager 는 추가로 본인 코드로 시공사,현장등이 등록이 안됨`,
  })
  @ApiCreatedResponse({
    description: `폐기 성공, 폐기된 추천코드`,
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
  @Patch('/discard/:referralCodeUUID')
  async discardReferralCode(
    @Param() params: DiscardCodeParamsDto,
    @Req() req: Request,
  ) {
    const paramsDto = new DiscardCodeDto({
      ...params,
    });
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const referralCode =
          await this.referralCodesService.discardSalesManagerCodeByAdmin(
            paramsDto,
            queryRunner,
          );
        return { referralCode };
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `추천 코드 활성화(폐기의 반대.) API`,
    description: `추천 코드 활성화(폐기의 반대.) API. 리모 관리자가 Sales Manager 에게 발행된 추천코드를 활성화 처리할 때 사용하는 API`,
  })
  @ApiCreatedResponse({
    description: `활성화 성공, 황성화된 추천코드`,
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
  @Patch('/activate/:referralCodeUUID')
  async activateReferralCode(
    @Param() params: DiscardCodeParamsDto,
    @Req() req: Request,
  ) {
    const paramsDto = new DiscardCodeDto({
      ...params,
    });
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const referralCode =
          await this.referralCodesService.activateSalesManagerCodeByAdmin(
            paramsDto,
            queryRunner,
          );
        return { referralCode };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `추천 코드 삭제 API`,
    description: `추천 코드 리모 관리자가 Sales Manager 의 추천코드 삭제하는 API`,
  })
  @ApiCreatedResponse({
    description: `삭제 성공, 삭제된 추천코드`,
    type: DeleteReferralCodeSuccessResponse,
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
  @Delete('/discard/:referralCodeUUID')
  async removeReferralCode(
    @Param() params: RemoveCodeDtoParamsDto,
    @Req() req: Request,
  ) {
    const paramsDto = new RemoveCodeDto({
      ...params,
    });
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const isSuccess =
          await this.referralCodesService.removeSalesManagerCodeByAdmin(
            paramsDto,
            queryRunner,
          );
        return { isSuccess };
      },
      getSerializedErrorHandler(this.logger),
    );
  }
}
