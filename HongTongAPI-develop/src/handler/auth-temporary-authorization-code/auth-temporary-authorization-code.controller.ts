import {
  BadRequestException,
  Body,
  Controller,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthTemporaryAuthorizationCodeService } from './auth-temporary-authorization-code.service';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiOperation,
  ApiParam,
  ApiRequestTimeoutResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import { RemoLogger } from '../../logger/RemoLogger';
import { generateGFMTable, lineBreakFromMD } from '../../utils/MarkDownUtils';
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { ConflictResponse } from '../../baseResponse/conflictResponse';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
import { TooManyRequestResponse } from '../../baseResponse/tooManyRequestResponse';
import { UnAuthorizationResponse } from '../../baseResponse/unAuthorizationResponse';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  AuthTemporaryAuthorizationCodeCreate,
  AuthTemporaryAuthorizationCodeSuccessCreate,
} from './responses/auth-temporary-authorization-code.success.response';
import { CreateAuthTemporaryAuthorizationCodeDto } from './dto/create-auth-temporary-authorization-code.dto';
import { isMobilePhone } from 'class-validator';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { UpdateAuthTemporaryAuthorizationCodeDto } from './dto/update-auth-temporary-authorization-code.dto';
import { AUTHORIZATION_PURPOSE_ENUM } from './enum/authorization-purpose.enum';

function getAuthorizationPurposeTableForDocumentation() {
  return generateGFMTable([
    ['purpose path parameter', '목적'],
    [AUTHORIZATION_PURPOSE_ENUM.SIGN_UP, '유저 가입. 전화번호 인증'],
    [
      AUTHORIZATION_PURPOSE_ENUM.RESET_PASSWORD,
      '유저 비밀번호 리셋. 전화번호 인증',
    ],
  ]);
}

@ApiTags(
  RESOURCE_ENUM['/v1'],
  RESOURCE_ENUM['/auth-temporary-authorization-code'],
)
@Controller({
  version: '1',
  path: RESOURCE_ENUM['/auth-temporary-authorization-code'],
})
export class AuthTemporaryAuthorizationCodeController {
  constructor(
    private readonly authTemporaryAuthorizationCodeService: AuthTemporaryAuthorizationCodeService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `임시 인증 코드 전송 요청 (현재는 모바일 인증만 유효)`,
    description: `임시 인증 코드 전송 요청 API.${lineBreakFromMD}
    인증 코드 요청 목록은 아래 표와 같다.${lineBreakFromMD}
    ${getAuthorizationPurposeTableForDocumentation()}${lineBreakFromMD}
    모바일 인증만 유효하기 때문에 param 값에 email은 입력하지 않는다.${lineBreakFromMD}
    user가 있는 경우 user정보, authorizationCode는 null.${lineBreakFromMD}
    user가 없는 경우 user는 null, 생성된 authorizationCode를 반환한다. (sms 전송)${lineBreakFromMD}
    purpose가 RESET_PASSWORD 인 경우, 해당 폰번호로 가입된 user가 없으면 NotFoundException,${lineBreakFromMD}
    user가 있지만 state가 NEED_PASSWORD_SET 인 경우, ForbiddenException이 throw 된다.
    `,
  })
  @ApiCreatedResponse({
    description: `생성 성공.`,
    type: AuthTemporaryAuthorizationCodeSuccessCreate,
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
  @ApiParam({
    name: 'purpose',
    description: '인증 코드의 목적',
  })
  @UseGuards(HealthStatusCheckGuard)
  @Post('/request-code/:purpose')
  async create(
    @Param('purpose') purpose: AUTHORIZATION_PURPOSE_ENUM,
    @Body()
    createAuthTemporaryAuthorizationCodeDto: CreateAuthTemporaryAuthorizationCodeDto,
  ) {
    if (createAuthTemporaryAuthorizationCodeDto.phone) {
      if (
        !isMobilePhone(
          createAuthTemporaryAuthorizationCodeDto.phone,
          createAuthTemporaryAuthorizationCodeDto.locale,
          { strictMode: false },
        )
      ) {
        throw new BadRequestException({
          message: `Bad request. phone(${createAuthTemporaryAuthorizationCodeDto.phone}) must be a valid mobile phone number from ${createAuthTemporaryAuthorizationCodeDto.locale}`,
        });
      }
    }
    switch (purpose) {
      case AUTHORIZATION_PURPOSE_ENUM.SIGN_UP:
        return this.authTemporaryAuthorizationCodeService.sendAuthorizationSMS(
          createAuthTemporaryAuthorizationCodeDto,
          purpose,
        );
      case AUTHORIZATION_PURPOSE_ENUM.RESET_PASSWORD:
        return this.authTemporaryAuthorizationCodeService.sendAuthorizationSMS(
          createAuthTemporaryAuthorizationCodeDto,
          purpose,
        );
      default:
        throw new BadRequestException({
          message: `Bad request. ${purpose} is invalid`,
        });
    }
  }

  @ApiOperation({
    summary: `임시 인증 코드 인증 요청 (현재는 모바일 인증만 유효)`,
    description: `임시 인증 코드 인증 요청 API.${lineBreakFromMD}
    인증 코드 요청 목록은 아래 표와 같다.${lineBreakFromMD}
    ${getAuthorizationPurposeTableForDocumentation()}${lineBreakFromMD}
    모바일 인증만 유효하기 때문에 param 값에 email은 입력하지 않는다.
    `,
  })
  @ApiCreatedResponse({
    description: `인증 성공.`,
    type: AuthTemporaryAuthorizationCodeCreate,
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
  @ApiParam({
    name: 'purpose',
    description: '인증 코드의 목적',
  })
  @UseGuards(HealthStatusCheckGuard)
  @Patch('/certificate/:purpose')
  async certificate(
    @Param('purpose') purpose: AUTHORIZATION_PURPOSE_ENUM,
    @Body()
    updateAuthTemporaryAuthorizationCodeDto: UpdateAuthTemporaryAuthorizationCodeDto,
  ) {
    if (
      updateAuthTemporaryAuthorizationCodeDto.phone &&
      updateAuthTemporaryAuthorizationCodeDto.email
    ) {
      throw new BadRequestException({
        message: `Please enter only one method(email or phone) used to generate the authentication code`,
      });
    }
    return this.authTemporaryAuthorizationCodeService.updateAuthTemporaryAuthorizationCode(
      updateAuthTemporaryAuthorizationCodeDto,
      purpose,
    );
  }
}
