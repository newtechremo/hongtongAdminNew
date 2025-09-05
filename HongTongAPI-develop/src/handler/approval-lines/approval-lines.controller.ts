import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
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
import { DataSource } from 'typeorm';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { ConflictResponse } from '../../baseResponse/conflictResponse';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { TooManyRequestResponse } from '../../baseResponse/tooManyRequestResponse';
import { UnAuthorizationResponse } from '../../baseResponse/unAuthorizationResponse';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  GONE_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { APPROVAL_LINE_MAX_LENGTH_CONSTANT } from '../../constants/VarcharConstants';
import { RequestParam } from '../../decorators/RequestParam';
import { RequestQuery } from '../../decorators/RequestQuery';
import { Roles } from '../../decorators/roles.decorator';
import { RoleGuardDTOFactory } from '../../guard/dto/role-guard.dto';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { RoleGuard } from '../../guard/RoleGuard';
import { RemoLogger } from '../../logger/RemoLogger';
import { PERMISSION_STATE, RESOURCE_ENUM } from '../../settings/QuotaManager';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import { ApprovalItemsService } from '../approval-items/approval-items.service';
import { CreateApprovalItemDto } from '../approval-items/dto/create-approval-item.dto';
import { FindApprovalItemDto } from '../approval-items/dto/find-approval-item.dto';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { ContractorsService } from '../contractors/contractors.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { PartnerCompanyJoinToTongPlacesService } from '../partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import {
  GetApprovalLineAuthorizedPersonQueryDto,
  GetContractorPermissionProfileQueryDto,
  GetPartnerCompanyPermissionProfileQueryDto,
} from '../permissions/dto/getPermissionProfileByKeywordQuery.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { ApprovalLinesService } from './approval-lines.service';
import {
  CreateApprovalLineDto,
  CreateApprovalLineWithApprovalItemsDto,
} from './dto/create-approval-line.dto';
import {
  FindApprovalLineDto,
  FindApprovalLineQueryDto,
} from './dto/find-approval-line.dto';
import {
  SearchPartnerCompaniesForCreateApproveLineDto,
  SearchPartnerCompaniesForCreateApproveLineParamsDto,
  SearchPartnerCompaniesForCreateApproveLineQueryDto,
} from './dto/search-partner-companies.dto';
import { UpdatePinStateApprovalLineDto } from './dto/update-approval-line.dto';
import {
  ApprovalLineDefaultSuccessResponse,
  SearchApprovalLineAuthorizedPersonSuccessResponse,
} from './responses/approval-line.success.response';
import { SearchPartnerCompanyForCreateApprovalLineSuccessResponse } from './responses/search-partner-company.success.response';
import { createApprovalLineBodyCheck } from './utils/create-approval-line-body-check';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/approval-lines'])
@Controller({ version: '1', path: RESOURCE_ENUM['/approval-lines'] })
export class ApprovalLinesController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    private readonly approvalLinesService: ApprovalLinesService,
    private readonly approvalItemsService: ApprovalItemsService,
    private readonly contractorsService: ContractorsService,
    private readonly partnerCompaniesService: PartnerCompaniesService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
    private readonly partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService,
    private readonly partnerCompanyJoinToTongPlacesService: PartnerCompanyJoinToTongPlacesService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly logger: RemoLogger,
  ) {}
  @ApiOperation({
    summary: `현장 결제라인 생성시 결제자 검색 API(협력사검색).`,
    description: `현장 결제라인 생성시 결제자 검색 API(협력사검색).`,
  })
  @ApiCreatedResponse({
    description: `검색 성공. 검색된 협력사.`,
    type: SearchPartnerCompanyForCreateApprovalLineSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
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
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'], // ppt 78p 협력사 관리자는 권한 없음으로 설정됨
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @Get('/tong-places/:tongPlaceUUID/partner-companies')
  async searchPartnerCompanies(
    @Param() params: SearchPartnerCompaniesForCreateApproveLineParamsDto,
    @Query() query: SearchPartnerCompaniesForCreateApproveLineQueryDto,
  ) {
    const paramsDto = new SearchPartnerCompaniesForCreateApproveLineDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.keyword = query.keyword ? query.keyword : '';
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const partnerCompanies =
          await this.partnerCompanyJoinToTongPlacesService.searchPartnerCompaniesForCreateApproveLineDto(
            paramsDto,
            queryRunner,
          );
        return partnerCompanies;
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `현장 결재 라인 생성 API.`,
    description: `현장 결재 라인 생성 API.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공. 생성된 결재 라인`,
    type: ApprovalLineDefaultSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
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
    description: '현장 uuid',
    name: 'tongPlaceUUID',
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
        roles: ['OWNER', 'CO_OWNER'], // ppt 78p 협력사 관리자는 권한 없음으로 설정됨
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @Post('/:tongPlaceUUID')
  async createApprovalLine(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @Body() body: CreateApprovalLineWithApprovalItemsDto,
  ) {
    createApprovalLineBodyCheck(body);
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        // 해당 카테고리의 결재 라인이 3개라면 결재 라인 추가 불가능
        const checkApprovalLineCount = new FindApprovalLineQueryDto({
          category: body.category,
          contractorUUID: body.contractorUUID ? body.contractorUUID : null,
          partnerCompanyUUID: body.partnerCompanyUUID
            ? body.partnerCompanyUUID
            : null,
        });
        const existApprovalLine =
          await this.approvalLinesService.findTongPlaceApprovalLine(
            params,
            checkApprovalLineCount,
            queryRunner,
          );
        if (existApprovalLine.length >= APPROVAL_LINE_MAX_LENGTH_CONSTANT) {
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} approval line can set up to ${APPROVAL_LINE_MAX_LENGTH_CONSTANT} counts.`,
          });
        }
        if (existApprovalLine.length === 0) {
          body.pinState = true;
        } else {
          body.pinState = false;
        }

        const approvalLineParams = new CreateApprovalLineDto({
          category: body.category,
          name: body.name,
          pinState: body.pinState,
          tongPlaceUUID: params.tongPlaceUUID,
          contractorUUID: body.contractorUUID ? body.contractorUUID : null,
          partnerCompanyUUID: body.partnerCompanyUUID
            ? body.partnerCompanyUUID
            : null,
        });
        const approvalLine = await this.approvalLinesService.createApprovalLine(
          approvalLineParams,
          queryRunner,
        );
        const approvalItemList = await Promise.all(
          Array.from({ length: body.approvalItems.length }, (k, v) => {
            const approvalItemParams = new CreateApprovalItemDto({
              sequenceNo: body.approvalItems[v].sequenceNo,
              approvalItemPosition: body.approvalItems[v].approvalItemPosition,
              workersRepresentationStatus:
                body.approvalItems[v].workersRepresentationStatus,
              userUUID: body.approvalItems[v].userUUID,
              approvalLineUUID: approvalLine.uuid,
            });
            return this.approvalItemsService.createApprovalItem(
              approvalItemParams,
              queryRunner,
            );
          }),
        );
        const createdApprovalLine =
          await this.approvalLinesService.findOneApprovalLine(
            new FindApprovalLineDto({
              approvalLineUUID: approvalLine.uuid,
            }),
            queryRunner,
          );
        return createdApprovalLine;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `결재 라인 생성 결재자 조회 API.`,
    description: `결재 라인 생성 결재자 조회 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 결재자(query로 넘겨준 resourceUUID의 권한이 있는 사람들)${lineBreakFromMD}
    resourceType이 CONTRACTOR라면 contractorPermissionProfile과 count가, PARTNER_COMPANY라면 partnerCompanyPermissionProfile과 count가 내려간다.`,
    type: SearchApprovalLineAuthorizedPersonSuccessResponse,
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
  @ApiQuery({
    type: () => GetApprovalLineAuthorizedPersonQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Roles([
    RoleGuardDTOFactory.build('query', 'tongPlaceUUID', TongPlace, {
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
  @Get('/search/authorized-person')
  async searchAuthorizedPersonPermissionProfile(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetApprovalLineAuthorizedPersonQueryDto,
  ) {
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        if (query.resourceType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR) {
          const searchContractorPermissionProfileQuery =
            new GetContractorPermissionProfileQueryDto();
          searchContractorPermissionProfileQuery.contractorUUID =
            query.resourceUUID;
          searchContractorPermissionProfileQuery.page = query.page;
          searchContractorPermissionProfileQuery.count = query.count;
          searchContractorPermissionProfileQuery.state =
            PERMISSION_STATE.ALLOWED;
          searchContractorPermissionProfileQuery.keyword = query.keyword
            ? query.keyword
            : null;
          const result =
            await this.contractorPermissionProfilesService.searchContractorPermissionProfile(
              searchContractorPermissionProfileQuery,
              false,
              queryRunner,
            );
          return result;
        } else if (
          query.resourceType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
        ) {
          const searchPartnerCompanyPermissionProfileQuery =
            new GetPartnerCompanyPermissionProfileQueryDto();
          searchPartnerCompanyPermissionProfileQuery.partnerCompanyUUID =
            query.resourceUUID;
          searchPartnerCompanyPermissionProfileQuery.page = query.page;
          searchPartnerCompanyPermissionProfileQuery.count = query.count;
          searchPartnerCompanyPermissionProfileQuery.state =
            PERMISSION_STATE.ALLOWED;
          searchPartnerCompanyPermissionProfileQuery.keyword = query.keyword
            ? query.keyword
            : null;
          const result =
            await this.partnerCompanyPermissionProfilesService.searchPartnerCompanyPermissionProfile(
              searchPartnerCompanyPermissionProfileQuery,
              queryRunner,
            );
          return result;
        }
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `현장 결재 라인 조회 API.`,
    description: `현장 결재 라인 조회 API`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 현장의 결재 라인`,
    type: [ApprovalLineDefaultSuccessResponse],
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
    description: '현장 uuid',
    name: 'tongPlaceUUID',
  })
  @ApiQuery({
    required: false,
    type: () => FindApprovalLineQueryDto,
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
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @Get('/:tongPlaceUUID')
  async findTongPlaceApprovalLine(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindApprovalLineQueryDto,
  ) {
    if (!query.contractorUUID && !query.partnerCompanyUUID) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} contractorUUID or partnerCompanyUUID is required.`,
      });
    }
    const result = await this.approvalLinesService.findTongPlaceApprovalLine(
      params,
      query,
    );
    return result;
  }

  @ApiOperation({
    summary: `결재 라인 핀(고정) 상태 변경 API.`,
    description: `결재 라인 핀(고정) 상태 변경 API.`,
  })
  @ApiCreatedResponse({
    description: `상태 변경 성공. 수정된 결재 라인`,
    type: ApprovalLineDefaultSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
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
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Roles([
    RoleGuardDTOFactory.build('body', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @Patch('/update-pin-state')
  async updatePinStateApprovalLine(
    @Body() body: UpdatePinStateApprovalLineDto,
  ) {
    const result = await this.approvalLinesService.updatePinStateApprovalLine(
      body,
    );
    return result;
  }

  @ApiOperation({
    summary: `결재 라인 삭제 API.(시공사 호출)`,
    description: `결재 라인 삭제 API. 삭제의 경우 결재 아이템(인원별)을 먼저 삭제한 후 결재 라인을 삭제하기 때문에 return 값에는 approvalItemList가 존재하지 않는다.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 결재 라인`,
    type: ApprovalLineDefaultSuccessResponse,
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
    type: FindApprovalLineDto,
    name: '결재 라인 삭제 dto',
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
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @Delete('contractors/:tongPlaceUUID/:approvalLineUUID')
  async deleteApprovalLineByContractor(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindApprovalLineDto,
  ) {
    // item들 먼저 지우고 결재 라인 삭제
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const approvalLine =
          await this.approvalLinesService.findOneApprovalLine(
            params,
            queryRunner,
          );
        if (approvalLine.pinState)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} Can't remove pin approval line`,
          });
        const removeApprovalItems = await Promise.all(
          Array.from(
            { length: approvalLine.approvalItemList.length },
            (k, v) => {
              const params = new FindApprovalItemDto({
                approvalItemUUID: approvalLine.approvalItemList[v].uuid,
              });
              return this.approvalItemsService.removeApproveItem(
                params,
                queryRunner,
              );
            },
          ),
        );
        const afterRemoved = await this.approvalLinesService.removeApprovalLine(
          params,
          queryRunner,
        );
        return afterRemoved;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }
  @ApiOperation({
    summary: `결재 라인 삭제 API.(협력사 호출)`,
    description: `결재 라인 삭제 API. 삭제의 경우 결재 아이템(인원별)을 먼저 삭제한 후 결재 라인을 삭제하기 때문에 return 값에는 approvalItemList가 존재하지 않는다.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 결재 라인`,
    type: ApprovalLineDefaultSuccessResponse,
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
    type: FindApprovalLineDto,
    name: '결재 라인 삭제 dto',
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
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @Delete('partner-companies/:tongPlaceUUID/:approvalLineUUID')
  async deleteApprovalLineByPartnerCompany(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindApprovalLineDto,
  ) {
    // item들 먼저 지우고 결재 라인 삭제
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const approvalLine =
          await this.approvalLinesService.findOneApprovalLine(
            params,
            queryRunner,
          );
        if (approvalLine.pinState)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} Can't remove pin approval line`,
          });
        const removeApprovalItems = await Promise.all(
          Array.from(
            { length: approvalLine.approvalItemList.length },
            (k, v) => {
              const params = new FindApprovalItemDto({
                approvalItemUUID: approvalLine.approvalItemList[v].uuid,
              });
              return this.approvalItemsService.removeApproveItem(
                params,
                queryRunner,
              );
            },
          ),
        );
        const afterRemoved = await this.approvalLinesService.removeApprovalLine(
          params,
          queryRunner,
        );
        return afterRemoved;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }
  @ApiOperation({
    summary: `결재 라인 삭제 API. 시공사, 협력사 별 분리 했으므로 해당 API 는 사용하지 않도록 한다.`,
    description: `결재 라인 삭제 API. 삭제의 경우 결재 아이템(인원별)을 먼저 삭제한 후 결재 라인을 삭제하기 때문에 return 값에는 approvalItemList가 존재하지 않는다.`,
    deprecated: true,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 결재 라인`,
    type: ApprovalLineDefaultSuccessResponse,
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
    type: FindApprovalLineDto,
    name: '결재 라인 삭제 dto',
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
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @Delete(':tongPlaceUUID/:approvalLineUUID')
  async deleteApprovalLine(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindApprovalLineDto,
  ) {
    // item들 먼저 지우고 결재 라인 삭제
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const approvalLine =
          await this.approvalLinesService.findOneApprovalLine(
            params,
            queryRunner,
          );
        if (approvalLine.pinState)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} Can't remove pin approval line`,
          });
        const removeApprovalItems = await Promise.all(
          Array.from(
            { length: approvalLine.approvalItemList.length },
            (k, v) => {
              const params = new FindApprovalItemDto({
                approvalItemUUID: approvalLine.approvalItemList[v].uuid,
              });
              return this.approvalItemsService.removeApproveItem(
                params,
                queryRunner,
              );
            },
          ),
        );
        const afterRemoved = await this.approvalLinesService.removeApprovalLine(
          params,
          queryRunner,
        );
        return afterRemoved;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }
}
