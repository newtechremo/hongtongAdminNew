import {
  Controller,
  Get,
  Inject,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { ContractorAttendanceCountsService } from './contractor-attendance-counts.service';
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
import { ContractorAttendanceCountWithRangeSuccessResponse } from '../attendance-counts/responses/attendance-counts-with-range-response';
import {
  DateRangeKeywordEnum,
  FindContractorDto,
  FindCountWithContractorDto,
  SetDateRangeWithKeywordDto,
} from '../contractors/dto/find-contractor.dto';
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
import { GetAttendanceCountsWithRangeDto } from '../attendance-counts/dto/get-attendance-counts-with-date.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  FindTongPlaceDto,
  getSumofTongPlaceAttendanceDto,
} from '../tong-places/dto/find-tong-place.dto';
import * as moment from 'moment-timezone';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { AttendanceAccidentsService } from '../attendance-accidents/attendance-accidents.service';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';
import { JWTBackOfficeAdminGuard } from '../../guard/JWTBackOfficeAdminGuard';
import { FindMyContractorPermissionProfileDto } from '../permissions/dto/find-my-permission.dto';
import { SearchContractorForBackOfficeSuccessResponse } from '../contractors/responses/contractor-find-for-back-office.success.response';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { GetTongPlaceQueryDto } from '../tong-places/dto/getTongPlaceByKeywordQuery.dto';
import { PartnerCompanyJoinToTongPlacesService } from '../partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { FindPartnerCompanyJoinToTongPlaceDto } from '../partner-company-join-to-tong-place/dto/find-partner-company-join-to-tong-place.dto';
import { ContractorsService } from '../contractors/contractors.service';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { TongPlaceAttendanceCountsService } from '../tong-place-attendance-counts/tong-place-attendance-counts.service';
import { DocumentsService } from '../documents/documents.service';
import {
  CountDocumentsDto,
  GetAllDocumentDto,
} from '../documents/dto/get-document.dto';
import { FindOneEmergencySirenDto } from '../emergency-sirens/dto/find-emergency-siren.dto';
import { EmergencySirensService } from '../emergency-sirens/emergency-sirens.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { CheckDocumentsService } from '../documents/check-documents.service';
import {
  FindEmployeeFeedBackByTongPlaceDto,
  FindEmployeeFeedbackDto,
} from '../employee-feedback/dto/find-employee-feedback.dto';
import { EmployeeFeedbackService } from '../employee-feedback/employee-feedback.service';
import { AllTongPlacesDetailWithContractorDefaultResponse } from '../attendance-counts/responses/attendance-counts-default-success.response';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/contractor-attendance-counts'])
@Controller({
  version: '1',
  path: RESOURCE_ENUM['/contractor-attendance-counts'],
})
export class ContractorAttendanceCountsController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly contractorAttendanceCountsService: ContractorAttendanceCountsService,
    private readonly attendanceAccidentsService: AttendanceAccidentsService,
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
    private readonly partnerCompanyJoinToTongPlacesService: PartnerCompanyJoinToTongPlacesService,
    private readonly contractorsService: ContractorsService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly tongPlacePermissionsService: TongPlacePermissionsService,
    private readonly tongPlaceAttendanceCountsService: TongPlaceAttendanceCountsService,
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly documentService: DocumentsService,
    private readonly checkDocumentsService: CheckDocumentsService,
    private readonly emergencySirensService: EmergencySirensService,
    private readonly employeeFeedbackService: EmployeeFeedbackService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `기간별 시공사 출근 카운트 조회 API.`,
    description: `기간별 시공사 출근 카운트 조회 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: ContractorAttendanceCountWithRangeSuccessResponse,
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
    name: `contractorUUID`,
    description: `조회할 시공사의 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `현장 uuid`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Get('/:tongPlaceUUID/:contractorUUID')
  async getContractorAttendanceCountsWithRange(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindContractorDto,
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    tongPlaceParams: FindTongPlaceDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetAttendanceCountsWithRangeDto,
  ) {
    query.startDate = moment(query.startDate).startOf('day').toDate();
    query.endDate = moment(query.endDate).endOf('day').toDate();
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const contractorAttendanceList =
          await this.contractorAttendanceCountsService.getContractorAttendanceCountsWithRange(
            params,
            tongPlaceParams,
            query,
            queryRunner,
          );
        return contractorAttendanceList;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  // 2024-12-17 시공사 총 출근자 count 함수
  @ApiOperation({
    summary: `기간 별 현장 상관없이 모든 현장에 대해 시공사 출근 카운트 조회 API.`,
    description: `기간 별 현장 상관없이 시공사 출근 카운트 조회 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: ContractorAttendanceCountWithRangeSuccessResponse,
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
    name: `contractorUUID`,
    description: `조회할 시공사의 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `현장 uuid`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @Get('all-tong-places/contractor/:contractorUUID')
  async getOnlyContractorAttendanceCountsWithRange(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindCountWithContractorDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetAttendanceCountsWithRangeDto,
  ) {
    query.startDate = moment(query.startDate).startOf('day').toDate();
    query.endDate = moment(query.endDate).endOf('day').toDate();
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const contractorAttendanceList =
          await this.contractorAttendanceCountsService.getOnlyContractorAttendanceCountsWithRange(
            params,
            query,
            queryRunner,
          );
        return contractorAttendanceList;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: '성별 비율 API',
    description: `성별 비율 검색해서 return하는 API`,
  })
  @ApiOkResponse({
    description: '수정필요',
    type: SearchContractorForBackOfficeSuccessResponse,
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
  @UseGuards(JWTBackOfficeAdminGuard)
  @Get('contractor/:contractorUUID/gender-ratio')
  async getGenderRatio(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindMyContractorPermissionProfileDto,
  ) {
    const { manCount, womanCount } =
      await this.contractorPermissionProfilesService.findGenderCountWithContractorUUID(
        params,
      );
    const totalCount = manCount + womanCount;
    const manRatio =
      totalCount > 0 ? ((manCount / totalCount) * 100).toFixed(2) : '0.00';
    const womanRatio =
      totalCount > 0 ? ((womanCount / totalCount) * 100).toFixed(2) : '0.00';
    return [totalCount, manRatio, womanRatio];
  }

  @ApiOperation({
    summary: '연령별 비율 API',
    description: `연령별 비율 검색해서 return하는 API`,
  })
  @ApiOkResponse({
    description: '수정필요',
    type: SearchContractorForBackOfficeSuccessResponse,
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
  @UseGuards(JWTBackOfficeAdminGuard)
  @Get('contractor/:contractorUUID/age-ratio')
  async getAgeRatio(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindMyContractorPermissionProfileDto,
  ) {
    const { manCount, womanCount } =
      await this.contractorPermissionProfilesService.findGenderCountWithContractorUUID(
        params,
      );
    const totalCount = manCount + womanCount;
    const manRatio =
      totalCount > 0 ? ((manCount / totalCount) * 100).toFixed(2) : '0.00';
    const womanRatio =
      totalCount > 0 ? ((womanCount / totalCount) * 100).toFixed(2) : '0.00';
    return [totalCount, manRatio, womanRatio];
  }

  @ApiOperation({
    summary: `해당 시공사의 모든 현장에 대한 데이터 가져오는 API.`,
    description: `해당 시공사의 모든 현장에 대한 데이터 가져오는 API.`,
  })
  @ApiOkResponse({
    description: `검색 성공, 가져온 현장의 상세 데이터`,
    type: AllTongPlacesDetailWithContractorDefaultResponse,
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
    name: `contractorUUID`,
    description: `조회할 시공사의 uuid`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @Get('contractor/:contractorUUID/each-tong-places-detail')
  async AllTongPlacesDetailWithContractor(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindCountWithContractorDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: SetDateRangeWithKeywordDto,
  ) {
    //날짜 계산
    const dateRange =
      this.contractorAttendanceCountsService.calculateStartAndEndDate(query);
    // 1. 현장 리스트 - date Range에 포함된 현장만 가져오도록 변경 완료
    const [tongPlacesList, tongPlacesCount] =
      await this.tongPlacesService.searchTongPlaceByContractorUUID(
        params,
        dateRange.startDate,
        dateRange.endDate,
      );
    const tongPlaceDetailsList = await Promise.all(
      tongPlacesList.map(async (tongPlaceItem) => {
        const tongPlaceUUID = tongPlaceItem.uuid;
        // 각 현장의 timezone에 맞춰 localDate 생성
        const localStartDate = moment
          .tz(dateRange.startDate, tongPlaceItem.timeZoneLocale)
          .startOf('day')
          .toDate();
        const localEndDate = moment
          .tz(dateRange.endDate, tongPlaceItem.timeZoneLocale)
          .endOf('day')
          .toDate();

        // 1. 협력사
        const partnerCompanyDto = new FindPartnerCompanyJoinToTongPlaceDto();
        partnerCompanyDto.tongPlaceUUID = tongPlaceUUID;
        const partnerCompanyCount =
          await this.partnerCompanyJoinToTongPlacesService.countPartnerCompanyJoinedTongPlace(
            partnerCompanyDto,
          );

        // 1. 기간 중 한 번이라도 출근한 협력사 수
        const workedPartnerCompany =
          await this.tongPlaceAttendancesService.countWorkedPartnerCompany(
            partnerCompanyDto,
            localStartDate,
            localEndDate,
          );

        // 2. 출근자 (총 출근자 / 최초 출근자 / 무사고 퇴근비율)
        const attendanceQueryDto = new getSumofTongPlaceAttendanceDto();
        attendanceQueryDto.tongPlaceUUID = tongPlaceUUID;
        const attendanceCount =
          await this.tongPlaceAttendanceCountsService.getSumofTongPlaceAttendanceCount(
            attendanceQueryDto,
            localStartDate,
            localEndDate,
          );

        // 3. 위험성평가 / TBM 문서
        const countDocumentDto = new CountDocumentsDto();
        countDocumentDto.tongPlaceUUID = tongPlaceUUID;
        countDocumentDto.startedAt = localStartDate;
        countDocumentDto.endedAt = localEndDate;

        const riskAssessmentDocumentCount =
          await this.documentService.countRiskAssessmentDocuments(
            countDocumentDto,
          );
        const tbmDocumentCount = await this.documentService.countTBMDocuments(
          countDocumentDto,
        );

        // 3. 위험성평가 확인율
        // const riskAssessmentConfirmRate =
        //   await this.checkDocumentsService.riskAssessmentConfirmationRate(
        //     countDocumentDto,
        //   );

        // 3. 위험성평가 추가위험 / 조치결과 등록 수
        const riskFactorAndResult =
          await this.documentService.countRiskFactorsAndResultItem(
            countDocumentDto,
          );
        const additionalRiskFactors =
          riskFactorAndResult.totalAdditionalRiskFactors;
        const takeActionResult = riskFactorAndResult.totalTakeActionResultItems;

        // 4. 위급사이렌
        const emergencySirenQueryDto = new FindOneEmergencySirenDto();
        emergencySirenQueryDto.tongPlaceUUID = tongPlaceUUID;
        const emergencySirenCount =
          await this.emergencySirensService.countAllEmergencySirenCountByTongPlaceUUID(
            emergencySirenQueryDto,
            localStartDate,
            localEndDate,
          );

        // 5. 종사자 의견청취
        const findEmployeeFeedBackByTongPlaceDto =
          new FindEmployeeFeedBackByTongPlaceDto();
        findEmployeeFeedBackByTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
        const employeeFeedBackCount =
          await this.employeeFeedbackService.countEmployeeFeedbackByTongPlace(
            findEmployeeFeedBackByTongPlaceDto,
            localStartDate,
            localEndDate,
          );
        return {
          tongPlace: tongPlaceItem,
          attendanceSum: attendanceCount.totalSum,
          firstAttendanceCount: attendanceCount.firstAttendance,
          leaveWorkRate: attendanceCount.leaveWorkRate,
          partnerCompanyCount: partnerCompanyCount,
          workedPartnerCompany: workedPartnerCompany,
          riskAssessmentDocumentCount: riskAssessmentDocumentCount,
          riskAssessmentAdditionalRiskFactors: additionalRiskFactors,
          riskAssessmentTakeActionResult: takeActionResult,
          TBMDocumentCount: tbmDocumentCount,
          emergencySirenCount: emergencySirenCount,
          employeeFeedBackCount: employeeFeedBackCount.totalCount,
          processedEmployeeFeedBack: employeeFeedBackCount.afterProcessCount,
          processedRate: employeeFeedBackCount.processedRate,
        };
      }),
    );

    return tongPlaceDetailsList;
  }

  //현장 종합정보 - 백오피스 버전
  @ApiOperation({
    summary: `백오피스용 해당 시공사의 모든 현장에 대한 데이터 가져오는 API.`,
    description: `해당 시공사의 모든 현장에 대한 데이터 가져오는 API.`,
  })
  @ApiOkResponse({
    description: `검색 성공, 가져온 현장의 상세 데이터`,
    type: AllTongPlacesDetailWithContractorDefaultResponse,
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
    name: `contractorUUID`,
    description: `조회할 시공사의 uuid`,
  })
  @ApiQuery({ type: () => SetDateRangeWithKeywordDto })
  @ApiBearerAuth('authorization')
  @UseGuards(JWTBackOfficeAdminGuard)
  @Get('contractor/:contractorUUID/each-tong-places-detail/back-office')
  async AllTongPlacesDetailWithContractorForBackOffice(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindCountWithContractorDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: SetDateRangeWithKeywordDto,
  ) {
    //날짜 계산
    const dateRange =
      this.contractorAttendanceCountsService.calculateStartAndEndDate(query);
    // 1. 현장 리스트 - date Range에 포함된 현장만 가져오도록 변경 완료
    const [tongPlacesList, tongPlacesCount] =
      await this.tongPlacesService.searchTongPlaceByContractorUUID(
        params,
        dateRange.startDate,
        dateRange.endDate,
      );
    const tongPlaceDetailsList = await Promise.all(
      tongPlacesList.map(async (tongPlaceItem) => {
        const tongPlaceUUID = tongPlaceItem.uuid;
        // 각 현장의 timezone에 맞춰 localDate 생성
        const localStartDate = moment
          .tz(dateRange.startDate, tongPlaceItem.timeZoneLocale)
          .startOf('day')
          .toDate();
        const localEndDate = moment
          .tz(dateRange.endDate, tongPlaceItem.timeZoneLocale)
          .endOf('day')
          .toDate();

        // 1. 협력사
        const partnerCompanyDto = new FindPartnerCompanyJoinToTongPlaceDto();
        partnerCompanyDto.tongPlaceUUID = tongPlaceUUID;
        const partnerCompanyCount =
          await this.partnerCompanyJoinToTongPlacesService.countPartnerCompanyJoinedTongPlace(
            partnerCompanyDto,
          );

        // 1. 기간 중 한 번이라도 출근한 협력사 수
        const workedPartnerCompany =
          await this.tongPlaceAttendancesService.countWorkedPartnerCompany(
            partnerCompanyDto,
            localStartDate,
            localEndDate,
          );

        // 2. 출근자 (총 출근자 / 최초 출근자 / 무사고 퇴근비율)
        const attendanceQueryDto = new getSumofTongPlaceAttendanceDto();
        attendanceQueryDto.tongPlaceUUID = tongPlaceUUID;
        const attendanceCount =
          await this.tongPlaceAttendanceCountsService.getSumofTongPlaceAttendanceCount(
            attendanceQueryDto,
            localStartDate,
            localEndDate,
          );

        // 3. 위험성평가 / TBM 문서
        const countDocumentDto = new CountDocumentsDto();
        countDocumentDto.tongPlaceUUID = tongPlaceUUID;
        countDocumentDto.startedAt = localStartDate;
        countDocumentDto.endedAt = localEndDate;

        const riskAssessmentDocumentCount =
          await this.documentService.countRiskAssessmentDocuments(
            countDocumentDto,
          );
        const tbmDocumentCount = await this.documentService.countTBMDocuments(
          countDocumentDto,
        );

        // 3. 위험성평가 확인율
        // const riskAssessmentConfirmRate =
        //   await this.checkDocumentsService.riskAssessmentConfirmationRate(
        //     countDocumentDto,
        //   );

        // 3. 위험성평가 추가위험 / 조치결과 등록 수
        const riskFactorAndResult =
          await this.documentService.countRiskFactorsAndResultItem(
            countDocumentDto,
          );
        const additionalRiskFactors =
          riskFactorAndResult.totalAdditionalRiskFactors;
        const takeActionResult = riskFactorAndResult.totalTakeActionResultItems;

        // 4. 위급사이렌
        const emergencySirenQueryDto = new FindOneEmergencySirenDto();
        emergencySirenQueryDto.tongPlaceUUID = tongPlaceUUID;
        const emergencySirenCount =
          await this.emergencySirensService.countAllEmergencySirenCountByTongPlaceUUID(
            emergencySirenQueryDto,
            localStartDate,
            localEndDate,
          );

        // 5. 종사자 의견청취
        const findEmployeeFeedBackByTongPlaceDto =
          new FindEmployeeFeedBackByTongPlaceDto();
        findEmployeeFeedBackByTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
        const employeeFeedBackCount =
          await this.employeeFeedbackService.countEmployeeFeedbackByTongPlace(
            findEmployeeFeedBackByTongPlaceDto,
            localStartDate,
            localEndDate,
          );
        return {
          tongPlace: tongPlaceItem,
          attendanceSum: attendanceCount.totalSum,
          firstAttendanceCount: attendanceCount.firstAttendance,
          leaveWorkRate: attendanceCount.leaveWorkRate,
          partnerCompanyCount: partnerCompanyCount,
          workedPartnerCompany: workedPartnerCompany,
          riskAssessmentDocumentCount: riskAssessmentDocumentCount,
          riskAssessmentAdditionalRiskFactors: additionalRiskFactors,
          riskAssessmentTakeActionResult: takeActionResult,
          TBMDocumentCount: tbmDocumentCount,
          emergencySirenCount: emergencySirenCount,
          employeeFeedBackCount: employeeFeedBackCount.totalCount,
          processedEmployeeFeedBack: employeeFeedBackCount.afterProcessCount,
          processedRate: employeeFeedBackCount.processedRate,
        };
      }),
    );

    return tongPlaceDetailsList;
  }
}
