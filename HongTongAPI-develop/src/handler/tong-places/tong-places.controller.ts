import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Inject,
  InternalServerErrorException,
  NotFoundException,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Redirect,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { TongPlacesService } from './tong-places.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiConsumes,
  ApiCreatedResponse,
  ApiExtraModels,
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
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
  RESOURCE_ENUM,
} from '../../settings/QuotaManager';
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
  GONE_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  DuplicateCheckResponse,
  FindTongPlaceDefaultSuccessResponse,
  ModifyTongPlaceDefaultSuccessResponse,
  SearchTongPlaceSuccessResponse,
  TongPlaceDefaultSuccessResponse,
} from './responses/tong-place.success.response';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from './dto/create-tong-place.dto';
import { Request } from 'express';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { GetTongPlaceQueryDto } from './dto/getTongPlaceByKeywordQuery.dto';
import { RequestQuery } from '../../decorators/RequestQuery';
import { RequestParam } from '../../decorators/RequestParam';
import {
  FindOneTongPlacePermissionParamDto,
  FindResourcePermissionsQueryDto,
  FindTongPlaceDto,
  SearchResourcePermissionsWithKeywordQueryDto,
} from './dto/find-tong-place.dto';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { TONG_PLACE_CONTRACTOR } from './enum/tong-place-contractor.enum';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { ContractorsService } from '../contractors/contractors.service';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { ContractorPermissionsService } from '../contractor-permissions/contractor-permissions.service';
import { FindContractorDto } from '../contractors/dto/find-contractor.dto';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { generateGFMTable, lineBreakFromMD } from '../../utils/MarkDownUtils';
import { AddContractorToTongPlaceDto } from './dto/add-contractor-to-tong-place.dto';
import { TIME_ZONE } from './enum/tong-place-time-zone';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  FILE_KEY_BUSINESS_REGISTER_NUMBER_IMG,
  FILE_KEY_TONG_PLACE_IMG,
} from '../../constants/FileMimeConstants';
import { PaymentMethodService } from '../payment-method/payment-method.service';
import {
  RequestBillingKeyParamsDto,
  RequestBillingKeyQueryDto,
} from '../payments/dto/request-billing-key.dto';
import { GetTossBillingKeyWithAuthKeyBodyDto } from '../../toss-client/dto/get-toss-billing-key-with-auth-key.dto';
import { PaymentsService } from '../payments/payments.service';
import { CreatePaymentMethodDto } from '../payment-method/dto/create-payment-method.dto';
import { validate } from 'class-validator';
import { TongPlaceAddPaymentMethodSuccessResponse } from './responses/tong-place-add-payment-method.success.response';
import {
  OrderSubscribePlanDto,
  OrderSubscribePlanParamsDto,
} from './dto/order-subscribe-plan.dto';
import { SubscribePlansService } from '../subscribe-plans/subscribe-plans.service';
import { JobsOptions, Queue } from 'bullmq';
import { FindOnePaymentMethodWithTongPlaceUUIDDto } from '../payment-method/dto/find-payment-method.dto';
import {
  CreateContractorPermissionDto,
  CreateTongPlacePermissionDto,
} from '../permissions/dto/create-permission.dto';
import {
  FindContractorPermissionDto,
  FindContractorPermissionListDto,
  FindContractorPermissionWithOutRoleDto,
  FindOneTongPlacePermissionByUserUUIDDto,
  FindTongPlacePermissionDto,
  FindTongPlacePermissionListDto,
  SearchTongPlacePermissionListDto,
} from '../permissions/dto/find-permission.dto';
import { TongPlaceWithPaymentMethodSuccessResponse } from './responses/tong-place-with-payment-method.success.response';
import {
  ModifyTongPlaceBodyDto,
  ModifyTongPlaceDto,
} from './dto/modify-tong-place.dto';
import { createTongPlaceParamCheck } from './utils/create-tong-place-param-check';
import {
  BusinessRegisterNumberDuplicateCheckDto,
  TongPlaceNumberDuplicateCheckDto,
} from './dto/duplicate-check.dto';
import { FindLatestPaymentFromTongPlaceParamDto } from '../payments/dto/find-payment.dto';
import {
  SearchTongPlaceParticipatedUsersSuccessResponse,
  TongPlaceFindOwnerAndCoOwnerSuccessResponse,
  TongPlaceSearchOwnerAndCoOwnerSuccessResponse,
} from './responses/tong-place-find-permissions.success.response';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import {
  CONTRACTOR_PREFIX,
  CREATE_TONG_PLACE_TRANSACTION_PREFIX,
  TONG_PLACE_PREFIX,
} from '../../aws/multerStorageService/constants/prefix-constant';
import { ConfigService } from '@nestjs/config';
import { PermissionsService } from '../permissions/permissions.service';
import { TongPlace } from './entities/tong-place.entity';
import { FindTongPlaceAttendanceInfoDto } from '../attendances/dto/find-attendance-info.dto';
import { TongPlaceAttendanceInfosService } from '../tong-place-attendance-infos/tong-place-attendance-infos.service';
import {
  TongPlaceAccessibleAndNotAccessibleWithInfoSuccessResponse,
  TongPlaceAccessibleWithInfoSuccessResponse,
} from './responses/tong-place-accessible-with-info.success.response';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { FindTongPlaceAttendanceDto } from '../attendances/dto/find-attendance.dto';
import { Roles } from '../../decorators/roles.decorator';
import { RoleGuardDTOFactory } from '../../guard/dto/role-guard.dto';
import { RoleGuard } from '../../guard/RoleGuard';
import { UpsertContractorPermissionDto } from '../contractor-permissions/dto/upsert-contractor-permission.dto';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { UnionTongPlacePermissionsSuccessResponse } from '../tong-place-permissions/responses/union-tong-place-permissions.success.response';
import { TeamsService } from '../teams/teams.service';
import { ChangeAllowStateBodyDto } from './dto/change-allow-state.dto';
import {
  TongPlaceContractorChangeAllowStateSuccessResponse,
  TongPlaceContractorChangeOperationStateSuccessResponse,
} from './responses/tong-place-contractor-change-allow-state.success.response';
import { User } from '../users/entities/user.entity';
import { UpsertTongPlacePermissionDto } from '../tong-place-permissions/dto/upsert-tong-place-permission.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import { UpdateTongPlaceDto } from './dto/update-tong-place.dto';
import { UpdateContractorDto } from '../contractors/dto/update-contractor.dto';
import { GetCognitoIdentityResponse } from '../users/responses/get-cognito-token.success.response';
import { GetCognitoTokenWithUUIDDto } from '../users/dto/get-cognito-token.dto';
import { GetOpenIdTokenForDeveloperIdentityCommand } from '@aws-sdk/client-cognito-identity';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import { GetContractorQueryDto } from '../contractors/dto/getContractorByKeywordQuery.dto';
import { GetContractorBasicSelectSuccessResponse } from '../contractors/responses/contractor.success.response';
import { ContractorBasicSelect } from '../contractors/constants/contractor.default-select';
import { RiskCategoriesService } from '../risk-categories/risk-categories.service';
import {
  CreateDefaultContractorRiskCategoryParamsDto,
  CreateDefaultTongPlaceRiskCategoryParamsDto,
} from '../risk-categories/dto/create-risk-category.dto';
import { TongPlaceJobTitlesService } from '../tong-place-job-titles/tong-place-job-titles.service';
import { ContractorJobTitlesService } from '../contractor-job-titles/contractor-job-titles.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { genTongPlaceStateJobName } from '../../utils/StringUtil';
import {
  generateContractorInitializationJobId,
  generateTongPlaceInitializationJobId,
  generateTongPlaceStateJobId,
} from '../../utils/UUIDUtils';
import {
  generateTongPlaceStateJobOptions,
  TongPlaceStateJobItemType,
} from '../scehdule-queue/tong-place-state.processor';
import { TongPlaceStateEnum } from './enum/tong-place-state.enum';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import * as moment from 'moment-timezone';
import {
  CreateContractorPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from '../permissions/dto/create-permission-profile.dto';
import { FindFileDto } from '../files/dto/find-file.dto';
import { FileShareTongPlacePermissionProfilesService } from '../file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { InitializationTypeEnum } from '../scehdule-queue/initialization.processor';
import { getKenAndValueArrayFromEnum } from '../../utils/EnumUtil';
import { RegisterInitJobParamsDto } from './dto/register-init-job.dto';
import {
  generateContractorInitializationOption,
  generateTongPlaceInitializationOption,
} from '../scehdule-queue/utils/generate-options';
import {
  InitiateInitializationContractorSuccessBaseResponse,
  InitiateInitializationSuccessBaseResponse,
  InitiateInitializationTongPlaceSuccessBaseResponse,
} from './responses/initiate-initialization.success.response';
import { FindTongPlaceOrContractorBackOfficeQueryDto } from './dto/find-tong-place-back-office.dto';
import { SearchTongPlaceForBackOfficeAdminSuccessResponse } from './responses/tong-place-find-for-back-office.success.response';
import { JWTBackOfficeAdminGuard } from '../../guard/JWTBackOfficeAdminGuard';
import { CreateTongPlacesTransactionService } from '../create-tong-places-transaction/create-tong-places-transaction.service';
import { CreateTongPlacesTransactionEntity } from '../create-tong-places-transaction/entities/create-tong-places-transaction.entity';
import { CreateCreateTongPlaceTransactionDto } from '../create-tong-places-transaction/dto/create-create-tong-place-transaction.dto';
import { CreateTongPlaceTransactionsInTongPlaceControllerSuccessResponse } from './responses/create-tong-places-transaction.success.response';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import {
  InjectInitializationQueue,
  InjectPaymentQueue,
  InjectTongPlaceStateQueue,
} from '../../decorators/inject-queue.decorator';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';
import { ReferralCodesService } from '../referral-codes/referral-codes.service';
import { ReferralCodesRegisterTongPlaceService } from '../referral-codes/referral-codes-register-tong-place.service';
import { ReferralCodesRegisterContractorService } from '../referral-codes/referral-codes-register-contractor.service';
import {
  RegisterReferralCodeToContractorInReferralCodesServiceDto,
  RegisterReferralCodeToTongPlaceInReferralCodesServiceDto,
} from '../referral-codes/dto/register-code.dto';
import { TongPlaceApproveService } from '../tong-place-approve/tong-place-approve.service';
import {
  ChangeOperationStateByAdminBodyDto,
  ChangeOperationStateByAdminDto,
} from './dto/change-operation-state-by-admin.dto';
import { AdminAccessTokenHeaderDTO } from '../../base/refresh-token.dto';

@ApiExtraModels(
  InitiateInitializationSuccessBaseResponse,
  InitiateInitializationTongPlaceSuccessBaseResponse,
  InitiateInitializationContractorSuccessBaseResponse,
)
@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/tong-places'])
@Controller({ version: '1', path: RESOURCE_ENUM['/tong-places'] })
export class TongPlacesController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    @InjectPaymentQueue() readonly paymentQueue: Queue,
    @InjectTongPlaceStateQueue() readonly tongPlaceStateQueue: Queue,
    @InjectInitializationQueue() readonly initializationQueue: Queue,
    private readonly createTongPlacesTransactionService: CreateTongPlacesTransactionService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly tongPlaceJobTitlesService: TongPlaceJobTitlesService,
    private readonly tongPlacePermissionsService: TongPlacePermissionsService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly tongPlaceAttendanceInfosService: TongPlaceAttendanceInfosService,
    private readonly contractorsService: ContractorsService,
    private readonly contractorJobTitlesService: ContractorJobTitlesService,
    private readonly contractorPermissionsService: ContractorPermissionsService,
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
    private readonly referralCodesService: ReferralCodesService,
    private readonly referralCodesRegisterTongPlaceService: ReferralCodesRegisterTongPlaceService,
    private readonly referralCodesRegisterContractorService: ReferralCodesRegisterContractorService,
    private readonly tongPlaceApproveService: TongPlaceApproveService,
    private readonly paymentMethodService: PaymentMethodService,
    private readonly paymentsService: PaymentsService,
    private readonly subscribePlansService: SubscribePlansService,
    private readonly permissionsService: PermissionsService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly teamsService: TeamsService,
    private readonly riskCategoriesService: RiskCategoriesService,
    private readonly jobTitlesService: JobTitlesService,
    private readonly fileShareTongPlacePermissionProfilesService: FileShareTongPlacePermissionProfilesService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `현장 생성 API.`,
    description: `현장 생성 API. ${lineBreakFromMD}
    최초 시공사, 기존 시공사, 시공사 없음 셋 다 공통으로 현장 권한 생성 및 현장 권한 프로필 생성됨.${lineBreakFromMD}
    최초 시공사의 경우 시공사 생성 + 시공사 권한 생성 + 시공사 권한 프로필 생성 추가${lineBreakFromMD}
    기존 시공사의 경우 시공사 권한이 없을 때 시공사 권한 생성 + 시공사 권한 프로필 생성 추가`,
  })
  @ApiCreatedResponse({
    description: `생성된 현장.`,
    type: TongPlaceDefaultSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @ApiConsumes('multipart/form-data')
  @Post('/')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_TONG_PLACE_IMG, maxCount: 1 },
      { name: FILE_KEY_BUSINESS_REGISTER_NUMBER_IMG, maxCount: 1 },
    ]),
  )
  async createTongPlace(
    @Body() body: CreateTongPlaceBodyDto,
    @UploadedFiles()
    files: {
      placeImg?: Express.Multer.File;
      businessRegisterNumberImg?: Express.Multer.File;
    },
    @Req() req: Request,
  ) {
    const timeZone = body.timeZoneLocale
      ? body.timeZoneLocale
      : TIME_ZONE['Asia/Seoul'];
    body.constructionStartDate = moment
      .tz(body.constructionStartDate, timeZone)
      .startOf('day')
      .toDate();
    body.constructionEndDate = moment
      .tz(body.constructionEndDate, timeZone)
      .endOf('day')
      .toDate();
    const userUUID = req.decodedToken.user.user.uuid;

    // param check (시공사일 때 시공사 이름과 사업자 등록번호가 있는지, 단독현장일때 시공사 정보 없어야만)
    await createTongPlaceParamCheck(body);
    const { existOrCreatedContractor, existOrCreatedTongPlace } =
      await executeQueryWithTransaction(
        this.dataSource,
        async (queryRunner) => {
          body.placeImg = null;
          body.businessRegisterNumberImg = null;
          if (body.contractorBusinessRegisterNumber) {
            body.businessRegisterNumber = body.contractorBusinessRegisterNumber;
          }
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = userUUID;

          let tongPlace = await this.tongPlacesService.createTongPlace(
            params,
            queryRunner,
          );
          let existOrCreatedContractor = null;
          const createDefaultTongPlaceRiskCategoryParamsDto =
            new CreateDefaultTongPlaceRiskCategoryParamsDto();
          createDefaultTongPlaceRiskCategoryParamsDto.tongPlaceUUID =
            tongPlace.uuid;
          createDefaultTongPlaceRiskCategoryParamsDto.default = true;
          if (files) {
            const updateTongPlaceParams = new UpdateTongPlaceDto();
            updateTongPlaceParams.tongPlaceUUID = tongPlace.uuid;
            if (files && files.placeImg) {
              const placeImgUploadParam = new UploadSingleFileParamsDto({
                bucket: this.configService.get('S3BUCKET_PUBLIC'),
                file: files.placeImg[0],
                prefix: TONG_PLACE_PREFIX,
                resourceUUID: tongPlace.uuid,
              });
              updateTongPlaceParams.placeImg =
                await this.multerService.uploadPublicFile(placeImgUploadParam);
            }
            if (files && files.businessRegisterNumberImg) {
              const businessRegisterNumberImgParam =
                new UploadSingleFileParamsDto({
                  bucket: this.configService.get('S3BUCKET_PRIVATE'),
                  file: files.businessRegisterNumberImg[0],
                  prefix: TONG_PLACE_PREFIX,
                  resourceUUID: tongPlace.uuid,
                });
              updateTongPlaceParams.businessRegisterNumberImg =
                await this.multerService.uploadPrivateFile(
                  businessRegisterNumberImgParam,
                );
            }
            tongPlace = await this.tongPlacesService.updateTongPlace(
              updateTongPlaceParams,
              queryRunner,
            );
          }

          /**
           * create contractor(최초 시공사) / find contractor(기존 시공사)
           * add to contractor (현장에 시공사 세팅)
           * create permission & permission profile
           */
          if (
            params.body.placeClassification ===
            TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR
          ) {
            // contractor 관련 (create, added to tong place, permission, permissionProfile)
            const contractorBody: CreateContractorBodyDto = {
              name: params.body.contractorName,
              businessRegisterNumber:
                params.body.contractorBusinessRegisterNumber,
              businessRegisterNumberImg: params.body.businessRegisterNumberImg,
              timeZoneLocale: params.body.timeZoneLocale
                ? params.body.timeZoneLocale
                : TIME_ZONE['Asia/Seoul'],
            };
            const contractorParams = new CreateContractorDto();
            contractorParams.body = contractorBody;
            contractorParams.ownerUUID = userUUID;
            const contractor = await this.contractorsService.createContractor(
              contractorParams,
              queryRunner,
            );
            existOrCreatedContractor = contractor;
            if (files && files.businessRegisterNumberImg) {
              const updateContractorParams = new UpdateContractorDto();
              updateContractorParams.contractorUUID = contractor.uuid;
              const businessRegisterNumberImgParam =
                new UploadSingleFileParamsDto({
                  bucket: this.configService.get('S3BUCKET_PRIVATE'),
                  file: files.businessRegisterNumberImg[0],
                  prefix: CONTRACTOR_PREFIX,
                  resourceUUID: contractor.uuid,
                });
              updateContractorParams.businessRegisterNumberImg =
                await this.multerService.uploadPrivateFile(
                  businessRegisterNumberImgParam,
                );
              await this.contractorsService.updateContractor(
                updateContractorParams,
                queryRunner,
              );
            }
            const createDefaultContractorRiskCategoryParamsDto =
              new CreateDefaultContractorRiskCategoryParamsDto();
            createDefaultContractorRiskCategoryParamsDto.contractorUUID =
              contractor.uuid;
            createDefaultContractorRiskCategoryParamsDto.default = true;

            const addContractorToTongPlaceParams =
              new AddContractorToTongPlaceDto();
            addContractorToTongPlaceParams.tongPlace = tongPlace;
            addContractorToTongPlaceParams.contractor = contractor;
            await this.tongPlacesService.addContractorToTongPlace(
              addContractorToTongPlaceParams,
              queryRunner,
            );
            if (body.referralCode) {
              const referralCodeEntity =
                await this.referralCodesService.findUsableCodeByCodeValue(
                  body.referralCode,
                  queryRunner,
                );
              if (referralCodeEntity) {
                await this.referralCodesService.registerReferralCodeToAllOrganizations(
                  new RegisterReferralCodeToContractorInReferralCodesServiceDto(
                    {
                      contractorService: this.contractorsService,
                      contractorUUID: contractor.uuid,
                      referralCodeUUID: referralCodeEntity.uuid,
                      referralCodesRegisterContractorService:
                        this.referralCodesRegisterContractorService,
                    },
                  ),
                  new RegisterReferralCodeToTongPlaceInReferralCodesServiceDto({
                    tongPlaceService: this.tongPlacesService,
                    tongPlaceUUID: tongPlace.uuid,
                    referralCodeUUID: referralCodeEntity.uuid,
                    referralCodesRegisterTongPlaceService:
                      this.referralCodesRegisterTongPlaceService,
                  }),
                  false,
                  queryRunner,
                );
              }
            }
            const contractorPermissionParams =
              new CreateContractorPermissionDto({
                state: PERMISSION_STATE.REQUESTED,
                role: USER_TYPE.OWNER,
                userUUID: userUUID,
                providerUUID: userUUID,
                contractorUUID: contractor.uuid,
              });
            await this.permissionsService.contractorPermissionAndPermissionProfile(
              contractorPermissionParams,
              new CreateContractorPermissionProfileDto(
                contractorPermissionParams,
              ),
              queryRunner,
            );
            const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
              state: PERMISSION_STATE.REQUESTED,
              role: USER_TYPE.OWNER,
              userUUID: userUUID,
              providerUUID: userUUID,
              tongPlaceUUID: tongPlace.uuid,
            });
            await this.permissionsService.tongPlacePermissionAndPermissionProfile(
              tongPlacePermissionParams,
              new CreateTongPlacePermissionProfileDto({
                ...tongPlacePermissionParams,
                affiliation: contractor.name,
                contractorUUID: contractor.uuid,
                partnerCompanyUUID: null,
              }),
              queryRunner,
            );
          } else if (
            params.body.placeClassification ===
            TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR
          ) {
            const findContractorParams = new FindContractorDto();
            findContractorParams.businessRegisterNumber =
              params.body.contractorBusinessRegisterNumber;
            // contractor 관련 (find, added to tong place, permission, permissionProfile)
            const contractor =
              await this.contractorsService.findContractorWithOwner(
                findContractorParams,
                queryRunner,
              );
            existOrCreatedContractor = contractor;
            // 시공사의 사업자 등록 번호, 이미지 세팅해서 현장 업데이트
            const updateTongPlaceParam = new UpdateTongPlaceDto();
            updateTongPlaceParam.businessRegisterNumber =
              contractor.businessRegisterNumber;
            updateTongPlaceParam.businessRegisterNumberImg =
              contractor.businessRegisterNumberImg;
            updateTongPlaceParam.tongPlaceUUID = tongPlace.uuid;
            tongPlace = await this.tongPlacesService.updateTongPlace(
              updateTongPlaceParam,
              queryRunner,
            );
            const addContractorToTongPlaceParams =
              new AddContractorToTongPlaceDto();
            addContractorToTongPlaceParams.tongPlace = tongPlace;
            addContractorToTongPlaceParams.contractor = contractor;
            await this.tongPlacesService.addContractorToTongPlace(
              addContractorToTongPlaceParams,
              queryRunner,
            );

            const findContractorPermissionWithOutRoleDto =
              new FindContractorPermissionWithOutRoleDto();
            findContractorPermissionWithOutRoleDto.userUUID = userUUID;
            findContractorPermissionWithOutRoleDto.contractorUUID =
              contractor.uuid;
            const contractorPermission =
              await this.contractorPermissionsService.findContractorPermissionWithOutViewerRole(
                findContractorPermissionWithOutRoleDto,
                false,
                queryRunner,
              );

            if (contractorPermission === null) {
              /**
               * 현장을 만든 유저의 시공사 권한이 없을 때
               * 1. 시공사 CO_OWNER 권한, 현장 OWNER 권한 생성
               * 2. 시공사 OWNER 의 현장에 대한 CO_OWNER 권한 생성
               */
              const contractorPermissionParams =
                new CreateContractorPermissionDto({
                  state: PERMISSION_STATE.REQUESTED,
                  role: USER_TYPE.CO_OWNER,
                  userUUID: userUUID,
                  contractorUUID: contractor.uuid,
                });
              const tongPlacePermissionParams =
                new CreateTongPlacePermissionDto({
                  state: PERMISSION_STATE.REQUESTED,
                  role: USER_TYPE.OWNER,
                  userUUID: userUUID,
                  providerUUID: userUUID,
                  tongPlaceUUID: tongPlace.uuid,
                });
              const contractorOwnerTongPlacePermissionParams =
                new CreateTongPlacePermissionDto({
                  state: PERMISSION_STATE.REQUESTED,
                  role: USER_TYPE.CO_OWNER,
                  userUUID: contractor.owner.uuid,
                  providerUUID: userUUID,
                  tongPlaceUUID: tongPlace.uuid,
                });
              await Promise.all([
                this.permissionsService.contractorPermissionAndPermissionProfile(
                  contractorPermissionParams,
                  new CreateContractorPermissionProfileDto(
                    contractorPermissionParams,
                  ),
                  queryRunner,
                ),
                this.permissionsService.tongPlacePermissionAndPermissionProfile(
                  tongPlacePermissionParams,
                  new CreateTongPlacePermissionProfileDto({
                    ...tongPlacePermissionParams,
                    affiliation: contractor.name,
                    contractorUUID: contractor.uuid,
                    partnerCompanyUUID: null,
                  }),
                  queryRunner,
                ),
                this.permissionsService.tongPlacePermissionAndPermissionProfile(
                  contractorOwnerTongPlacePermissionParams,
                  new CreateTongPlacePermissionProfileDto({
                    ...contractorOwnerTongPlacePermissionParams,
                    affiliation: contractor.name,
                    contractorUUID: contractor.uuid,
                    partnerCompanyUUID: null,
                  }),
                  queryRunner,
                ),
              ]);
            } else if (contractorPermission.role !== USER_TYPE.OWNER) {
              /**
               * 현장을 만든 유저의 시공사 권한이 있지만 OWNER 가 아닐 때
               * 1. 시공사 권한 CO_OWNER 로 업데이트, 현장 OWNER 권한 생성
               * 2. 시공사 OWNER 의 현장에 대한 CO_OWNER 권한 생성
               */
              const upsertContractorPermissionDto =
                new UpsertContractorPermissionDto();
              upsertContractorPermissionDto.role = USER_TYPE.CO_OWNER;
              upsertContractorPermissionDto.state = PERMISSION_STATE.REQUESTED;
              const tongPlacePermissionParams =
                new CreateTongPlacePermissionDto({
                  state: PERMISSION_STATE.REQUESTED,
                  role: USER_TYPE.OWNER,
                  userUUID: userUUID,
                  providerUUID: userUUID,
                  tongPlaceUUID: tongPlace.uuid,
                });
              const contractorOwnerTongPlacePermissionParams =
                new CreateTongPlacePermissionDto({
                  state: PERMISSION_STATE.REQUESTED,
                  role: USER_TYPE.CO_OWNER,
                  userUUID: contractor.owner.uuid,
                  providerUUID: userUUID,
                  tongPlaceUUID: tongPlace.uuid,
                });
              await Promise.all([
                this.contractorPermissionsService.upsertContractorPermission(
                  contractorPermission,
                  null,
                  upsertContractorPermissionDto,
                  queryRunner,
                ),
                this.permissionsService.tongPlacePermissionAndPermissionProfile(
                  tongPlacePermissionParams,
                  new CreateTongPlacePermissionProfileDto({
                    ...tongPlacePermissionParams,
                    affiliation: contractor.name,
                    contractorUUID: contractor.uuid,
                    partnerCompanyUUID: null,
                  }),
                  queryRunner,
                ),
                this.permissionsService.tongPlacePermissionAndPermissionProfile(
                  contractorOwnerTongPlacePermissionParams,
                  new CreateTongPlacePermissionProfileDto({
                    ...contractorOwnerTongPlacePermissionParams,
                    affiliation: contractor.name,
                    contractorUUID: contractor.uuid,
                    partnerCompanyUUID: null,
                  }),
                  queryRunner,
                ),
              ]);
            } else {
              /**
               * 현장을 만든 유저의 시공사 권한이 OWNER 일 떄
               * 1. 현장 OWNER 권한 생성
               * 2. 시공사 오너가 다른 현장을 만든 경우로 현장에 대한 OWNER 권한이 생성되었으므로 CO_OWNER 권한 생성은 하지 않는다.
               */
              const tongPlacePermissionParams =
                new CreateTongPlacePermissionDto({
                  state: PERMISSION_STATE.REQUESTED,
                  role: USER_TYPE.OWNER,
                  userUUID: userUUID,
                  providerUUID: userUUID,
                  tongPlaceUUID: tongPlace.uuid,
                });
              await this.permissionsService.tongPlacePermissionAndPermissionProfile(
                tongPlacePermissionParams,
                new CreateTongPlacePermissionProfileDto({
                  ...tongPlacePermissionParams,
                  affiliation: contractor.name,
                  contractorUUID: contractor.uuid,
                  partnerCompanyUUID: null,
                }),
                queryRunner,
              );
            }
            /**
             * 2025-04-11
             * 기존 시공사는 추천코드 신규 값이 아닌 기존 시공사에 연결된 추천코드로 추천코드 등록을 진행한다.
             * 단 시공사에 등록된 유효한 추천코드가 없으면 등록하지 않는다.
             */
            const referralCodeRegisterContractor =
              await this.referralCodesRegisterContractorService.getRegisteredReferralCodeByOrganizationUUID(
                contractor.uuid,
                queryRunner,
              );
            if (referralCodeRegisterContractor) {
              const referralCodeEntity =
                await this.referralCodesService.findUsableCodeByCodeUUID(
                  referralCodeRegisterContractor.referralCodeUUID,
                  queryRunner,
                );

              if (referralCodeEntity)
                await this.referralCodesService.checkAndRegisterReferralCodeToTongPlaceByContractorUUID(
                  contractor.uuid,
                  tongPlace.uuid,
                  this.referralCodesRegisterContractorService,
                  this.referralCodesRegisterTongPlaceService,
                  this.tongPlacesService,
                  queryRunner,
                );
            }
          } else {
            const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
              state: PERMISSION_STATE.REQUESTED,
              role: USER_TYPE.OWNER,
              userUUID: userUUID,
              providerUUID: userUUID,
              tongPlaceUUID: tongPlace.uuid,
            });
            await this.permissionsService.tongPlacePermissionAndPermissionProfile(
              tongPlacePermissionParams,
              new CreateTongPlacePermissionProfileDto({
                ...tongPlacePermissionParams,
                contractorUUID: null,
                partnerCompanyUUID: null,
              }),
              queryRunner,
            );
          }
          return {
            existOrCreatedTongPlace: tongPlace,
            existOrCreatedContractor,
          };
        },
        getSerializedErrorHandler(this.logger),
      );

    const tongPlaceInitJobOptions = generateTongPlaceInitializationOption(
      existOrCreatedTongPlace,
      InitializationTypeEnum.JobTitle,
    );
    if (
      existOrCreatedContractor &&
      existOrCreatedContractor.initializationState ===
        INITIALIZATION_STATE.CREATED
    ) {
      const contractorInitJobOptions = generateContractorInitializationOption(
        existOrCreatedContractor,
        InitializationTypeEnum.JobTitle,
      );
      await Promise.all([
        this.initializationQueue.add(
          contractorInitJobOptions.jobName,
          contractorInitJobOptions.jobData,
          contractorInitJobOptions.jobOptions,
        ),
        this.initializationQueue.add(
          tongPlaceInitJobOptions.jobName,
          tongPlaceInitJobOptions.jobData,
          tongPlaceInitJobOptions.jobOptions,
        ),
      ]);
    }
    await this.initializationQueue.add(
      tongPlaceInitJobOptions.jobName,
      tongPlaceInitJobOptions.jobData,
      tongPlaceInitJobOptions.jobOptions,
    );
    return instanceToPlain(existOrCreatedTongPlace, {
      excludePrefixes: ['__'],
    });
  }
  @ApiOperation({
    summary: `현장 transaction 생성 API.`,
    description: `현장 생성 API. ${lineBreakFromMD}
    최초 시공사의 경우 시공사는 생성하나 현장은 승인 후에 생성이 되므로 현장생성에 필요한 파라미터를 저장한다.${lineBreakFromMD}
    최초 시공사의 경우 시공사 생성 + 시공사 권한 생성 + 시공사 권한 프로필 생성 추가${lineBreakFromMD}
    기존 시공사의 경우 시공사 권한이 없을 때 시공사 권한 생성 + 시공사 권한 프로필 생성 추가${lineBreakFromMD}
    현장 권한의 경우 현장이 승인되어 생성이 되면 생성된다.`,
  })
  @ApiCreatedResponse({
    description: `생성 혹은 기존 시공사 정보, 생성된 현장 transaction`,
    type: CreateTongPlaceTransactionsInTongPlaceControllerSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @ApiConsumes('multipart/form-data')
  @Post('/create-tong-place-transaction')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_TONG_PLACE_IMG, maxCount: 1 },
      { name: FILE_KEY_BUSINESS_REGISTER_NUMBER_IMG, maxCount: 1 },
    ]),
  )
  async createTongPlacesTransaction(
    @Body() body: CreateTongPlaceBodyDto,
    @UploadedFiles()
    files: {
      placeImg?: Express.Multer.File;
      businessRegisterNumberImg?: Express.Multer.File;
    },
    @Req() req: Request,
  ): Promise<{
    existOrCreatedContractor: Contractor;
    createTongPlacesTransaction: CreateTongPlacesTransactionEntity;
  }> {
    const timeZone = body.timeZoneLocale
      ? body.timeZoneLocale
      : TIME_ZONE['Asia/Seoul'];
    body.constructionStartDate = moment
      .tz(body.constructionStartDate, timeZone)
      .startOf('day')
      .toDate();
    body.constructionEndDate = moment
      .tz(body.constructionEndDate, timeZone)
      .endOf('day')
      .toDate();
    const userUUID = req.decodedToken.user.user.uuid;
    // param check (시공사일 때 시공사 이름과 사업자 등록번호가 있는지, 단독현장일때 시공사 정보 없어야만)
    await createTongPlaceParamCheck(body);
    const { existOrCreatedContractor, createTongPlacesTransaction } =
      await executeQueryWithTransaction(
        this.dataSource,
        async (queryRunner) => {
          if (body.contractorBusinessRegisterNumber) {
            body.businessRegisterNumber = body.contractorBusinessRegisterNumber;
          }
          let existOrCreatedContractor = null;
          let createTongPlacesTransaction = null;

          /**
           * create contractor(최초 시공사) / find contractor(기존 시공사)
           * create permission & permission profile
           */
          if (
            body.placeClassification ===
            TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR
          ) {
            // contractor 관련 (create, added to tong place, permission, permissionProfile)
            const contractorBody: CreateContractorBodyDto = {
              name: body.contractorName,
              businessRegisterNumber: body.contractorBusinessRegisterNumber,
              timeZoneLocale: body.timeZoneLocale
                ? body.timeZoneLocale
                : TIME_ZONE['Asia/Seoul'],
            };
            const contractorParams = new CreateContractorDto();
            contractorParams.body = contractorBody;
            contractorParams.ownerUUID = userUUID;
            let contractor = await this.contractorsService.createContractor(
              contractorParams,
              queryRunner,
            );
            if (files && files.businessRegisterNumberImg) {
              const updateContractorParams = new UpdateContractorDto();
              updateContractorParams.contractorUUID = contractor.uuid;
              const businessRegisterNumberImgParam =
                new UploadSingleFileParamsDto({
                  bucket: this.configService.get('S3BUCKET_PRIVATE'),
                  file: files.businessRegisterNumberImg[0],
                  prefix: CONTRACTOR_PREFIX,
                  resourceUUID: contractor.uuid,
                });
              updateContractorParams.businessRegisterNumberImg =
                await this.multerService.uploadPrivateFile(
                  businessRegisterNumberImgParam,
                );
              contractor = await this.contractorsService.updateContractor(
                updateContractorParams,
                queryRunner,
              );
            }
            existOrCreatedContractor = contractor;

            const contractorPermissionParams =
              new CreateContractorPermissionDto({
                state: PERMISSION_STATE.REQUESTED,
                role: USER_TYPE.OWNER,
                userUUID: userUUID,
                providerUUID: userUUID,
                contractorUUID: contractor.uuid,
              });
            await this.permissionsService.contractorPermissionAndPermissionProfile(
              contractorPermissionParams,
              new CreateContractorPermissionProfileDto(
                contractorPermissionParams,
              ),
              queryRunner,
            );
          } else if (
            body.placeClassification ===
            TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR
          ) {
            const findContractorParams = new FindContractorDto();
            findContractorParams.businessRegisterNumber =
              body.contractorBusinessRegisterNumber;
            // contractor 관련 (find, added to tong place, permission, permissionProfile)
            const contractor =
              await this.contractorsService.findContractorWithOwner(
                findContractorParams,
                queryRunner,
              );
            existOrCreatedContractor = contractor;

            const findContractorPermissionWithOutRoleDto =
              new FindContractorPermissionWithOutRoleDto();
            findContractorPermissionWithOutRoleDto.userUUID = userUUID;
            findContractorPermissionWithOutRoleDto.contractorUUID =
              contractor.uuid;
            const contractorPermission =
              await this.contractorPermissionsService.findContractorPermissionWithOutViewerRole(
                findContractorPermissionWithOutRoleDto,
                false,
                queryRunner,
              );

            if (contractorPermission === null) {
              /**
               * 현장 생성을 요청한 유저의 시공사 권한이 없을 때
               * 1. 시공사 CO_OWNER 권한 생성
               */
              const contractorPermissionParams =
                new CreateContractorPermissionDto({
                  state: PERMISSION_STATE.REQUESTED,
                  role: USER_TYPE.CO_OWNER,
                  userUUID: userUUID,
                  contractorUUID: contractor.uuid,
                });
              await Promise.all([
                this.permissionsService.contractorPermissionAndPermissionProfile(
                  contractorPermissionParams,
                  new CreateContractorPermissionProfileDto(
                    contractorPermissionParams,
                  ),
                  queryRunner,
                ),
              ]);
            } else if (
              contractorPermission.role !== USER_TYPE.OWNER &&
              contractorPermission.role !== USER_TYPE.CO_OWNER
            ) {
              /**
               * 현장을 만든 유저의 시공사 권한이 있지만 OWNER 나 CO_OWNER 가 아닐 때
               * 1. 시공사 권한 CO_OWNER 로 업데이트
               */
              const upsertContractorPermissionDto =
                new UpsertContractorPermissionDto();
              upsertContractorPermissionDto.role = USER_TYPE.CO_OWNER;
              upsertContractorPermissionDto.state = PERMISSION_STATE.REQUESTED;
              await Promise.all([
                this.contractorPermissionsService.upsertContractorPermission(
                  contractorPermission,
                  null,
                  upsertContractorPermissionDto,
                  queryRunner,
                ),
              ]);
            } else {
              /**
               * 현장을 만든 유저의 시공사 권한이 OWNER 일 떄
               * 1. 시공사 오너가 다른 현장을 만든 경우로 따로 할 처리 없음
               */
            }
          }

          /**
           * createTongPlacesTransaction
           */
          body.placeImg = null;
          body.businessRegisterNumberImg = null;
          const createTongPlacesTransactionParams =
            new CreateCreateTongPlaceTransactionDto();
          createTongPlacesTransactionParams.contractorUUID =
            existOrCreatedContractor.uuid;
          createTongPlacesTransactionParams.requesterUUID = userUUID;
          createTongPlacesTransactionParams.createParams = body;
          createTongPlacesTransaction =
            await this.createTongPlacesTransactionService.createTongPlaceTransaction(
              createTongPlacesTransactionParams,
              queryRunner,
            );
          if (files) {
            let placeImg = null;
            let businessRegisterNumberImg = null;
            if (files.placeImg) {
              const placeImgUploadParam = new UploadSingleFileParamsDto({
                bucket: this.configService.get('S3BUCKET_PUBLIC'),
                file: files.placeImg[0],
                prefix: CREATE_TONG_PLACE_TRANSACTION_PREFIX,
                resourceUUID: createTongPlacesTransaction.uuid,
              });
              placeImg = await this.multerService.uploadPublicFile(
                placeImgUploadParam,
              );
            }
            if (files.businessRegisterNumberImg) {
              const businessRegisterNumberImgParam =
                new UploadSingleFileParamsDto({
                  bucket: this.configService.get('S3BUCKET_PRIVATE'),
                  file: files.businessRegisterNumberImg[0],
                  prefix: CREATE_TONG_PLACE_TRANSACTION_PREFIX,
                  resourceUUID: createTongPlacesTransaction.uuid,
                });
              businessRegisterNumberImg =
                await this.multerService.uploadPrivateFile(
                  businessRegisterNumberImgParam,
                );
            }
            createTongPlacesTransaction =
              await this.createTongPlacesTransactionService.updateCreateTongPlaceTransactionImg(
                createTongPlacesTransaction,
                placeImg,
                businessRegisterNumberImg,
                queryRunner,
              );
          }
          return {
            existOrCreatedContractor,
            createTongPlacesTransaction,
          };
        },
        getSerializedErrorHandler(this.logger),
      );

    /**
     * 시공사 초기화작업
     */
    if (
      existOrCreatedContractor &&
      existOrCreatedContractor.initializationState ===
        INITIALIZATION_STATE.CREATED
    ) {
      const contractorInitJobOptions = generateContractorInitializationOption(
        existOrCreatedContractor,
        InitializationTypeEnum.JobTitle,
      );
      await Promise.all([
        this.initializationQueue.add(
          contractorInitJobOptions.jobName,
          contractorInitJobOptions.jobData,
          contractorInitJobOptions.jobOptions,
        ),
      ]);
    }

    return { existOrCreatedContractor, createTongPlacesTransaction };
  }
  @ApiOperation({
    summary: `시공사, 현장 초기 메타데이터 초기화 작업 등록(팀,직책직종,위험요인등) API.`,
    description: `시공사, 현장 초기 메타데이터 초기화 작업 등록(팀,직책직종,위험요인등) API. ${lineBreakFromMD}
    resourceType 은 Contractor 와 TongPlace 로 초기화 작업 등록할 리소스 이름이다. ${lineBreakFromMD}
    jobType 에 따른 초기화 작업 종류는 아래 표와 같다. ${lineBreakFromMD}
    ${generateGFMTable([
      ['key', 'description'],
      ...getKenAndValueArrayFromEnum(InitializationTypeEnum),
    ])}`,
  })
  @ApiCreatedResponse({
    description: `생성된 작업.`,
    type: InitiateInitializationContractorSuccessBaseResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Post(`/register-initialization/contractors/:resourceUUID/job-type/:jobType`)
  async initiateInitializationContractor(
    @Param() params: RegisterInitJobParamsDto,
  ) {
    const jobTypeList = [
      InitializationTypeEnum.JobTitle,
      InitializationTypeEnum.Team,
      InitializationTypeEnum.RiskAssessment,
    ];
    const { jobType, resourceUUID } = params;
    const findContractorDto = new FindContractorDto();
    findContractorDto.contractorUUID = resourceUUID;
    const contractor = await this.contractorsService.findContractor(
      findContractorDto,
    );
    if (!contractor)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid resourceUUID or resourceType`,
      });
    const jobIds = jobTypeList.map((jobType) =>
      generateContractorInitializationJobId(contractor, jobType),
    );
    const existingJobs = await Promise.all(
      jobIds.map((jobId) => this.initializationQueue.getJob(jobId)),
    );
    if (contractor.initializationState === INITIALIZATION_STATE.ALL_INITIALIZED)
      return { jobId: null, isActive: false, contractor };
    const jobTypeIndex = jobTypeList.findIndex((value) => value === jobType);
    if (existingJobs[jobTypeIndex])
      return { jobId: null, isActive: true, contractor };
    const contractorInitJobOptions = generateContractorInitializationOption(
      contractor,
      jobType,
    );
    try {
      const job = await this.initializationQueue.add(
        contractorInitJobOptions.jobName,
        contractorInitJobOptions.jobData,
        contractorInitJobOptions.jobOptions,
      );
      return { jobId: job.id, isActive: false, contractor };
    } catch (e) {
      return { jobId: null, isActive: true, contractor };
    }
  }
  @ApiOperation({
    summary: `시공사, 현장 초기 메타데이터 초기화 작업 등록(팀,직책직종,위험요인등) API.`,
    description: `시공사, 현장 초기 메타데이터 초기화 작업 등록(팀,직책직종,위험요인등) API. ${lineBreakFromMD}
    resourceType 은 Contractor 와 TongPlace 로 초기화 작업 등록할 리소스 이름이다. ${lineBreakFromMD}
    jobType 에 따른 초기화 작업 종류는 아래 표와 같다. ${lineBreakFromMD}
    ${generateGFMTable([
      ['key', 'description'],
      ...getKenAndValueArrayFromEnum(InitializationTypeEnum),
    ])}`,
  })
  @ApiCreatedResponse({
    description: `생성된 작업.`,
    type: InitiateInitializationTongPlaceSuccessBaseResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Post(`/register-initialization/tong-places/:resourceUUID/job-type/:jobType`)
  async initiateInitializationTongPlace(
    @Param() params: RegisterInitJobParamsDto,
  ) {
    const jobTypeList = [
      InitializationTypeEnum.JobTitle,
      InitializationTypeEnum.Team,
      InitializationTypeEnum.RiskAssessment,
    ];
    const { jobType, resourceUUID } = params;
    const findTongPlaceDto = new FindTongPlaceDto();
    findTongPlaceDto.tongPlaceUUID = resourceUUID;
    const tongPlace = await this.tongPlacesService.findTongPlace(
      findTongPlaceDto,
    );
    if (!tongPlace)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid resourceUUID or resourceType`,
      });
    const jobIds = jobTypeList.map((jobType) =>
      generateTongPlaceInitializationJobId(tongPlace, jobType),
    );
    const existingJobs = await Promise.all(
      jobIds.map((jobId) => this.initializationQueue.getJob(jobId)),
    );
    if (tongPlace.initializationState === INITIALIZATION_STATE.ALL_INITIALIZED)
      return { jobId: null, isActive: false, tongPlace };
    const jobTypeIndex = jobTypeList.findIndex((value) => value === jobType);
    if (existingJobs[jobTypeIndex])
      return { jobId: null, isActive: true, tongPlace };
    const tongPlaceInitJobOptions = generateTongPlaceInitializationOption(
      tongPlace,
      jobType,
    );
    try {
      const job = await this.initializationQueue.add(
        tongPlaceInitJobOptions.jobName,
        tongPlaceInitJobOptions.jobData,
        tongPlaceInitJobOptions.jobOptions,
      );
      return { jobId: job.id, isActive: false, tongPlace };
    } catch (e) {
      return { jobId: null, isActive: true, tongPlace };
    }
  }

  @ApiOperation({
    summary: `현장 생성 기존 시공사 검색 API.`,
    description: `현장 생성 기존 시공사 검색 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 시공사 리스트와 카운트`,
    type: GetContractorBasicSelectSuccessResponse,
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
    type: () => GetContractorQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Get('/existing-contractor')
  async getExistingContractor(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetContractorQueryDto,
  ) {
    return await this.contractorsService.getContractor(
      query,
      ContractorBasicSelect,
    );
  }

  @ApiOperation({
    summary: `관리자용 시공사,현장 허용 API.`,
    description: `관리자용 시공사,현장 허용 API. 최초 시공사 및 단독 현장 허용시 사용.${lineBreakFromMD}
    최초 시공사면 contractorUUID 파라미터까지 세팅. 단독 현장이면 tongPlaceUUID 만 세팅.`,
  })
  @ApiOkResponse({
    description: `허용 상태 변경된 시공사, 현장 정보.`,
    type: TongPlaceContractorChangeAllowStateSuccessResponse,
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
  @Patch('/back-office/admins/tong-places/allow-states')
  async changeTongPlaceAllowState(
    @Body() body: ChangeAllowStateBodyDto,
    @Req() req: Request,
  ) {
    if (!body.contractorUUID && !body.tongPlaceUUID)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} must be body has contractorUUID or tongPlaceUUID parameter`,
      });
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const findTongPlacePermissionDto = new FindTongPlacePermissionListDto();
        findTongPlacePermissionDto.tongPlaceUUID = body.tongPlaceUUID;
        findTongPlacePermissionDto.roles = [USER_TYPE.OWNER];
        const findContractorPermissionDto =
          new FindContractorPermissionListDto();
        findContractorPermissionDto.contractorUUID = body.contractorUUID;
        findContractorPermissionDto.roles = [USER_TYPE.OWNER];
        if (body.contractorUUID && body.tongPlaceUUID) {
          const [
            contractor,
            tongPlace,
            { tongPlacePermissions },
            { contractorPermissions },
          ] = await Promise.all([
            this.contractorsService.changeAllowState(body, queryRunner),
            this.tongPlacesService.changeAllowState(body, queryRunner),
            this.tongPlacePermissionsService.findTongPlacePermissionList(
              findTongPlacePermissionDto,
              queryRunner,
            ),
            this.contractorPermissionsService.findContractorPermissionList(
              findContractorPermissionDto,
              queryRunner,
            ),
          ]);
          if (!tongPlacePermissions.length || !contractorPermissions.length)
            throw new InternalServerErrorException({
              message: `Internal Server Error. Owner permission not exist`,
            });
          await Promise.all([
            this.permissionsService.upsertTongPlacePermissionAndPermissionProfile(
              new FindTongPlacePermissionDto({
                userUUID: (tongPlacePermissions[0].user as User).uuid,
                role: tongPlacePermissions[0].role,
                tongPlaceUUID: body.tongPlaceUUID,
              }),
              new UpsertTongPlacePermissionDto({
                state: body.allowState,
                role: tongPlacePermissions[0].role,
                userUUID: (tongPlacePermissions[0].user as User).uuid,
                tongPlaceUUID: body.tongPlaceUUID,
              }),
              body.contractorUUID,
              null,
              queryRunner,
            ),
            this.permissionsService.upsertContractorPermissionAndPermissionProfile(
              new FindContractorPermissionDto({
                userUUID: (contractorPermissions[0].user as User).uuid,
                role: contractorPermissions[0].role,
                contractorUUID: body.contractorUUID,
              }),
              new UpsertContractorPermissionDto({
                state: body.allowState,
                role: contractorPermissions[0].role,
                userUUID: (contractorPermissions[0].user as User).uuid,
                contractorUUID: body.contractorUUID,
              }),
              queryRunner,
            ),
          ]);
          const stateSetTongPlace =
            await this.tongPlacesService.updateTongPlaceStateFromFindAPI(
              tongPlace,
              queryRunner,
            );
          return { contractor, tongPlace: stateSetTongPlace };
        } else if (body.contractorUUID && !body.tongPlaceUUID) {
          const [contractor, { contractorPermissions }] = await Promise.all([
            this.contractorsService.changeAllowState(body, queryRunner),
            this.contractorPermissionsService.findContractorPermissionList(
              findContractorPermissionDto,
              queryRunner,
            ),
          ]);
          if (!contractorPermissions.length)
            throw new InternalServerErrorException({
              message: `Internal Server Error. Owner permission not exist`,
            });
          await Promise.all([
            this.permissionsService.upsertContractorPermissionAndPermissionProfile(
              new FindContractorPermissionDto({
                userUUID: (contractorPermissions[0].user as User).uuid,
                role: contractorPermissions[0].role,
                contractorUUID: body.contractorUUID,
              }),
              new UpsertContractorPermissionDto({
                state: body.allowState,
                role: contractorPermissions[0].role,
                userUUID: (contractorPermissions[0].user as User).uuid,
                contractorUUID: body.contractorUUID,
              }),
              queryRunner,
            ),
          ]);
          return { contractor };
        }
        const { tongPlacePermissions } =
          await this.tongPlacePermissionsService.findTongPlacePermissionList(
            findTongPlacePermissionDto,
            queryRunner,
          );
        if (!tongPlacePermissions.length)
          throw new InternalServerErrorException({
            message: `Internal Server Error. Owner permission not exist`,
          });
        await this.permissionsService.upsertTongPlacePermissionAndPermissionProfile(
          new FindTongPlacePermissionDto({
            userUUID: (tongPlacePermissions[0].user as User).uuid,
            role: tongPlacePermissions[0].role,
            tongPlaceUUID: body.tongPlaceUUID,
          }),
          new UpsertTongPlacePermissionDto({
            state: body.allowState,
            role: tongPlacePermissions[0].role,
            userUUID: (tongPlacePermissions[0].user as User).uuid,
            tongPlaceUUID: body.tongPlaceUUID,
          }),
          body.contractorUUID,
          null,
          queryRunner,
        );
        const tongPlace = await this.tongPlacesService.changeAllowState(
          body,
          queryRunner,
        );
        const stateSetTongPlace =
          await this.tongPlacesService.updateTongPlaceStateFromFindAPI(
            tongPlace,
            queryRunner,
          );
        return { tongPlace: stateSetTongPlace };
      },
      getSerializedErrorHandler(this.logger),
    );
    if (result.tongPlace) {
      // 등록된 job 이 있다면 삭제
      const tongPlaceState = [
        TongPlaceStateEnum.NOT_STARTED,
        TongPlaceStateEnum.IN_OPERATION,
        TongPlaceStateEnum.STOPPED,
        TongPlaceStateEnum.COMPLETED,
      ];
      await Promise.all(
        Array.from({ length: tongPlaceState.length }, (k, v) =>
          generateTongPlaceStateJobId(result.tongPlace, tongPlaceState[v]),
        ).map((jobId) => this.tongPlaceStateQueue.remove(jobId)),
      );
      if (
        result.tongPlace.state === TongPlaceStateEnum.NOT_STARTED ||
        result.tongPlace.state === TongPlaceStateEnum.IN_OPERATION
      ) {
        // tong place state queue
        const now = new Date();
        const jobName = genTongPlaceStateJobName(result.tongPlace);
        const jobId = generateTongPlaceStateJobId(
          result.tongPlace,
          result.tongPlace.state,
        );
        const jobData: TongPlaceStateJobItemType = {
          tongPlace: result.tongPlace,
          jobName: jobName,
        };
        const jobOptions: JobsOptions = generateTongPlaceStateJobOptions(
          jobId,
          result.tongPlace.state,
          new Date(result.tongPlace.constructionStartDate),
          new Date(result.tongPlace.constructionEndDate),
          now,
        );
        await this.tongPlaceStateQueue.add(jobName, jobData, jobOptions);
      }
    }
    return result;
  }
  @ApiOperation({
    summary: `관리자용 현장 운영상태 및 공사기간종료일 수정 API.`,
    description: `관리자용 현장 운영상태 및 공사기간종료일 수정 API.${lineBreakFromMD}
    공사기간이 지나고 나서 공사기간 수정을 요청하는 경우 운영상태는 이미 완료로 고정임.
    사용자로부터 변경 요청이 오면 백오피스에서 처리해주도록 한다.`,
  })
  @ApiOkResponse({
    description: `운영상태 및 공사기간 종료일 변경된 현장 정보.`,
    type: TongPlaceContractorChangeOperationStateSuccessResponse,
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
  @Patch('/back-office/admins/tong-places/operation-states')
  async changeTongPlaceOperationState(
    @Headers() headers: AdminAccessTokenHeaderDTO,
    @Body() body: ChangeOperationStateByAdminBodyDto,
    @Req() req: Request,
  ) {
    const { tongPlaceUUID } = body;
    const paramsDto = new ChangeOperationStateByAdminDto({ ...body });
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const tongPlace =
          await this.tongPlacesService.changeOperationStateAndConstructionDurationByAdmin(
            tongPlaceUUID,
            paramsDto,
            queryRunner,
          );
        return { tongPlace };
      },
      getSerializedErrorHandler(this.logger),
    );
    if (result.tongPlace) {
      // 등록된 job 이 있다면 삭제
      const tongPlaceState = [
        TongPlaceStateEnum.NOT_STARTED,
        TongPlaceStateEnum.IN_OPERATION,
        TongPlaceStateEnum.STOPPED,
        TongPlaceStateEnum.COMPLETED,
      ];
      await Promise.all(
        Array.from({ length: tongPlaceState.length }, (k, v) =>
          generateTongPlaceStateJobId(result.tongPlace, tongPlaceState[v]),
        ).map((jobId) => this.tongPlaceStateQueue.remove(jobId)),
      );
      if (
        result.tongPlace.state === TongPlaceStateEnum.NOT_STARTED ||
        result.tongPlace.state === TongPlaceStateEnum.IN_OPERATION
      ) {
        // tong place state queue
        const now = new Date();
        const jobName = genTongPlaceStateJobName(result.tongPlace);
        const jobId = generateTongPlaceStateJobId(
          result.tongPlace,
          result.tongPlace.state,
        );
        const jobData: TongPlaceStateJobItemType = {
          tongPlace: result.tongPlace,
          jobName: jobName,
        };
        const jobOptions: JobsOptions = generateTongPlaceStateJobOptions(
          jobId,
          result.tongPlace.state,
          new Date(result.tongPlace.constructionStartDate),
          new Date(result.tongPlace.constructionEndDate),
          now,
        );
        await this.tongPlaceStateQueue.add(jobName, jobData, jobOptions);
      }
    }
    return result;
  }

  @ApiOperation({
    summary: `시공사 사업자 등록번호 중복 체크 API.`,
    description: `시공사 사업자 등록번호 중복 체크 API. 조회 후 없으면 null 반환.${lineBreakFromMD}
    있는 번호라면 already used business register number. message 반환.`,
  })
  @ApiCreatedResponse({
    description: `조회된 resource 여부 message.`,
    type: DuplicateCheckResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @UseGuards(HealthStatusCheckGuard)
  @Patch('/business-number-duplicate-check')
  async businessNumberDuplicateCheck(
    @Body() body: BusinessRegisterNumberDuplicateCheckDto,
  ) {
    const contractorFindParams = new FindContractorDto();
    contractorFindParams.businessRegisterNumber = body.businessRegisterNumber;
    try {
      await this.contractorsService.findContractor(contractorFindParams);
      return { message: `already used business register number.` };
    } catch (e) {
      return { message: null };
    }
  }

  @ApiOperation({
    summary: `현장 전화번호 중복 체크 API.`,
    description: `현장 전화번호 중복 체크 API. 조회 후 없으면 null 반환.${lineBreakFromMD}
    있는 번호라면 already used tong place number. message 반환.`,
  })
  @ApiCreatedResponse({
    description: `조회된 resource 여부 message.`,
    type: DuplicateCheckResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @UseGuards(HealthStatusCheckGuard)
  @Patch('/tong-place-number-duplicate-check')
  async tongPlaceNumberDuplicateCheck(
    @Body() body: TongPlaceNumberDuplicateCheckDto,
  ) {
    const tongPlaceFindParams = new FindTongPlaceDto();
    tongPlaceFindParams.tongPlaceNumber = body.tongPlaceNumber;
    try {
      await this.tongPlacesService.findTongPlace(tongPlaceFindParams);
      return { message: `already used tong place number.` };
    } catch (e) {
      return { message: null };
    }
  }

  @ApiOperation({
    summary: `현장 결제 빌링키 등록 API.`,
    description: `현장 결제 빌링키 등록 API. ${lineBreakFromMD}
requestBillingAuth(카드 등록요청)에 성공,실패에 따라 Redirection 되서 최종적으로 빌링키 발급요청 및 등록하는 API`,
  })
  @ApiCreatedResponse({
    description: `등록된 결제수단.`,
    type: TongPlaceAddPaymentMethodSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard)
  @Get('/payment-method/:responseStatus')
  @Redirect('https://dev.tongpeoples.com/paymentManagement', 301)
  async addPaymentMethod(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: RequestBillingKeyQueryDto,
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: RequestBillingKeyParamsDto,
  ) {
    const { customerKey, authKey } = query;
    const { responseStatus } = params;
    // console.log(
    //   `customerKey: ${customerKey} authKey:${authKey} responseStatus: ${responseStatus}`,
    // );
    if (responseStatus === 'fail') {
      throw this.paymentsService.transformTossPaymentsConfirmErrorWithCodeToHttpException(
        query.code,
        query.message,
      );
    }
    const dto = new GetTossBillingKeyWithAuthKeyBodyDto();
    dto.authKey = authKey;
    dto.customerKey = customerKey;
    /**
     * Validation
     */
    const data = await this.paymentsService.requestBillingKey(dto);
    const isErrorsBillingKey = await validate(data);
    if (isErrorsBillingKey.length)
      throw new InternalServerErrorException(isErrorsBillingKey);
    const findTongPlaceDto = new FindTongPlaceDto();
    findTongPlaceDto.tongPlaceUUID = customerKey;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const tongPlace = await this.tongPlacesService.findTongPlace(
          findTongPlaceDto,
          queryRunner,
        );
        if (!tongPlace)
          throw new NotFoundException({
            message: `${NOT_FOUND_RESPONSE_MESSAGE} TongPlace.`,
          });
        const createPaymentMethodDto = new CreatePaymentMethodDto();
        createPaymentMethodDto.tongPlace = tongPlace;
        createPaymentMethodDto.billingKey = data.billingKey;
        createPaymentMethodDto.method = data;
        return await this.paymentMethodService.createPaymentMethod(
          createPaymentMethodDto,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
    delete result.billingKey;
    return {
      url: 'https://dev.tongpeoples.com/paymentManagement?isSuccess=true',
      statusCode: 301,
    };
  }

  @ApiOperation({
    summary: `현장 구독 결제 시작 요청 API.`,
    description: `현장 구독 결제 시작 요청 API. ${lineBreakFromMD}
    등록되어있는 빌링키를 이용하여 구독 상품 결제 시작 작업 등록 API`,
  })
  @ApiCreatedResponse({
    description: `등록된 결제수단.`,
    type: TongPlaceAddPaymentMethodSuccessResponse,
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
  @ApiParam({
    name: 'tongPlaceUUID',
    type: 'string',
    description: '현장 UUID',
    required: true,
  })
  @ApiParam({
    name: 'subscribePlanUUID',
    type: 'string',
    description: '구독 상품 UUID',
    required: true,
  })
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Put('/order/:tongPlaceUUID/subscribe-plans/:subscribePlanUUID')
  async orderSubscribePlan(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: OrderSubscribePlanParamsDto,
  ) {
    const { subscribePlanUUID, tongPlaceUUID } = params;
    const findTongPlaceDto = new FindTongPlaceDto();
    const findPaymentMethodDto = new FindOnePaymentMethodWithTongPlaceUUIDDto();
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findPaymentMethodDto.uuid = tongPlaceUUID;

    const findLatestPaymentDto = new FindLatestPaymentFromTongPlaceParamDto();
    findLatestPaymentDto.tongPlaceUUID = tongPlaceUUID;
    findLatestPaymentDto.withAllState = true;
    /**
     * 2024-02-21
     * @author 김지운
     * @TODO 결제 작업 추가시 이전 결제 아이템 확인 해서 있는 경우 있는 아이템의 가격과 현재 요청한
     * 아이템의 가격에 따라서 MAINTAIN, UPGRADE, DOWNGRADE 상태 세팅되어야함.
     * MAINTAIN 의 경우는 마지막 결제 아이템이(예약된 결제 아이템포함) 자동 결제 중단 여부 확인해서
     * 생성할 지 무시할 지 결정하도록 한다.
     */
    const { payment, tongPlace, subscribePlan, paymentMethod } =
      await executeQueryWithTransaction(
        this.dataSource,
        async (queryRunner) => {
          const [tongPlace, subscribePlan, paymentMethod, latestPayment] =
            await Promise.all([
              this.tongPlacesService.findTongPlace(
                findTongPlaceDto,
                queryRunner,
              ),
              this.subscribePlansService.findOneByUUID(
                subscribePlanUUID,
                queryRunner,
              ),
              this.paymentMethodService.findOnePaymentMethodWithTongPlaceUUID(
                findPaymentMethodDto,
                false,
                queryRunner,
              ),
              this.paymentsService.findLatestPaymentFromTongPlace(
                findLatestPaymentDto,
                queryRunner,
              ),
            ]);
          if (!tongPlace)
            throw new NotFoundException({
              message: `${NOT_FOUND_RESPONSE_MESSAGE} TongPlace.`,
            });
          if (!subscribePlan)
            throw new NotFoundException({
              message: `${NOT_FOUND_RESPONSE_MESSAGE} SubscribePlan.`,
            });
          if (!paymentMethod)
            throw new NotFoundException({
              message: `${NOT_FOUND_RESPONSE_MESSAGE} PaymentMethod.`,
            });
          const orderSubscribePlanDto = new OrderSubscribePlanDto();
          orderSubscribePlanDto.tongPlace = tongPlace;
          orderSubscribePlanDto.subscribePlan = subscribePlan;
          if (latestPayment)
            orderSubscribePlanDto.latestPayment = latestPayment;
          const payment = await this.paymentsService.orderSubscribePlan(
            orderSubscribePlanDto,
            queryRunner,
          );
          return { payment, tongPlace, subscribePlan, paymentMethod };
        },
        getSerializedErrorHandler(this.logger),
      );
    await this.paymentQueue.add(
      `${tongPlace.name}-${subscribePlan.name}`,
      {
        payment,
        isOnce: false,
        paymentMethodUUID: paymentMethod.uuid,
        tongPlace,
      },
      {
        jobId: payment.uuid,
        // repeat,
        removeOnComplete: {
          age: 3600 * 24 * 365 * 3, // keep up to 3 year
          count: 1000, // keep up to 1000 jobs
        },
        removeOnFail: {
          age: 3600 * 24 * 365 * 3, // keep up to 3 year
          count: 1000,
        },
      },
    );
    return instanceToPlain(payment, { excludePrefixes: ['__'] });
  }

  @ApiOperation({
    summary: `현장 키워드 검색 API.`,
    description: `현장 키워드 검색 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: SearchTongPlaceSuccessResponse,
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
    type: GetTongPlaceQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Get('/search-with-contractor')
  async searchTongPlaceWithContractor(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetTongPlaceQueryDto,
    @Req() req: Request,
  ) {
    if (query.state) {
      query.state = Array.isArray(query.state) ? query.state : [query.state];
    }
    return await this.tongPlacesService.searchTongPlaceWithContractor(query);
  }

  @ApiOperation({
    summary: `현장 검색(마지막 구독 정보 포함) API. (UUID 사용)`,
    description: `현장 검색(마지막 구독 정보 포함) API. (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: FindTongPlaceDefaultSuccessResponse,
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
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `조회할 현장의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Get('/find-one/:tongPlaceUUID')
  async findTongPlace(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @Req() req: Request,
  ) {
    const { tongPlace, payment } = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const tongPlace = await this.tongPlacesService.findTongPlace(
          params,
          queryRunner,
        );
        const findLatestPaymentFromTongPlaceParamDto =
          new FindLatestPaymentFromTongPlaceParamDto();
        findLatestPaymentFromTongPlaceParamDto.tongPlaceUUID = tongPlace.uuid;
        const [modifiedTongPlace, latestPayment] = await Promise.all([
          this.tongPlacesService.updateTongPlaceStateFromFindAPI(
            tongPlace,
            queryRunner,
          ),
          this.paymentsService.findLatestPaymentFromTongPlace(
            findLatestPaymentFromTongPlaceParamDto,
            queryRunner,
          ),
        ]);
        return { tongPlace: modifiedTongPlace, payment: latestPayment };
      },
      getSerializedErrorHandler(this.logger),
    );

    const plainTongPlace = instanceToPlain(tongPlace);
    plainTongPlace.latestPayment = instanceToPlain(payment);
    return plainTongPlace;
  }

  @ApiOperation({
    summary: `현장 검색(결제 관리 화면에서 사용) API. (UUID 사용)`,
    description: `현장 검색(결제 관리 화면에서 사용) API. (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: TongPlaceWithPaymentMethodSuccessResponse,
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
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `조회할 현장의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Get('/find-one-with-payment-method/:tongPlaceUUID')
  async findTongPlaceWithPaymentMethod(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @Req() req: Request,
  ) {
    const tongPlace = await this.tongPlacesService.findOneTongPlaceWithPayments(
      params,
    );
    const findOnePaymentMethodWithTongPlaceUUIDDto =
      new FindOnePaymentMethodWithTongPlaceUUIDDto();
    findOnePaymentMethodWithTongPlaceUUIDDto.uuid = tongPlace.uuid;
    findOnePaymentMethodWithTongPlaceUUIDDto.withTongPlace = true;
    const paymentMethod =
      await this.paymentMethodService.findOnePaymentMethodWithTongPlaceUUID(
        findOnePaymentMethodWithTongPlaceUUIDDto,
        true,
      );
    const payments = await tongPlace.payments;
    const plainPayments = instanceToPlain(payments);
    const plainTongPlace = instanceToPlain(tongPlace, {
      excludePrefixes: ['__'],
    });
    plainTongPlace.payments = plainPayments;
    const plainPaymentMethod = instanceToPlain(paymentMethod, {
      excludePrefixes: ['__'],
    });
    return {
      tongPlace: plainTongPlace,
      paymentMethod: plainPaymentMethod,
    };
  }

  @ApiOperation({
    summary: `기본 현장 정보 관리에서 현장 정보 수정 API. (UUID 사용)`,
    description: `기본 현장 정보 관리에서 현장 정보 수정  API. (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `수정 성공.`,
    type: ModifyTongPlaceDefaultSuccessResponse,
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
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `기본 현장정보 수정 할 현장의 uuid`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_TONG_PLACE_IMG, maxCount: 1 },
      { name: FILE_KEY_BUSINESS_REGISTER_NUMBER_IMG, maxCount: 1 },
    ]),
  )
  @Patch('/manage/:tongPlaceUUID/info')
  async modifyDefaultTongPlaceInformation(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @Body() body: ModifyTongPlaceBodyDto,
    @UploadedFiles()
    files: {
      placeImg?: Express.Multer.File;
      businessRegisterNumberImg?: Express.Multer.File;
    },
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    if (files && files.placeImg) {
      const placeImgUploadParam = new UploadSingleFileParamsDto({
        bucket: this.configService.get('S3BUCKET_PUBLIC'),
        file: files.placeImg[0],
        prefix: TONG_PLACE_PREFIX,
        resourceUUID: params.tongPlaceUUID,
      });
      body.placeImg = await this.multerService.uploadPublicFile(
        placeImgUploadParam,
      );
    }
    if (files && files.businessRegisterNumberImg) {
      const businessRegisterNumberImgParam = new UploadSingleFileParamsDto({
        bucket: this.configService.get('S3BUCKET_PRIVATE'),
        file: files.businessRegisterNumberImg[0],
        prefix: TONG_PLACE_PREFIX,
        resourceUUID: params.tongPlaceUUID,
      });
      body.businessRegisterNumberImg =
        await this.multerService.uploadPrivateFile(
          businessRegisterNumberImgParam,
        );
    }
    /**
     * 이미지 삭제 요청 여부에 따라 파라미터 치환.
     */
    if (body.deleteImage) body.placeImg = null;
    if (body.deleteBusinessRegisterNumberImg)
      body.businessRegisterNumberImg = null;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const findParamsDto = new FindTongPlaceDto();
        findParamsDto.tongPlaceUUID = params.tongPlaceUUID;
        const tongPlace = await this.tongPlacesService.findTongPlace(
          findParamsDto,
          queryRunner,
        );

        const modifyParamsDto = new ModifyTongPlaceDto();
        modifyParamsDto.body = body;
        modifyParamsDto.ownerUUID = userUUID;
        modifyParamsDto.tongPlace = tongPlace;
        const modifiedTongPlace =
          await this.tongPlacesService.modifyDefaultTongPlaceInformation(
            modifyParamsDto,
            queryRunner,
          );
        const stateSetTongPlace =
          await this.tongPlacesService.updateTongPlaceStateFromFindAPI(
            modifiedTongPlace,
            queryRunner,
          );
        const findLatestPaymentFromTongPlaceParamDto =
          new FindLatestPaymentFromTongPlaceParamDto();
        findLatestPaymentFromTongPlaceParamDto.tongPlaceUUID =
          modifiedTongPlace.uuid;
        const latestPayment =
          await this.paymentsService.findLatestPaymentFromTongPlace(
            findLatestPaymentFromTongPlaceParamDto,
            queryRunner,
          );
        return { tongPlace: stateSetTongPlace, payment: latestPayment };
      },
      getSerializedErrorHandler(this.logger),
    );

    // 등록된 job 이 있다면 삭제
    const tongPlaceState = [
      TongPlaceStateEnum.NOT_STARTED,
      TongPlaceStateEnum.IN_OPERATION,
      TongPlaceStateEnum.STOPPED,
      TongPlaceStateEnum.COMPLETED,
    ];
    await Promise.all(
      Array.from({ length: tongPlaceState.length }, (k, v) =>
        generateTongPlaceStateJobId(result.tongPlace, tongPlaceState[v]),
      ).map((jobId) => this.tongPlaceStateQueue.remove(jobId)),
    );
    if (body.stop !== true) {
      if (
        result.tongPlace.state === TongPlaceStateEnum.NOT_STARTED ||
        result.tongPlace.state === TongPlaceStateEnum.IN_OPERATION
      ) {
        // tong place state queue
        const now = new Date();
        const jobName = genTongPlaceStateJobName(result.tongPlace);
        const jobId = generateTongPlaceStateJobId(
          result.tongPlace,
          result.tongPlace.state,
        );
        const jobData: TongPlaceStateJobItemType = {
          tongPlace: result.tongPlace,
          jobName: jobName,
        };
        const jobOptions: JobsOptions = generateTongPlaceStateJobOptions(
          jobId,
          result.tongPlace.state,
          new Date(result.tongPlace.constructionStartDate),
          new Date(result.tongPlace.constructionEndDate),
          now,
        );
        await this.tongPlaceStateQueue.add(jobName, jobData, jobOptions);
      }
    }
    return result;
  }

  @ApiOperation({
    summary: `현장의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 조회 API (UUID 사용)`,
    description: `현장의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 조회 API (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: TongPlaceFindOwnerAndCoOwnerSuccessResponse,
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
    type: () => FindResourcePermissionsQueryDto,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `조회할 현장의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/owner-and-co-owner/:tongPlaceUUID')
  async findTongPlaceOwnerAndCoOwnerAndManager(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindResourcePermissionsQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto = new FindTongPlacePermissionListDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.roles = [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER];
    paramsDto.withCount = query.withCount ? query.withCount : false;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    const permissions =
      await this.tongPlacePermissionsService.findTongPlacePermissionList(
        paramsDto,
      );
    return instanceToPlain(permissions);
  }

  @ApiOperation({
    summary: `현장의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 검색 API (UUID 사용)`,
    description: `현장의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 검색 API (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: TongPlaceSearchOwnerAndCoOwnerSuccessResponse,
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
    type: () => SearchResourcePermissionsWithKeywordQueryDto,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `조회할 현장의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/owner-and-co-owner/:tongPlaceUUID/search')
  async searchTongPlaceOwnerAndCoOwnerAndManager(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: SearchResourcePermissionsWithKeywordQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto = new SearchTongPlacePermissionListDto();
    paramsDto.keyword = query.keyword;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.roles = [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER];
    paramsDto.withCount = query.withCount ? query.withCount : false;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    const { tongPlacePermissions, tongPlacePermissionProfiles, totalCount } =
      await executeQueryWithTransaction(
        this.dataSource,
        async (queryRunner) => {
          return await this.tongPlacePermissionsService.searchTongPlacePermissionList(
            paramsDto,
            queryRunner,
          );
        },
        getSerializedErrorHandler(this.logger),
      );
    const plainPermissions = instanceToPlain(tongPlacePermissions);
    const plainPermissionProfiles = instanceToPlain(
      tongPlacePermissionProfiles,
    );
    const transformedPermissions = plainPermissions.map((permission: any) => {
      permission.permissionProfileUUID = plainPermissionProfiles.find(
        (permissionProfile: any) =>
          permission.user.uuid === permissionProfile.userUUID,
      );
      permission.profileType = TongPlacePermissionProfile.name;
      return permission;
    });
    return { tongPlacePermissions: transformedPermissions, totalCount };
  }

  @ApiOperation({
    summary: `현장의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 중 특정 유저에 대한 단건 조회 API (UUID 사용)`,
    description: `현장의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 중 특정 유저에 대한 단건 조회 API (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: UnionTongPlacePermissionsSuccessResponse,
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
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `조회할 현장 uuid`,
  })
  @ApiParam({
    name: `userUUID`,
    description: `조회할 User 의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    RoleGuard,
    EmergencySirenGuard,
  )
  @Get('/owner-and-co-owner/:tongPlaceUUID/users/:userUUID')
  async findOneTongPlaceOwnerAndCoOwnerAndManager(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindOneTongPlacePermissionParamDto,
    @Req() req: Request,
  ) {
    const paramsDto = new FindOneTongPlacePermissionByUserUUIDDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.userUUID = params.userUUID;
    paramsDto.roles = paramsDto.roles = [
      USER_TYPE.OWNER,
      USER_TYPE.CO_OWNER,
      USER_TYPE.MANAGER,
      USER_TYPE.VIEWER,
    ];
    const permissions =
      await this.tongPlacePermissionsService.findTongPlacePermissionByUserUUID(
        paramsDto,
      );
    if (!permissions.length)
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} permission is not exist`,
      });
    const plainPermissions = instanceToPlain<TongPlacePermission>(permissions);
    const response = plainPermissions[0];
    response.roles = [];
    plainPermissions.forEach((plainPermission) => {
      response.roles.push(plainPermission.role);
    });
    delete response.role;
    return response;
  }

  @ApiOperation({
    summary: `로그인 한 유저가 접근가능한 tong place, contractor, attendance info 조회 API.`,
    description: `로그인 한 유저가 접근가능한 tong place, contractor, attendance info 조회 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 현장 리스트와 연결된 시공사, 출근 정보.`,
    type: [TongPlaceAccessibleWithInfoSuccessResponse],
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
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/accessible-with-infos')
  async accessibleTongPlaceWithContractorAndAttendanceInfo(
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const accessibleTongPlace =
          await this.tongPlacePermissionsService.accessibleTongPlace(
            userUUID,
            queryRunner,
          );
        const resultWithInfos = await Promise.all(
          accessibleTongPlace.map(async (item: TongPlace) => {
            const findParams = new FindTongPlaceDto();
            findParams.tongPlaceUUID = item.uuid;
            const findAttendanceInfoParams =
              new FindTongPlaceAttendanceInfoDto();
            findAttendanceInfoParams.tongPlaceUUID = item.uuid;
            findAttendanceInfoParams.userUUID = userUUID;
            const [tongPlaceAndContractor, attendanceInfo, latestAttendance] =
              await Promise.all([
                this.tongPlacesService.findOneTongPlaceWithContractor(
                  findParams,
                  queryRunner,
                ),
                this.tongPlaceAttendanceInfosService.findOneTongPlaceAttendanceInfo(
                  findAttendanceInfoParams,
                  false,
                  queryRunner,
                ),
                this.tongPlaceAttendancesService.findLatestTongPlaceAttendance(
                  findAttendanceInfoParams as FindTongPlaceAttendanceDto,
                  false,
                  queryRunner,
                ),
              ]);
            const tongPlace = instanceToPlain(tongPlaceAndContractor, {
              excludePrefixes: ['__'],
            });
            const contractor = await tongPlaceAndContractor.contractor;
            return {
              tongPlace: plainToInstance(TongPlace, tongPlace),
              contractor,
              attendanceInfo,
              latestAttendance,
            };
          }),
        );
        return resultWithInfos;
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `로그인 한 유저의 허용, 대기중, 비허용된 tong place, contractor, attendance info 조회 API.`,
    description: `로그인 한 유저의 허용, 대기중, 비허용된 tong place, contractor, attendance info 조회 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 현장 리스트와 연결된 시공사, 출근 정보. 현장에 대한 권한 리스트.`,
    type: TongPlaceAccessibleAndNotAccessibleWithInfoSuccessResponse,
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
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/accessible-with-infos/all')
  async accessibleAndNotAccessibleTongPlaceWithContractorAndAttendanceInfo(
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const { availableTongPlace, tongPlacePermissions } =
          await this.tongPlacePermissionsService.accessibleAndNotAccessibleTongPlacePermission(
            userUUID,
            queryRunner,
          );
        const accessibleWithInfos = await Promise.all(
          availableTongPlace.map(async (item: TongPlace) => {
            const findParams = new FindTongPlaceDto();
            findParams.tongPlaceUUID = item.uuid;
            const findAttendanceInfoParams =
              new FindTongPlaceAttendanceInfoDto();
            findAttendanceInfoParams.tongPlaceUUID = item.uuid;
            findAttendanceInfoParams.userUUID = userUUID;
            const [tongPlaceAndContractor, attendanceInfo, latestAttendance] =
              await Promise.all([
                this.tongPlacesService.findOneTongPlaceWithContractor(
                  findParams,
                  queryRunner,
                ),
                this.tongPlaceAttendanceInfosService.findOneTongPlaceAttendanceInfo(
                  findAttendanceInfoParams,
                  false,
                  queryRunner,
                ),
                this.tongPlaceAttendancesService.findLatestTongPlaceAttendance(
                  findAttendanceInfoParams as FindTongPlaceAttendanceDto,
                  false,
                  queryRunner,
                ),
              ]);
            const tongPlace = instanceToPlain(tongPlaceAndContractor, {
              excludePrefixes: ['__'],
            });
            const contractor = await tongPlaceAndContractor.contractor;
            return {
              tongPlace: plainToInstance(TongPlace, tongPlace),
              contractor,
              attendanceInfo,
              latestAttendance,
            };
          }),
        );
        tongPlacePermissions.forEach((item: TongPlacePermission) => {
          delete item.tongPlace;
        });
        return { tongPlacePermissions, accessibleWithInfos };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `현장에 소속된(출근한적이 있어서 Permission(권한)에 현장 세팅된) 모든 유저 리스트 조회 API (UUID 사용)`,
    description: `현장에 소속된(출근한적이 있어서 Permission(권한)에 현장 세팅된) 모든 유저 리스트 조회 API (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: SearchTongPlaceParticipatedUsersSuccessResponse,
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
    type: () => SearchResourcePermissionsWithKeywordQueryDto,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `조회할 현장의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    RoleGuard,
    EmergencySirenGuard,
  )
  @Get('/:tongPlaceUUID/participants')
  async searchParticipatedUsers(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: SearchResourcePermissionsWithKeywordQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto = new SearchTongPlacePermissionListDto();
    paramsDto.keyword = query.keyword ? query.keyword : '';
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.roles = [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER];
    paramsDto.withCount = query.withCount ? query.withCount : false;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    const { tongPlacePermissionProfiles, tongPlace } =
      await executeQueryWithTransaction(
        this.dataSource,
        async (queryRunner) => {
          const tongPlacePermissionProfiles =
            await this.tongPlacePermissionProfilesService.searchTongPlacePermissionList(
              paramsDto,
            );
          const tongPlace = await this.tongPlacesService.findTongPlace(
            { tongPlaceUUID: params.tongPlaceUUID },
            queryRunner,
          );
          return { tongPlacePermissionProfiles, tongPlace };
        },
        getSerializedErrorHandler(this.logger),
      );
    const plainPermissionProfiles = instanceToPlain(
      tongPlacePermissionProfiles,
    );
    plainPermissionProfiles.tongPlace = instanceToPlain(tongPlace);
    return plainPermissionProfiles;
  }

  @ApiOperation({
    summary: `프로필 파일 공유 가능한 현장 리스트 조회 API. (추후 기획에 따라 사용여부 결정)`,
    description: `프로필 파일 공유 가능한 현장 리스트 조회 API.`,
    deprecated: true,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 접근 가능 현장 리스트.`,
    type: [TongPlaceDefaultSuccessResponse],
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
  @ApiParam({
    name: 'fileUUID',
    description: '파일 UUID',
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Get('/available-file-share-list/:fileUUID')
  async accessibleTongPlace(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindFileDto,
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    // const result = await executeQueryWithTransaction(
    //   this.dataSource,
    //   async (queryRunner) => {
    //     const availableTongPlace =
    //       await this.tongPlacePermissionsService.accessibleTongPlace(
    //         userUUID,
    //         queryRunner,
    //       );
    //     if (availableTongPlace.length !== 0) {
    //       for (const tongPlace as TongPlace in availableTongPlace) {
    //         const tongPlacePermissionProfile =
    //           await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
    //             new FindTongPlacePermissionProfileDto({
    //               userUUID: userUUID,
    //               tongPlaceUUID: tongPlace.uuid,
    //             }),
    //             false,
    //             queryRunner,
    //           );
    //         const findFileShareParams = new FindFileShareDto({
    //           fileUUID: params.fileUUID,
    //           userUUID: userUUID,
    //           tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
    //         });

    //       }
    //     }
    //   },
    //   getSerializedErrorHandler(this.logger),
    // );
    // return result;
  }

  @ApiOperation({
    summary: '리모 백오피스 관리자용 현장 검색 API',
    description: `백오피스에서 승인할 현장등을 검색하기 위한 API. 키워드 파라미터에 따라 검색하며 현장의 이름, 전화번호 검색.
    그리고 승인 상태에 따른 필터 적용 가능.
    소유자 정보 같이 응답됨.`,
  })
  @ApiOkResponse({
    description: '검색성공. 검색된 현장 리스트 및 카운트',
    type: SearchTongPlaceForBackOfficeAdminSuccessResponse,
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
  @Get('/back-office/search/list')
  async searchTongPlaceListForBackOfficeAdmin(
    @Query() query: FindTongPlaceOrContractorBackOfficeQueryDto,
  ) {
    const { tongPlaceList, totalCount, tongPlaceApproveStateMap } =
      await executeQueryWithTransaction(
        this.dataSource,
        async (queryRunner) => {
          const findTongPlaceListForBackOfficeAdminResult =
            await this.tongPlacesService.findTongPlaceListForBackOfficeAdmin(
              query,
              queryRunner,
            );
          const foundTongPlaceUUIDList =
            findTongPlaceListForBackOfficeAdminResult.tongPlaceList.map(
              (tongPlace: TongPlace) => tongPlace.uuid,
            );
          const tongPlaceApproveStateMap =
            await this.tongPlaceApproveService.findLatestSignStateListWithTongPlaceUUIDListByAdmin(
              foundTongPlaceUUIDList,
              queryRunner,
            );
          return {
            ...findTongPlaceListForBackOfficeAdminResult,
            tongPlaceApproveStateMap,
          };
        },
        getSerializedErrorHandler(this.logger),
      );
    const plainTongPlaceList = tongPlaceList.map((tongPlace: TongPlace) => {
      const isApproved = tongPlaceApproveStateMap.get(tongPlace.uuid)
        ? tongPlaceApproveStateMap.get(tongPlace.uuid)
        : null;
      const plainTongPlace = instanceToPlain(tongPlace);
      plainTongPlace.tongPlaceSignState = isApproved;
      return plainTongPlace;
    });
    return { tongPlaceList: plainTongPlaceList, totalCount };
  }

  @ApiOperation({
    summary:
      '현장 Private File Resource 접근 토큰 발급(Cognito token) API. (사용자 Bearer authorization)',
    description: `현장 Private File Resource 접근 토큰 발급(Cognito token). (사용자 Bearer authorization)`,
  })
  @ApiCreatedResponse({
    description: '발급 성공. 현장 Cognito token.',
    type: GetCognitoIdentityResponse,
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
    name: 'uuid',
    type: () => GetCognitoTokenWithUUIDDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'uuid', TongPlace, {
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(JWTUserGuard, RoleGuard)
  @Get('/access-tokens/cognito')
  async getCognitoTokenForTongPlace(
    @RequestQuery() query: GetCognitoTokenWithUUIDDto,
  ) {
    const IdentityPoolId = this.configService.get('COG_IDENTITY_POOL_ID');
    const cognitoDevProviderName = this.configService.get(
      'COG_DEV_PROVIDER_NAME',
    );
    const Bucket = this.configService.get('S3BUCKET_PRIVATE');
    const Region = this.configService.get('S3BUCKET_REGION');
    const command = new GetOpenIdTokenForDeveloperIdentityCommand({
      IdentityPoolId,
      Logins: {
        [cognitoDevProviderName]: `${query.uuid}/${TONG_PLACE_PREFIX}`, // different value for each user
      },
      TokenDuration: 15 * 60, // seconds
    });
    const { IdentityId, Token } =
      await this.multerService.getOpenIdTokenForDeveloperIdentityCommand(
        command,
      );
    return {
      Region,
      Bucket,
      IdentityId,
      Token,
      IdentityPoolId,
    };
  }
  @ApiOperation({
    summary:
      '현장 Private File Resource 접근 토큰 발급(Cognito token) API. (백오피스관리자 Bearer authorization)',
    description: `현장 Private File Resource 접근 토큰 발급(Cognito token). (백오피스관리자 Bearer authorization)`,
  })
  @ApiCreatedResponse({
    description: '발급 성공. 현장 Cognito token.',
    type: GetCognitoIdentityResponse,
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
    name: 'uuid',
    type: () => GetCognitoTokenWithUUIDDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(JWTBackOfficeAdminGuard)
  @Get('/back-office/access-tokens/cognito')
  async getCognitoTokenForTongPlaceFromBackOffice(
    @RequestQuery() query: GetCognitoTokenWithUUIDDto,
  ) {
    const IdentityPoolId = this.configService.get('COG_IDENTITY_POOL_ID');
    const cognitoDevProviderName = this.configService.get(
      'COG_DEV_PROVIDER_NAME',
    );
    const Bucket = this.configService.get('S3BUCKET_PRIVATE');
    const Region = this.configService.get('S3BUCKET_REGION');
    const command = new GetOpenIdTokenForDeveloperIdentityCommand({
      IdentityPoolId,
      Logins: {
        [cognitoDevProviderName]: `${query.uuid}/${TONG_PLACE_PREFIX}`, // different value for each user
      },
      TokenDuration: 15 * 60, // seconds
    });
    const { IdentityId, Token } =
      await this.multerService.getOpenIdTokenForDeveloperIdentityCommand(
        command,
      );
    return {
      Region,
      Bucket,
      IdentityId,
      Token,
      IdentityPoolId,
    };
  }
}
