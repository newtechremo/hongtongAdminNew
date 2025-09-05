import { PERMISSION_STATE, RESOURCE_ENUM } from '../../settings/QuotaManager';
import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Inject,
  InternalServerErrorException,
  Patch,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { CreateTongPlacesTransactionService } from './create-tong-places-transaction.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiRequestTimeoutResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { TooManyRequestResponse } from '../../baseResponse/tooManyRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { SearchCreateTongPlaceTransactionQueryDto } from './dto/search-create-tong-place-transaction.dto';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { Request } from 'express';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';

import {
  generateTongPlaceStateJobOptions,
  TongPlaceStateJobItemType,
} from '../scehdule-queue/tong-place-state.processor';
import { InitializationTypeEnum } from '../scehdule-queue/initialization.processor';
import { JobsOptions, Queue } from 'bullmq';
import { ContractorsService } from '../contractors/contractors.service';
import { PermissionsService } from '../permissions/permissions.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { RemoLogger } from '../../logger/RemoLogger';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { ConfigService } from '@nestjs/config';
import {
  CREATE_TONG_PLACE_TRANSACTION_PREFIX,
  TONG_PLACE_PREFIX,
} from '../../aws/multerStorageService/constants/prefix-constant';
import { CreateTongPlacePermissionDto } from '../permissions/dto/create-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { CreateTongPlacePermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { FindContractorDto } from '../contractors/dto/find-contractor.dto';
import {
  FindContractorPermissionDto,
  FindContractorPermissionListDto,
} from '../permissions/dto/find-permission.dto';
import { ContractorPermissionsService } from '../contractor-permissions/contractor-permissions.service';
import { UpsertContractorPermissionDto } from '../contractor-permissions/dto/upsert-contractor-permission.dto';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { generateTongPlaceInitializationOption } from '../scehdule-queue/utils/generate-options';
import { Contractor } from '../contractors/entities/contractor.entity';
import { JWTBackOfficeAdminGuard } from '../../guard/JWTBackOfficeAdminGuard';
import {
  SearchCreateTongPlaceTransactionsSuccessResponse,
  SearchUserCreateTongPlaceTransactionsSuccessResponse,
} from './responses/search-create-tong-places-transaction.success.response';
import { RoleGuard } from '../../guard/RoleGuard';
import { RoleGuardDTOFactory } from '../../guard/dto/role-guard.dto';
import { Roles } from '../../decorators/roles.decorator';
import { TongPlaceContractorChangeAllowStateSuccessResponse } from '../tong-places/responses/tong-place-contractor-change-allow-state.success.response';
import {
  ChangeTongPlaceTransactionAllowStateBodyDto,
  UpdateCreateTongPlaceTransactionDto,
} from './dto/update-create-tong-place-transaction.dto';
import { User } from '../users/entities/user.entity';
import { FindCreateTongPlaceTransactionDto } from './dto/find-create-tong-place-transaction.dto';
import { sortingStateNumber } from './utils/sortingStateNumber';
import { plainToInstance } from 'class-transformer';
import { UpdateTongPlaceDto } from '../tong-places/dto/update-tong-place.dto';
import { AddContractorToTongPlaceDto } from '../tong-places/dto/add-contractor-to-tong-place.dto';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { generateTongPlaceStateJobId } from '../../utils/UUIDUtils';
import { genTongPlaceStateJobName } from '../../utils/StringUtil';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { ProfilesService } from '../profiles/profiles.service';
import { RequestQuery } from '../../decorators/RequestQuery';
import { CopySingleFileParamsDto } from '../../aws/multerStorageService/dto/copy-file-params.dto';
import { GetCognitoIdentityResponse } from '../users/responses/get-cognito-token.success.response';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { UnAuthorizationResponse } from '../../baseResponse/unAuthorizationResponse';
import { GetCognitoTokenWithUUIDDto } from '../users/dto/get-cognito-token.dto';
import { GetOpenIdTokenForDeveloperIdentityCommand } from '@aws-sdk/client-cognito-identity';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import {
  InjectInitializationQueue,
  InjectPaymentQueue,
  InjectTongPlaceStateQueue,
} from '../../decorators/inject-queue.decorator';
import {
  RegisterReferralCodeToContractorInReferralCodesServiceDto,
  RegisterReferralCodeToTongPlaceInReferralCodesServiceDto,
} from '../referral-codes/dto/register-code.dto';
import { ReferralCodesService } from '../referral-codes/referral-codes.service';
import { ReferralCodesRegisterTongPlaceService } from '../referral-codes/referral-codes-register-tong-place.service';
import { ReferralCodesRegisterContractorService } from '../referral-codes/referral-codes-register-contractor.service';
import { ReferralCodeEntity } from '../referral-codes/entities/referral-code.entity';

@ApiTags(
  RESOURCE_ENUM['/v1'],
  RESOURCE_ENUM['/create-tong-places-transactions'],
)
@Controller({
  version: '1',
  path: RESOURCE_ENUM['/create-tong-places-transactions'],
})
export class CreateTongPlacesTransactionController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    @InjectPaymentQueue() readonly paymentQueue: Queue,
    @InjectTongPlaceStateQueue() readonly tongPlaceStateQueue: Queue,
    @InjectInitializationQueue() readonly initializationQueue: Queue,
    private readonly profilesService: ProfilesService,
    private readonly createTongPlacesTransactionService: CreateTongPlacesTransactionService,
    private readonly contractorsService: ContractorsService,
    private readonly contractorPermissionsService: ContractorPermissionsService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly permissionsService: PermissionsService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly referralCodesService: ReferralCodesService,
    private readonly referralCodesRegisterTongPlaceService: ReferralCodesRegisterTongPlaceService,
    private readonly referralCodesRegisterContractorService: ReferralCodesRegisterContractorService,
    private readonly logger: RemoLogger,
  ) {}
  @ApiOperation({
    summary: `백오피스 현장 생성 요청 리스트 조회 API`,
    description: `백오피스 현장 생성 요청 리스트 조회 API`,
  })
  @ApiOkResponse({
    description: `조회된 현장 생성 요청 및 총 카운트.`,
    type: SearchCreateTongPlaceTransactionsSuccessResponse,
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
  @ApiQuery({
    type: () => SearchCreateTongPlaceTransactionQueryDto,
  })
  @Get('/back-office/search')
  async searchBackOfficeCreateTongPlaceTransactions(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: SearchCreateTongPlaceTransactionQueryDto,
  ) {
    if (!query.isAdmin) {
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE}`,
      });
    }

    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const result =
          await this.createTongPlacesTransactionService.searchCreateTongPlaceTransactions(
            query,
            queryRunner,
          );
        if (result.createTongPlaceTransactions.length) {
          const requesterUUIDList = result.createTongPlaceTransactions.map(
            (item) => item.requesterUUID,
          );
          const requesterProfiles = await Promise.all(
            Array.from({ length: requesterUUIDList.length }, (k, v) => {
              return this.profilesService.findProfile(requesterUUIDList[v]);
            }),
          );
          result.createTongPlaceTransactions.forEach((item, idx) => {
            delete requesterProfiles[idx].owner;
            Object.assign(item, { requesterProfile: requesterProfiles[idx] });
          });
        }
        return result;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `백오피스용 시공사,현장 허용 API.`,
    description: `백오피스용 시공사, 현장 허용 API. 최초 시공사 및 최초 시공사로 만들어진 현장 허용시 사용.${lineBreakFromMD}
    최초 시공사 오너의 만들어진 권한 변경(params의 allowState에 따라), 현장 생성 및 최초 시공사 오너의 현장 오너 권한 생성 및 승인. 현장 초기화 작업 등록.`,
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
  @Patch('/back-office/tong-places/allow-states')
  async changeBackOfficeTongPlaceAllowState(
    @Body() body: ChangeTongPlaceTransactionAllowStateBodyDto,
    @Req() req: Request,
  ) {
    const reviewerUUID = req.decodedToken.user.user.uuid;
    if (!body.contractorUUID && !body.tongPlaceTransactionUUID)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} must be body has contractorUUID or tongPlaceTransactionUUID parameter`,
      });

    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        /**
         * contractor state update + permission update
         */
        const findContractorPermissionDto =
          new FindContractorPermissionListDto();
        findContractorPermissionDto.contractorUUID = body.contractorUUID;
        findContractorPermissionDto.roles = [USER_TYPE.OWNER];
        const findContractorDto = new FindContractorDto();
        findContractorDto.contractorUUID = body.contractorUUID;
        const [contractor, { contractorPermissions }] = await Promise.all([
          this.contractorsService.findContractor(
            findContractorDto,
            queryRunner,
          ),
          this.contractorPermissionsService.findContractorPermissionList(
            findContractorPermissionDto,
            queryRunner,
          ),
        ]);
        if (contractor.allowState === PERMISSION_STATE.REQUESTED) {
          const updatedContractor =
            await this.contractorsService.changeAllowState(body, queryRunner);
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
          contractor.allowState = updatedContractor.allowState;
        }

        /**
         * create tong place transaction update
         */
        const createTongPlaceTransaction =
          await this.createTongPlacesTransactionService.findOneCreateTongPlaceTransaction(
            new FindCreateTongPlaceTransactionDto({
              tongPlaceTransactionUUID: body.tongPlaceTransactionUUID,
            }),
            queryRunner,
          );
        const updateCreateTongPlaceTransactionParams =
          new UpdateCreateTongPlaceTransactionDto({
            allowState: body.allowState,
            allowStateSorting: sortingStateNumber(body.allowState),
            allowedAt:
              body.allowState === PERMISSION_STATE.ALLOWED ? new Date() : null,
            deniedAt:
              body.allowState === PERMISSION_STATE.DISALLOWED
                ? new Date()
                : null,
            reviewerUUID: reviewerUUID,
          });
        await this.createTongPlacesTransactionService.updateCreateTongPlaceTransaction(
          createTongPlaceTransaction,
          updateCreateTongPlaceTransactionParams,
          queryRunner,
        );

        /**
         * create tong place
         */
        if (body.allowState === PERMISSION_STATE.ALLOWED) {
          const createTongPlaceBodyParams = plainToInstance(
            CreateTongPlaceBodyDto,
            createTongPlaceTransaction.createParams,
          );

          const createTongPlaceParams = new CreateTongPlaceDto();
          createTongPlaceParams.body = createTongPlaceBodyParams;
          createTongPlaceParams.ownerUUID =
            createTongPlaceTransaction.requesterUUID;
          let tongPlace = await this.tongPlacesService.createTongPlace(
            createTongPlaceParams,
            queryRunner,
          );
          const updateTongPlaceParams = new UpdateTongPlaceDto();
          updateTongPlaceParams.tongPlaceUUID = tongPlace.uuid;
          updateTongPlaceParams.allowState = body.allowState;
          updateTongPlaceParams.allowStateSorting = sortingStateNumber(
            body.allowState,
          );
          updateTongPlaceParams.createTongPlaceTransactionUUID =
            createTongPlaceTransaction.uuid;
          if (createTongPlaceBodyParams.businessRegisterNumberImg) {
            const params = new CopySingleFileParamsDto({
              sourceBucket: this.configService.get('S3BUCKET_PRIVATE'),
              destinationBucket: this.configService.get('S3BUCKET_PRIVATE'),
              resourceUUID: tongPlace.uuid,
              prefix: TONG_PLACE_PREFIX,
              fileUrl: createTongPlaceBodyParams.businessRegisterNumberImg,
            });
            updateTongPlaceParams.businessRegisterNumberImg =
              await this.multerService.copyPrivateFile(params);
          }
          tongPlace = await this.tongPlacesService.updateTongPlace(
            updateTongPlaceParams,
            queryRunner,
          );
          const stateSetTongPlace =
            await this.tongPlacesService.updateTongPlaceStateFromFindAPI(
              tongPlace,
              queryRunner,
            );
          let referralCodeEntity: ReferralCodeEntity | null = null;
          if (createTongPlaceBodyParams.referralCode) {
            referralCodeEntity =
              await this.referralCodesService.findUsableCodeByCodeValue(
                createTongPlaceBodyParams.referralCode,
                queryRunner,
              );
          } else {
            const referralCodeRegisterContractor =
              await this.referralCodesRegisterContractorService.getRegisteredReferralCodeByOrganizationUUID(
                contractor.uuid,
                queryRunner,
              );
            if (referralCodeRegisterContractor) {
              referralCodeEntity =
                await this.referralCodesService.findUsableCodeByCodeUUID(
                  referralCodeRegisterContractor.referralCodeUUID,
                  queryRunner,
                );
            }
          }
          if (referralCodeEntity) {
            await this.referralCodesService.registerReferralCodeToAllOrganizations(
              new RegisterReferralCodeToContractorInReferralCodesServiceDto({
                contractorService: this.contractorsService,
                contractorUUID: contractor.uuid,
                referralCodeUUID: referralCodeEntity.uuid,
                referralCodesRegisterContractorService:
                  this.referralCodesRegisterContractorService,
              }),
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
          /**
           * create tong place permission
           */
          const tongPlaceOwnerTongPlacePermissionParams =
            new CreateTongPlacePermissionDto({
              state: body.allowState,
              role: USER_TYPE.OWNER,
              userUUID: createTongPlaceTransaction.requesterUUID,
              providerUUID: reviewerUUID,
              tongPlaceUUID: tongPlace.uuid,
            });
          await this.permissionsService.tongPlacePermissionAndPermissionProfile(
            tongPlaceOwnerTongPlacePermissionParams,
            new CreateTongPlacePermissionProfileDto({
              ...tongPlaceOwnerTongPlacePermissionParams,
              affiliation: contractor.name,
              contractorUUID: contractor.uuid,
              partnerCompanyUUID: null,
            }),
            queryRunner,
          );
          if (
            contractor.ownerUUID !== createTongPlaceTransaction.requesterUUID
          ) {
            const contractorOwnerTongPlacePermissionParams =
              new CreateTongPlacePermissionDto({
                state: body.allowState,
                role: USER_TYPE.CO_OWNER,
                userUUID: contractor.ownerUUID,
                providerUUID: reviewerUUID,
                tongPlaceUUID: tongPlace.uuid,
              });
            await this.permissionsService.tongPlacePermissionAndPermissionProfile(
              contractorOwnerTongPlacePermissionParams,
              new CreateTongPlacePermissionProfileDto({
                ...contractorOwnerTongPlacePermissionParams,
                affiliation: contractor.name,
                contractorUUID: contractor.uuid,
                partnerCompanyUUID: null,
              }),
              queryRunner,
            );
          }

          /**
           * add contractor to tongPlace
           */
          const addContractorToTongPlaceParams =
            new AddContractorToTongPlaceDto();
          addContractorToTongPlaceParams.tongPlace = tongPlace;
          addContractorToTongPlaceParams.contractor = contractor;

          await this.tongPlacesService.addContractorToTongPlace(
            addContractorToTongPlaceParams,
            queryRunner,
          );
          return {
            contractor,
            tongPlace: stateSetTongPlace,
          };
        }
        return { contractor, tongPlace: null };
      },
      getSerializedErrorHandler(this.logger),
    );
    if (result.tongPlace) {
      /**
       * 현장 초기화작업
       */
      const tongPlaceInitJobOptions = generateTongPlaceInitializationOption(
        result.tongPlace,
        InitializationTypeEnum.JobTitle,
      );
      await this.initializationQueue.add(
        tongPlaceInitJobOptions.jobName,
        tongPlaceInitJobOptions.jobData,
        tongPlaceInitJobOptions.jobOptions,
      );

      /**
       * 현장 공사기간 queue
       */
      if (result.tongPlace) {
        // 등록된 job이 있다면 삭제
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
    }

    return result;
  }

  @ApiOperation({
    summary: `시공사용 현장 생성 대기 카운트 조회 API.`,
    description: `시공사용 현장 생성 대기 카운트 조회 API. contractorUUID와 allowState를 넣어주면 된다.`,
  })
  @ApiOkResponse({
    description: `조회된 현장 생성 대기 카운트. (숫자로 바로 나옴)`,
    // type: SearchCreateTongPlaceTransactionsSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @ApiQuery({
    type: () => FindCreateTongPlaceTransactionDto,
  })
  @Get('/contractor/find-count')
  async findContractorRequestedCreateTongPlaceTransaction(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindCreateTongPlaceTransactionDto,
  ) {
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const result =
          await this.createTongPlacesTransactionService.findCreateTongPlaceTransaction(
            query,
            queryRunner,
          );
        return result.length ? result.length : 0;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `시공사용 현장 생성 요청 리스트 조회 API`,
    description: `시공사용 현장 생성 요청 리스트 조회 API. contractorUUID 필수.`,
  })
  @ApiOkResponse({
    description: `조회된 현장 생성 요청 및 총 카운트.`,
    type: SearchCreateTongPlaceTransactionsSuccessResponse,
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
  @Roles([
    RoleGuardDTOFactory.build('query', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/contractor/search')
  @ApiQuery({
    type: () => SearchCreateTongPlaceTransactionQueryDto,
  })
  async searchContractorCreateTongPlaceTransactions(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: SearchCreateTongPlaceTransactionQueryDto,
  ) {
    if (!query.contractorUUID) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} contractorUUID is required.`,
      });
    }
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const result =
          await this.createTongPlacesTransactionService.searchCreateTongPlaceTransactions(
            query,
            queryRunner,
          );
        if (result.createTongPlaceTransactions.length) {
          const requesterUUIDList = result.createTongPlaceTransactions.map(
            (item) => item.requesterUUID,
          );
          const requesterProfiles = await Promise.all(
            Array.from({ length: requesterUUIDList.length }, (k, v) => {
              return this.profilesService.findProfile(requesterUUIDList[v]);
            }),
          );
          result.createTongPlaceTransactions.forEach((item, idx) => {
            Object.assign(item, { requesterProfile: requesterProfiles[idx] });
          });
        }
        return result;
      },
      getSerializedErrorHandler(this.logger),
    );

    return result;
  }

  @ApiOperation({
    summary: `시공사용 현장 허용 API.`,
    description: `시공사용 현장 허용 API. 기존 시공사로 만들어진 현장 허용시 사용.${lineBreakFromMD}
    시공사 오너의 현장 권한(CO_OWNER) 생성 및 승인 (시공사 오너가 현장을 만들었을 경우 OWNER권한),${lineBreakFromMD}
    현장 생성 요청한 유저의 시공사 권한 CO_OWNER로 생성 혹은 변환 및 현장 OWNER권한 생성 및 승인${lineBreakFromMD}
    승인한 유저의 현장 권한(CO_OWNER) 생성 및 승인${lineBreakFromMD}
    현장 초기화 작업 등록.`,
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
  @Roles([
    RoleGuardDTOFactory.build('body', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Patch('/contractor/tong-places/allow-states')
  async changeExistingContractorTongPlaceAllowState(
    @Body() body: ChangeTongPlaceTransactionAllowStateBodyDto,
    @Req() req: Request,
  ): Promise<{
    contractor: Contractor;
    tongPlace: TongPlace;
  }> {
    const reviewerUUID = req.decodedToken.user.user.uuid;
    if (!body.contractorUUID && !body.tongPlaceTransactionUUID)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} must be body has contractorUUID or tongPlaceTransactionUUID parameter`,
      });

    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        /**
         * find contractor and create tong place transaction
         */
        const findContractorParams = new FindContractorDto();
        findContractorParams.contractorUUID = body.contractorUUID;
        const [contractor, createTongPlaceTransaction] = await Promise.all([
          this.contractorsService.findContractor(
            findContractorParams,
            queryRunner,
          ),
          this.createTongPlacesTransactionService.findOneCreateTongPlaceTransaction(
            new FindCreateTongPlaceTransactionDto({
              tongPlaceTransactionUUID: body.tongPlaceTransactionUUID,
            }),
            queryRunner,
          ),
        ]);
        if (contractor.ownerUUID !== createTongPlaceTransaction.requesterUUID) {
          const findContractorPermissionParams =
            new FindContractorPermissionDto({
              userUUID: createTongPlaceTransaction.requesterUUID,
              role: USER_TYPE.CO_OWNER,
              contractorUUID: body.contractorUUID,
            });
          const findContractorPermission =
            await this.contractorPermissionsService.findOneContractorPermission(
              findContractorPermissionParams,
              false,
              queryRunner,
            );
          await Promise.all([
            this.permissionsService.upsertContractorPermissionAndPermissionProfile(
              new FindContractorPermissionDto({
                userUUID: findContractorPermission.user.toString(),
                role: findContractorPermission.role,
                contractorUUID: body.contractorUUID,
              }),
              new UpsertContractorPermissionDto({
                state: body.allowState,
                role: findContractorPermission.role,
                userUUID: findContractorPermission.user.toString(),
                contractorUUID: body.contractorUUID,
              }),
              queryRunner,
            ),
          ]);
        }

        /**
         * create tong place transaction update
         */
        const updateCreateTongPlaceTransactionParams =
          new UpdateCreateTongPlaceTransactionDto({
            allowState: body.allowState,
            allowStateSorting: sortingStateNumber(body.allowState),
            allowedAt:
              body.allowState === PERMISSION_STATE.ALLOWED ? new Date() : null,
            deniedAt:
              body.allowState === PERMISSION_STATE.DISALLOWED
                ? new Date()
                : null,
            reviewerUUID: reviewerUUID,
          });
        await this.createTongPlacesTransactionService.updateCreateTongPlaceTransaction(
          createTongPlaceTransaction,
          updateCreateTongPlaceTransactionParams,
          queryRunner,
        );

        if (body.allowState === PERMISSION_STATE.ALLOWED) {
          /**
           * create tong place
           */
          const createTongPlaceBodyParams = plainToInstance(
            CreateTongPlaceBodyDto,
            createTongPlaceTransaction.createParams,
          );

          const createTongPlaceParams = new CreateTongPlaceDto();
          createTongPlaceParams.body = createTongPlaceBodyParams;
          createTongPlaceParams.ownerUUID =
            createTongPlaceTransaction.requesterUUID;
          let tongPlace = await this.tongPlacesService.createTongPlace(
            createTongPlaceParams,
            queryRunner,
          );
          const updateTongPlaceParams = new UpdateTongPlaceDto();
          updateTongPlaceParams.tongPlaceUUID = tongPlace.uuid;
          updateTongPlaceParams.allowState = body.allowState;
          updateTongPlaceParams.allowStateSorting = sortingStateNumber(
            body.allowState,
          );
          updateTongPlaceParams.createTongPlaceTransactionUUID =
            createTongPlaceTransaction.uuid;
          if (createTongPlaceBodyParams.businessRegisterNumberImg) {
            const params = new CopySingleFileParamsDto({
              sourceBucket: this.configService.get('S3BUCKET_PRIVATE'),
              destinationBucket: this.configService.get('S3BUCKET_PRIVATE'),
              resourceUUID: tongPlace.uuid,
              prefix: TONG_PLACE_PREFIX,
              fileUrl: createTongPlaceBodyParams.businessRegisterNumberImg,
            });
            updateTongPlaceParams.businessRegisterNumberImg =
              await this.multerService.copyPrivateFile(params);
          }
          tongPlace = await this.tongPlacesService.updateTongPlace(
            updateTongPlaceParams,
            queryRunner,
          );

          const stateSetTongPlace =
            await this.tongPlacesService.updateTongPlaceStateFromFindAPI(
              tongPlace,
              queryRunner,
            );
          let referralCodeEntity: ReferralCodeEntity | null = null;
          if (createTongPlaceBodyParams.referralCode) {
            referralCodeEntity =
              await this.referralCodesService.findUsableCodeByCodeValue(
                createTongPlaceBodyParams.referralCode,
                queryRunner,
              );
          } else {
            const referralCodeRegisterContractor =
              await this.referralCodesRegisterContractorService.getRegisteredReferralCodeByOrganizationUUID(
                contractor.uuid,
                queryRunner,
              );
            if (referralCodeRegisterContractor) {
              referralCodeEntity =
                await this.referralCodesService.findUsableCodeByCodeUUID(
                  referralCodeRegisterContractor.referralCodeUUID,
                  queryRunner,
                );
            }
          }
          if (referralCodeEntity) {
            await this.referralCodesService.registerReferralCodeToAllOrganizations(
              new RegisterReferralCodeToContractorInReferralCodesServiceDto({
                contractorService: this.contractorsService,
                contractorUUID: contractor.uuid,
                referralCodeUUID: referralCodeEntity.uuid,
                referralCodesRegisterContractorService:
                  this.referralCodesRegisterContractorService,
              }),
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
          /**
           * create tong place permission
           */
          // requester의 현장 오너 권한 생성 및 승인
          const tongPlaceOwnerTongPlacePermissionParams =
            new CreateTongPlacePermissionDto({
              state: body.allowState,
              role: USER_TYPE.OWNER,
              userUUID: createTongPlaceTransaction.requesterUUID,
              providerUUID: reviewerUUID,
              tongPlaceUUID: tongPlace.uuid,
            });
          await this.permissionsService.tongPlacePermissionAndPermissionProfile(
            tongPlaceOwnerTongPlacePermissionParams,
            new CreateTongPlacePermissionProfileDto({
              ...tongPlaceOwnerTongPlacePermissionParams,
              affiliation: contractor.name,
              contractorUUID: contractor.uuid,
              partnerCompanyUUID: null,
            }),
            queryRunner,
          );
          // requester가 시공사 오너가 아니라면 시공사 오너의 CO_OWNER권한 생성 및 승인
          if (
            contractor.ownerUUID !== createTongPlaceTransaction.requesterUUID
          ) {
            const contractorOwnerTongPlacePermissionParams =
              new CreateTongPlacePermissionDto({
                state: body.allowState,
                role: USER_TYPE.CO_OWNER,
                userUUID: contractor.ownerUUID,
                providerUUID: reviewerUUID,
                tongPlaceUUID: tongPlace.uuid,
              });
            await this.permissionsService.tongPlacePermissionAndPermissionProfile(
              contractorOwnerTongPlacePermissionParams,
              new CreateTongPlacePermissionProfileDto({
                ...contractorOwnerTongPlacePermissionParams,
                affiliation: contractor.name,
                contractorUUID: contractor.uuid,
                partnerCompanyUUID: null,
              }),
              queryRunner,
            );
          }
          // 승인자가 시공사 오너도 아니고 requester도 아니면 현장 CO_OWNER권한 생성 및 승인
          if (
            reviewerUUID !== createTongPlaceTransaction.requesterUUID &&
            reviewerUUID !== contractor.ownerUUID
          ) {
            const reviewerTongPlacePermissionParams =
              new CreateTongPlacePermissionDto({
                state: body.allowState,
                role: USER_TYPE.CO_OWNER,
                userUUID: reviewerUUID,
                providerUUID: reviewerUUID,
                tongPlaceUUID: tongPlace.uuid,
              });
            await this.permissionsService.tongPlacePermissionAndPermissionProfile(
              reviewerTongPlacePermissionParams,
              new CreateTongPlacePermissionProfileDto({
                ...reviewerTongPlacePermissionParams,
                affiliation: contractor.name,
                contractorUUID: contractor.uuid,
                partnerCompanyUUID: null,
              }),
              queryRunner,
            );
          }

          /**
           * add contractor to tongPlace
           */
          const addContractorToTongPlaceParams =
            new AddContractorToTongPlaceDto();
          addContractorToTongPlaceParams.tongPlace = tongPlace;
          addContractorToTongPlaceParams.contractor = contractor;
          await this.tongPlacesService.addContractorToTongPlace(
            addContractorToTongPlaceParams,
            queryRunner,
          );
          return {
            contractor,
            tongPlace: stateSetTongPlace,
          };
        } else {
          return { contractor, tongPlace: null };
        }
      },
      getSerializedErrorHandler(this.logger),
    );
    if (result.tongPlace) {
      /**
       * 현장 초기화작업
       */
      const tongPlaceInitJobOptions = generateTongPlaceInitializationOption(
        result.tongPlace,
        InitializationTypeEnum.JobTitle,
      );
      await this.initializationQueue.add(
        tongPlaceInitJobOptions.jobName,
        tongPlaceInitJobOptions.jobData,
        tongPlaceInitJobOptions.jobOptions,
      );

      /**
       * 현장 공사기간 queue
       */
      if (result.tongPlace) {
        // 등록된 job이 있다면 삭제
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
    }

    return result;
  }

  @ApiOperation({
    summary: `로그인 한 유저의 현장 생성 요청 리스트 조회 API`,
    description: `로그인 한 유저의 현장 생성 요청 리스트 조회 API`,
  })
  @ApiOkResponse({
    description: `조회된 현장 생성 요청.`,
    type: [SearchUserCreateTongPlaceTransactionsSuccessResponse],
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Get('/user/search')
  async searchUserCreateTongPlaceTransactions(@Req() req: Request) {
    const userUUID = req.decodedToken.user.user.uuid;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const result =
          await this.createTongPlacesTransactionService.findCreateTongPlaceTransaction(
            new FindCreateTongPlaceTransactionDto({
              requesterUUID: userUUID,
            }),
            queryRunner,
          );
        if (result.length) {
          const contractorList = await Promise.all(
            Array.from({ length: result.length }, (k, v) => {
              const findContractorParams = new FindContractorDto();
              findContractorParams.contractorUUID = result[v].contractorUUID;
              return this.contractorsService.findContractorWithOwnerProfile(
                findContractorParams,
              );
            }),
          );
          result.forEach((item, idx) => {
            Object.assign(item, { contractor: contractorList[idx] });
          });
        }
        return result;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `App용 현장 생성 요청 리스트 조회 API. (24.08.23)사용 여부 추후에 결정함`,
    description: `App용 현장 생성 요청 리스트 조회 API.${lineBreakFromMD}
    /v1/tong-places/search-with-contractor/ 에서 쿼리 파라미터만 추가하면 해결되는 문제라 원래 API 사용하기로 함. 따라서 사용 여부는 추후에 결정하기로`,
    deprecated: true,
  })
  @ApiOkResponse({
    description: `조회된 현장 생성 요청 및 총 카운트.`,
    type: SearchCreateTongPlaceTransactionsSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @ApiQuery({
    type: () => SearchCreateTongPlaceTransactionQueryDto,
  })
  @Get('/app/search')
  async searchAppCreateTongPlaceTransactions(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: SearchCreateTongPlaceTransactionQueryDto,
  ) {
    if (query.state) {
      query.state = Array.isArray(query.state) ? query.state : [query.state];
    }
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const result =
          await this.createTongPlacesTransactionService.searchCreateTongPlaceTransactions(
            query,
            queryRunner,
          );
        if (result.createTongPlaceTransactions.length) {
          const requesterUUIDList = result.createTongPlaceTransactions.map(
            (item) => item.requesterUUID,
          );
          const requesterProfiles = await Promise.all(
            Array.from({ length: requesterUUIDList.length }, (k, v) => {
              return this.profilesService.findProfile(requesterUUIDList[v]);
            }),
          );
          result.createTongPlaceTransactions.forEach((item, idx) => {
            delete requesterProfiles[idx].owner;
            Object.assign(item, { requesterProfile: requesterProfiles[idx] });
          });
        }
        return result;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary:
      'create tong place transaction Private File Resource 접근 토큰 발급(Cognito token) API. (사용자 Bearer authorization)',
    description: `create tong place transaction Private File Resource 접근 토큰 발급(Cognito token). (사용자 Bearer authorization)`,
  })
  @ApiCreatedResponse({
    description: '발급 성공. create tong place transaction의 Cognito token.',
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
  async getCognitoTokenForContractorFromBackOffice(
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
        [cognitoDevProviderName]: `${query.uuid}/${CREATE_TONG_PLACE_TRANSACTION_PREFIX}`, // different value for each user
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
