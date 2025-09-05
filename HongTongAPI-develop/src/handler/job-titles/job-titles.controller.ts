import { TongPlaceJobTitlesService } from './../tong-place-job-titles/tong-place-job-titles.service';
import {
  Body,
  Controller,
  Get,
  Inject,
  Patch,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { JobTitlesService } from './job-titles.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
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
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { ConflictResponse } from '../../baseResponse/conflictResponse';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
import { TooManyRequestResponse } from '../../baseResponse/tooManyRequestResponse';
import { UnAuthorizationResponse } from '../../baseResponse/unAuthorizationResponse';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { CreateJobTitleDto, JobTitleCreator } from './dto/create-job-title.dto';
import { getKenAndValueArrayFromEnum } from '../../utils/EnumUtil';
import { generateGFMTable } from '../../utils/MarkDownUtils';
import { JOB_TITLE_CREATOR } from './enum/job-title-category.enum';
import { RequestParam } from '../../decorators/RequestParam';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import {
  DATA_SOURCE,
  DEFAULT_JOB_TITLE_TEMPLATES,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { createJobTitleParamCheck } from './utils/create-job-title-param-check';
import { ContractorJobTitlesService } from '../contractor-job-titles/contractor-job-titles.service';
import { CreateContractorJobTitleDto } from '../contractor-job-titles/dto/create-contractor-job-title.dto';
import { CreateTongPlaceJobTitleDto } from '../tong-place-job-titles/dto/create-tong-place-job-title.dto';
import { JobTitleDefaultSuccessResponse } from './responses/job-title.success.response';
import { JobTitleDefaultTemplatesProviderReturnType } from './job-title-default-templates.provider';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/job-titles'])
@Controller({ version: '1', path: RESOURCE_ENUM['/job-titles'] })
export class JobTitlesController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    @Inject(DEFAULT_JOB_TITLE_TEMPLATES)
    private defaultJobTitleTemplates: JobTitleDefaultTemplatesProviderReturnType,
    private readonly jobTitlesService: JobTitlesService,
    private readonly contractorJobTitlesService: ContractorJobTitlesService,
    private readonly tongPlaceJobTitlesService: TongPlaceJobTitlesService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `job title 생성 API.`,
    description: `job title 생성 API.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공. 생성된 job title.`,
    type: JobTitleDefaultSuccessResponse,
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
    name: 'creator',
    description: `job title 생성하는 resource. 값은 아래 표를 참조한다.${generateGFMTable(
      [['키', '값'], ...getKenAndValueArrayFromEnum(JOB_TITLE_CREATOR)],
    )}`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Patch('/:creator')
  async createJobTitle(
    @Body() body: CreateJobTitleDto,
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    param: JobTitleCreator,
  ) {
    await createJobTitleParamCheck(body, param);
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const jobTitle = await this.jobTitlesService.createJobTitle(
          body,
          queryRunner,
        );
        if (param.creator === JOB_TITLE_CREATOR.CONTRACTOR) {
          const createContractorJobTitleParams =
            new CreateContractorJobTitleDto();
          createContractorJobTitleParams.jobTitleUUID = jobTitle.uuid;
          createContractorJobTitleParams.contractorUUID = body.contractorUUID;
          await this.contractorJobTitlesService.createContractorJobTitle(
            createContractorJobTitleParams,
            queryRunner,
          );
        } else if (param.creator === JOB_TITLE_CREATOR.TONG_PLACE) {
          const createTongPlaceJobTitleParams =
            new CreateTongPlaceJobTitleDto();
          createTongPlaceJobTitleParams.jobTitleUUID = jobTitle.uuid;
          createTongPlaceJobTitleParams.tongPlaceUUID = body.tongPlaceUUID;
          await this.tongPlaceJobTitlesService.createTongPlaceJobTitle(
            createTongPlaceJobTitleParams,
            queryRunner,
          );
        }
        return jobTitle;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `job title 관리되는 템플릿 조회 API.`,
    description: `job title 관리되는 템플릿 조회 API.`,
  })
  @Get('')
  async getDefaultJobTitleTemplates() {
    return this.defaultJobTitleTemplates.get();
  }
}
