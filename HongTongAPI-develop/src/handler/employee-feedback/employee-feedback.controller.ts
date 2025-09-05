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
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { EmployeeFeedbackService } from './employee-feedback.service';
import {
  CreateEmployeeFeedbackBodyDto,
  CreateEmployeeFeedbackDto,
  CreateEmployeeFeedBackParamDto,
} from './dto/create-employee-feedback.dto';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiConsumes,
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
import { Request } from 'express';
import { USER_TYPE } from '../users/enum/user-type.enum';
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
import { Roles } from '../../decorators/roles.decorator';
import { RoleGuardDTOFactory } from '../../guard/dto/role-guard.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { FILE_KEY_IMAGES } from '../../constants/FileMimeConstants';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { RoleGuard } from '../../guard/RoleGuard';
import { EMPLOYEE_FEEDBACK_IMAGES_LENGTH_CONSTANT } from '../../constants/VarcharConstants';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import { TONG_PLACE_PREFIX } from '../../aws/multerStorageService/constants/prefix-constant';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ConfigService } from '@nestjs/config';
import { RemoLogger } from '../../logger/RemoLogger';
import {
  CreateEmployeeFeedbackSuccessResponse,
  EmployeeFeedbackBaseResponse,
} from './responses/create-employee-feedback.success.response';
import { PermissionsService } from '../permissions/permissions.service';
import {
  FindMyContractorPermissionProfileDto,
  FindMyContractorPermissionProfileParamsDto,
  FindMyPartnerCompanyPermissionProfileDto,
  FindMyPartnerCompanyPermissionProfileParamsDto,
  FindMyTongPlacePermissionProfileDto,
  FindMyTongPlacePermissionProfileParamsDto,
} from '../permissions/dto/find-my-permission.dto';
import { ContractorPermissionProfileDefaultSuccessResponse } from '../contractor-permission-profiles/responses/contractor-permission-profile.success.response';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PartnerCompanyPermissionProfileDefaultSuccessResponse } from '../partner-company-permission-profiles/responses/partner-company-permission-profile.success.response';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { TongPlacePermissionProfileDefaultSuccessResponse } from '../tong-place-permission-profiles/responses/tong-place-permission-profile.success.response';
import {
  FindEmployeeFeedbackDto,
  FindEmployeeFeedbackParamDto,
  FindEmployeeFeedbackQueryDto,
  FindOneForDetailEmployeeFeedbackDto,
  FindOneForDetailEmployeeFeedbackParamsDto,
} from './dto/find-employee-feedback.dto';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { CustomValidationPipe } from '../../validation-pipe/validation-pipe';
import { FindEmployeeFeedbackListResponse } from './responses/find-employee-feedback.success.response';
import { EmployeeFeedback } from './entities/employee-feedback.entity';
import { PermissionProfileAndAttendanceInfoTypeEnum } from '../documents/schemas/review-item.schema';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { instanceToPlain } from 'class-transformer';
import { FilesService } from '../files/files.service';
import { CreateFileDto } from '../files/dto/create-file.dto';
import { FILE_ENUM } from '../files/enum/file.enum';
import { isArray } from 'class-validator';
import {
  ToggleEmployeeFeedBackPublicStateParamsDto,
  UpdateAfterEmployeeFeedBackInformationBodyDto,
  UpdateAfterEmployeeFeedBackInformationDto,
  UpdateBeforeEmployeeFeedBackInformationBodyDto,
  UpdateBeforeEmployeeFeedBackInformationDto,
  UpdateEmployeeFeedBackInformationParamsDto,
} from './dto/update-employee-feedback.dto';
import { FindFileDto } from '../files/dto/find-file.dto';
import {
  DeleteEmployeeFeedbackDto,
  DeleteEmployeeFeedbackParamsDto,
} from './dto/delete-employee-feedback.dto';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { HongTongPermissionProfileEntity } from '../../base/hongTongBaseEntity';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/employee-feedback'])
@Controller({ version: '1', path: RESOURCE_ENUM['/employee-feedback'] })
export class EmployeeFeedbackController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    private readonly employeeFeedbackService: EmployeeFeedbackService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly permissionsService: PermissionsService,
    private readonly filesService: FilesService,
    private readonly logger: RemoLogger,
  ) {}
  @ApiOperation({
    summary: `종사자 의견청취 작성(처리전, 처리후) API.`,
    description: `종사자 의견청취 작성(처리전, 처리후) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER}, ${USER_TYPE.COMMON_MEMBER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성된 종사자 의견청취.`,
    type: CreateEmployeeFeedbackSuccessResponse,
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
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: FILE_KEY_IMAGES,
        maxCount: EMPLOYEE_FEEDBACK_IMAGES_LENGTH_CONSTANT,
      },
    ]),
  )
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post('/tong-places/:tongPlaceUUID/feed-back')
  async create(
    @Param() params: CreateEmployeeFeedBackParamDto,
    @Body(new CustomValidationPipe()) body: CreateEmployeeFeedbackBodyDto,
    @UploadedFiles()
    files: {
      images?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new CreateEmployeeFeedbackDto({
      authorUUID: requester.uuid,
      ...params,
      ...body,
    });
    const createImagesParams = [];
    if (files.images && files.images.length) {
      paramsDto.images = await Promise.all(
        files.images.map((file) => {
          return this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file,
              prefix: TONG_PLACE_PREFIX,
              resourceUUID: params.tongPlaceUUID,
            }),
          );
        }),
      );
      files.images.forEach((file, index) => {
        const createFileDto = new CreateFileDto({
          name: file.filename,
          type: FILE_ENUM.TONG_PLACE_FILE,
          url: paramsDto.images[index],
          userUUID: requester.uuid,
        });
        createImagesParams.push(createFileDto);
      });
    }
    const {
      feedBack,
      contractorPermissionProfileUUIDMap,
      partnerCompanyPermissionProfileUUIDMap,
      tongPlacePermissionProfileUUIDMap,
      contractorPermissionProfiles,
      partnerCompanyPermissionProfiles,
      tongPlacePermissionProfiles,
    } = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const feedBack = await this.employeeFeedbackService.create(
          paramsDto,
          queryRunner,
        );
        const createdFiles = await Promise.all(
          createImagesParams.map((fileParam) =>
            this.filesService.createFile(fileParam, queryRunner),
          ),
        );
        const files = await this.filesService.setEmployFeedBack(
          feedBack,
          createdFiles,
          queryRunner,
        );
        feedBack.images = isArray(files) ? files : [files];
        const contractorPermissionProfileUUIDMap = {};
        const partnerCompanyPermissionProfileUUIDMap = {};
        const tongPlacePermissionProfileUUIDMap = {};
        this.setPermissionProfileUUIDListForFind(
          feedBack,
          contractorPermissionProfileUUIDMap,
          partnerCompanyPermissionProfileUUIDMap,
          tongPlacePermissionProfileUUIDMap,
        );
        if (feedBack.beforeFeedBack) {
          this.setPermissionProfileUUIDListForFind(
            feedBack.beforeFeedBack,
            contractorPermissionProfileUUIDMap,
            partnerCompanyPermissionProfileUUIDMap,
            tongPlacePermissionProfileUUIDMap,
          );
        }
        if (feedBack.afterFeedBack) {
          this.setPermissionProfileUUIDListForFind(
            feedBack.afterFeedBack,
            contractorPermissionProfileUUIDMap,
            partnerCompanyPermissionProfileUUIDMap,
            tongPlacePermissionProfileUUIDMap,
          );
        }
        const [
          contractorPermissionProfiles,
          partnerCompanyPermissionProfiles,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          this.permissionsService.findContractorPermissionProfilesByPermissionProfileUUIDList(
            Object.keys(contractorPermissionProfileUUIDMap),
          ),
          this.permissionsService.findPartnerCompanyPermissionProfilesByPermissionProfileUUIDList(
            Object.keys(partnerCompanyPermissionProfileUUIDMap),
          ),
          this.permissionsService.findTongPlacePermissionProfilesByPermissionProfileUUIDList(
            Object.keys(tongPlacePermissionProfileUUIDMap),
          ),
        ]);
        return {
          feedBack,
          contractorPermissionProfileUUIDMap,
          partnerCompanyPermissionProfileUUIDMap,
          tongPlacePermissionProfileUUIDMap,
          contractorPermissionProfiles,
          partnerCompanyPermissionProfiles,
          tongPlacePermissionProfiles,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    contractorPermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        contractorPermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );
    partnerCompanyPermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        partnerCompanyPermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );
    tongPlacePermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        tongPlacePermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );

    const mergedEmployeeFeedBack =
      this.mergePermissionProfileToEmployeeFeedback(
        feedBack,
        contractorPermissionProfileUUIDMap,
        partnerCompanyPermissionProfileUUIDMap,
        tongPlacePermissionProfileUUIDMap,
      );
    const before = this.mergePermissionProfileToEmployeeFeedback(
      mergedEmployeeFeedBack.beforeFeedBack,
      contractorPermissionProfileUUIDMap,
      partnerCompanyPermissionProfileUUIDMap,
      tongPlacePermissionProfileUUIDMap,
    );
    const after = this.mergePermissionProfileToEmployeeFeedback(
      mergedEmployeeFeedBack.afterFeedBack,
      contractorPermissionProfileUUIDMap,
      partnerCompanyPermissionProfileUUIDMap,
      tongPlacePermissionProfileUUIDMap,
    );
    mergedEmployeeFeedBack.beforeFeedBack = before;
    mergedEmployeeFeedBack.afterFeedBack = after;

    return mergedEmployeeFeedBack;
  }
  @ApiOperation({
    summary: `종사자 의견청취 공개 상태 수정(토글) API.`,
    description: `종사자 의견청취 공개 상태 수정(토글) API. 현장의 시공사 관리자들만 가능.${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `변경된 상태.`,
    type: CreateEmployeeFeedbackSuccessResponse,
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
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Patch(
    '/tong-places/:tongPlaceUUID/feed-back/:employeeFeedBackUUID/is-public',
  )
  async togglePublicState(
    @Param() params: ToggleEmployeeFeedBackPublicStateParamsDto,
  ) {
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.employeeFeedbackService.togglePublicState(
          params,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `공개된 현장의 종사자 의견청취 단건 상세 조회 API.`,
    description: `공개된 현장의 종사자 의견청취 단건 상세조회. 본인이 작성한것은 상태와 상관 없이 조회가능.${lineBreakFromMD}
    ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 현장의 공개된 종사자 의견청취 와 공개 비공개 상관없는 본인 작성 리스트`,
    type: FindEmployeeFeedbackListResponse,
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
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get(
    `/tong-places/:tongPlaceUUID/feed-back/public/list/:employeeFeedBackUUID`,
  )
  async findOnePublicDetail(
    @Param() params: FindOneForDetailEmployeeFeedbackParamsDto,
    @Req()
    req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new FindOneForDetailEmployeeFeedbackDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.employeeFeedBackUUID = params.employeeFeedBackUUID;
    paramsDto.userUUID = requester.uuid;

    const {
      feedBack,
      contractorPermissionProfileUUIDMap,
      partnerCompanyPermissionProfileUUIDMap,
      tongPlacePermissionProfileUUIDMap,
      contractorPermissionProfiles,
      partnerCompanyPermissionProfiles,
      tongPlacePermissionProfiles,
    } = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const feedBack =
          await this.employeeFeedbackService.findOnePublicForDetail(
            paramsDto,
            queryRunner,
          );
        const contractorPermissionProfileUUIDMap = {};
        const partnerCompanyPermissionProfileUUIDMap = {};
        const tongPlacePermissionProfileUUIDMap = {};
        this.setPermissionProfileUUIDListForFind(
          feedBack,
          contractorPermissionProfileUUIDMap,
          partnerCompanyPermissionProfileUUIDMap,
          tongPlacePermissionProfileUUIDMap,
        );
        if (feedBack.beforeFeedBack) {
          this.setPermissionProfileUUIDListForFind(
            feedBack.beforeFeedBack,
            contractorPermissionProfileUUIDMap,
            partnerCompanyPermissionProfileUUIDMap,
            tongPlacePermissionProfileUUIDMap,
          );
        }
        if (feedBack.afterFeedBack) {
          this.setPermissionProfileUUIDListForFind(
            feedBack.afterFeedBack,
            contractorPermissionProfileUUIDMap,
            partnerCompanyPermissionProfileUUIDMap,
            tongPlacePermissionProfileUUIDMap,
          );
        }
        const [
          contractorPermissionProfiles,
          partnerCompanyPermissionProfiles,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          this.permissionsService.findContractorPermissionProfilesByPermissionProfileUUIDList(
            Object.keys(contractorPermissionProfileUUIDMap),
          ),
          this.permissionsService.findPartnerCompanyPermissionProfilesByPermissionProfileUUIDList(
            Object.keys(partnerCompanyPermissionProfileUUIDMap),
          ),
          this.permissionsService.findTongPlacePermissionProfilesByPermissionProfileUUIDList(
            Object.keys(tongPlacePermissionProfileUUIDMap),
          ),
        ]);
        return {
          feedBack,
          contractorPermissionProfileUUIDMap,
          partnerCompanyPermissionProfileUUIDMap,
          tongPlacePermissionProfileUUIDMap,
          contractorPermissionProfiles,
          partnerCompanyPermissionProfiles,
          tongPlacePermissionProfiles,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    contractorPermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        contractorPermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );
    partnerCompanyPermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        partnerCompanyPermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );
    tongPlacePermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        tongPlacePermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );

    const mergedEmployeeFeedBack =
      this.mergePermissionProfileToEmployeeFeedback(
        feedBack,
        contractorPermissionProfileUUIDMap,
        partnerCompanyPermissionProfileUUIDMap,
        tongPlacePermissionProfileUUIDMap,
      );
    const before = this.mergePermissionProfileToEmployeeFeedback(
      mergedEmployeeFeedBack.beforeFeedBack,
      contractorPermissionProfileUUIDMap,
      partnerCompanyPermissionProfileUUIDMap,
      tongPlacePermissionProfileUUIDMap,
    );
    const after = this.mergePermissionProfileToEmployeeFeedback(
      mergedEmployeeFeedBack.afterFeedBack,
      contractorPermissionProfileUUIDMap,
      partnerCompanyPermissionProfileUUIDMap,
      tongPlacePermissionProfileUUIDMap,
    );
    mergedEmployeeFeedBack.beforeFeedBack = before;
    mergedEmployeeFeedBack.afterFeedBack = after;

    return mergedEmployeeFeedBack;
  }
  @ApiOperation({
    summary: `공개된 현장의 종사자 의견청취 단건 상세 조회 API.`,
    description: `공개된 현장의 종사자 의견청취 단건 상세조회. 본인이 작성한것은 상태와 상관 없이 조회가능.${lineBreakFromMD}
    시공사의 ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 현장의 공개된 종사자 의견청취 와 공개 비공개 상관없는 본인 작성 리스트`,
    type: FindEmployeeFeedbackListResponse,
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
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get(`/tong-places/:tongPlaceUUID/feed-back/all/list/:employeeFeedBackUUID`)
  async findOneDetailForContractorManager(
    @Param() params: FindOneForDetailEmployeeFeedbackParamsDto,
    @Req()
    req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new FindOneForDetailEmployeeFeedbackDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.employeeFeedBackUUID = params.employeeFeedBackUUID;
    paramsDto.userUUID = requester.uuid;

    const {
      feedBack,
      contractorPermissionProfileUUIDMap,
      partnerCompanyPermissionProfileUUIDMap,
      tongPlacePermissionProfileUUIDMap,
      contractorPermissionProfiles,
      partnerCompanyPermissionProfiles,
      tongPlacePermissionProfiles,
    } = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const feedBack =
          await this.employeeFeedbackService.findOneAllForDetailForContractorManager(
            paramsDto,
            queryRunner,
          );
        const contractorPermissionProfileUUIDMap = {};
        const partnerCompanyPermissionProfileUUIDMap = {};
        const tongPlacePermissionProfileUUIDMap = {};
        this.setPermissionProfileUUIDListForFind(
          feedBack,
          contractorPermissionProfileUUIDMap,
          partnerCompanyPermissionProfileUUIDMap,
          tongPlacePermissionProfileUUIDMap,
        );
        if (feedBack.beforeFeedBack) {
          this.setPermissionProfileUUIDListForFind(
            feedBack.beforeFeedBack,
            contractorPermissionProfileUUIDMap,
            partnerCompanyPermissionProfileUUIDMap,
            tongPlacePermissionProfileUUIDMap,
          );
        }
        if (feedBack.afterFeedBack) {
          this.setPermissionProfileUUIDListForFind(
            feedBack.afterFeedBack,
            contractorPermissionProfileUUIDMap,
            partnerCompanyPermissionProfileUUIDMap,
            tongPlacePermissionProfileUUIDMap,
          );
        }
        const [
          contractorPermissionProfiles,
          partnerCompanyPermissionProfiles,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          this.permissionsService.findContractorPermissionProfilesByPermissionProfileUUIDList(
            Object.keys(contractorPermissionProfileUUIDMap),
          ),
          this.permissionsService.findPartnerCompanyPermissionProfilesByPermissionProfileUUIDList(
            Object.keys(partnerCompanyPermissionProfileUUIDMap),
          ),
          this.permissionsService.findTongPlacePermissionProfilesByPermissionProfileUUIDList(
            Object.keys(tongPlacePermissionProfileUUIDMap),
          ),
        ]);
        return {
          feedBack,
          contractorPermissionProfileUUIDMap,
          partnerCompanyPermissionProfileUUIDMap,
          tongPlacePermissionProfileUUIDMap,
          contractorPermissionProfiles,
          partnerCompanyPermissionProfiles,
          tongPlacePermissionProfiles,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    contractorPermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        contractorPermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );
    partnerCompanyPermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        partnerCompanyPermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );
    tongPlacePermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        tongPlacePermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );

    const mergedEmployeeFeedBack =
      this.mergePermissionProfileToEmployeeFeedback(
        feedBack,
        contractorPermissionProfileUUIDMap,
        partnerCompanyPermissionProfileUUIDMap,
        tongPlacePermissionProfileUUIDMap,
      );
    const before = this.mergePermissionProfileToEmployeeFeedback(
      mergedEmployeeFeedBack.beforeFeedBack,
      contractorPermissionProfileUUIDMap,
      partnerCompanyPermissionProfileUUIDMap,
      tongPlacePermissionProfileUUIDMap,
    );
    const after = this.mergePermissionProfileToEmployeeFeedback(
      mergedEmployeeFeedBack.afterFeedBack,
      contractorPermissionProfileUUIDMap,
      partnerCompanyPermissionProfileUUIDMap,
      tongPlacePermissionProfileUUIDMap,
    );
    mergedEmployeeFeedBack.beforeFeedBack = before;
    mergedEmployeeFeedBack.afterFeedBack = after;

    return mergedEmployeeFeedBack;
  }

  @ApiOperation({
    summary: `종사자 의견청취(처리전 의견청취) 수정 API.`,
    description: `종사자 의견청취(처리전 의견청취) 수정 API. 현장의 시공사 관리자들만 가능.${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `변경된 종사자 의견청취(처리전 의견청취).`,
    type: CreateEmployeeFeedbackSuccessResponse,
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
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: FILE_KEY_IMAGES,
        maxCount: EMPLOYEE_FEEDBACK_IMAGES_LENGTH_CONSTANT,
      },
    ]),
  )
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Patch(
    '/tong-places/:tongPlaceUUID/feed-back/before/:employeeFeedBackUUID/infos',
  )
  async updateBeforeEmployeeFeedBackInformation(
    @Param() params: UpdateEmployeeFeedBackInformationParamsDto,
    @Body() body: UpdateBeforeEmployeeFeedBackInformationBodyDto,
    @UploadedFiles()
    files: {
      images?: Express.Multer.File[];
    },
    @Req()
    req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new UpdateBeforeEmployeeFeedBackInformationDto();
    paramsDto.employeeFeedBackUUID = params.employeeFeedBackUUID;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    if (body.content) paramsDto.content = body.content;
    if (body.place) paramsDto.place = body.place;
    if (body.isProcessing !== undefined)
      paramsDto.isProcessing = body.isProcessing;

    const createImagesParams = [];
    if (files.images && files.images.length) {
      const images = await Promise.all(
        files.images.map((file) => {
          return this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file,
              prefix: TONG_PLACE_PREFIX,
              resourceUUID: params.tongPlaceUUID,
            }),
          );
        }),
      );
      files.images.forEach((file, index) => {
        const createFileDto = new CreateFileDto({
          name: file.filename,
          type: FILE_ENUM.TONG_PLACE_FILE,
          url: images[index],
          userUUID: requester.uuid,
        });
        createImagesParams.push(createFileDto);
      });
    }
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const modifiedFeedBack =
          await this.employeeFeedbackService.updateEmployeeFeedbackInformation(
            paramsDto,
            queryRunner,
          );
        const createdFiles = await Promise.all(
          createImagesParams.map((fileParam) =>
            this.filesService.createFile(fileParam, queryRunner),
          ),
        );
        const files = await this.filesService.setEmployFeedBack(
          modifiedFeedBack,
          createdFiles,
          queryRunner,
        );
        if (isArray(files)) {
          modifiedFeedBack.images = modifiedFeedBack.images.concat(...files);
        } else {
          modifiedFeedBack.images = modifiedFeedBack.images.concat(files);
        }
        if (body.removeImageFileUUIDList) {
          await Promise.all(
            body.removeImageFileUUIDList.map((fileUUID) =>
              this.filesService.removePrivateFile(
                new FindFileDto({ fileUUID, type: FILE_ENUM.TONG_PLACE_FILE }),
              ),
            ),
          );
          modifiedFeedBack.images = modifiedFeedBack.images.filter((image) =>
            body.removeImageFileUUIDList.includes(image.uuid),
          );
        }
        if (modifiedFeedBack.images.length > 3)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} images length limit exceeded`,
          });
        return modifiedFeedBack;
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `종사자 의견청취(처리후 의견청취) 수정 API.`,
    description: `종사자 의견청취(처리후 의견청취) 수정 API. 현장의 시공사 관리자들만 가능.${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `변경된 종사자 의견청취(처리후 의견청취).`,
    type: CreateEmployeeFeedbackSuccessResponse,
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
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: FILE_KEY_IMAGES,
        maxCount: EMPLOYEE_FEEDBACK_IMAGES_LENGTH_CONSTANT,
      },
    ]),
  )
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Patch(
    '/tong-places/:tongPlaceUUID/feed-back/after/:employeeFeedBackUUID/infos',
  )
  async updateAfterEmployeeFeedBackInformation(
    @Param() params: UpdateEmployeeFeedBackInformationParamsDto,
    @Body() body: UpdateAfterEmployeeFeedBackInformationBodyDto,
    @UploadedFiles()
    files: {
      images?: Express.Multer.File[];
    },
    @Req()
    req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new UpdateAfterEmployeeFeedBackInformationDto();
    paramsDto.employeeFeedBackUUID = params.employeeFeedBackUUID;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    if (body.content) paramsDto.content = body.content;
    if (body.place) paramsDto.place = body.place;
    if (body.riskType !== undefined) paramsDto.riskType = body.riskType;
    if (body.isProcessing !== undefined)
      paramsDto.isProcessing = body.isProcessing;
    const createImagesParams = [];
    if (files.images && files.images.length) {
      const images = await Promise.all(
        files.images.map((file) => {
          return this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file,
              prefix: TONG_PLACE_PREFIX,
              resourceUUID: params.tongPlaceUUID,
            }),
          );
        }),
      );
      files.images.forEach((file, index) => {
        const createFileDto = new CreateFileDto({
          name: file.filename,
          type: FILE_ENUM.TONG_PLACE_FILE,
          url: images[index],
          userUUID: requester.uuid,
        });
        createImagesParams.push(createFileDto);
      });
    }
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const modifiedFeedBack =
          await this.employeeFeedbackService.updateEmployeeFeedbackInformation(
            paramsDto,
            queryRunner,
          );
        const createdFiles = await Promise.all(
          createImagesParams.map((fileParam) =>
            this.filesService.createFile(fileParam, queryRunner),
          ),
        );
        const files = await this.filesService.setEmployFeedBack(
          modifiedFeedBack,
          createdFiles,
          queryRunner,
        );
        if (isArray(files)) {
          modifiedFeedBack.images = modifiedFeedBack.images.concat(...files);
        } else {
          modifiedFeedBack.images = modifiedFeedBack.images.concat(files);
        }
        if (body.removeImageFileUUIDList) {
          await Promise.all(
            body.removeImageFileUUIDList.map((fileUUID) =>
              this.filesService.removePrivateFile(
                new FindFileDto({ fileUUID, type: FILE_ENUM.TONG_PLACE_FILE }),
              ),
            ),
          );
          modifiedFeedBack.images = modifiedFeedBack.images.filter((image) =>
            body.removeImageFileUUIDList.includes(image.uuid),
          );
        }
        if (modifiedFeedBack.images.length > 3)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} images length limit exceeded`,
          });
        return modifiedFeedBack;
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `현장의 종사자 의견청취 리스트 조회 API.`,
    description: `공개된 현장의 종사자 의견청취와 공개 비공개 상관없는 본인 작성 리스트 조회. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 현장의 공개된 종사자 의견청취 와 공개 비공개 상관없는 본인 작성 리스트`,
    type: FindEmployeeFeedbackListResponse,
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
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get(`/tong-places/:tongPlaceUUID/feed-back/public/list`)
  async findPublicEmployeeFeedBackWithMine(
    @Param() params: FindEmployeeFeedbackParamDto,
    @Query() query: FindEmployeeFeedbackQueryDto,
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new FindEmployeeFeedbackDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.isPublic = true;
    paramsDto.userUUID = requester.uuid;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    const {
      list,
      totalCount,
      contractorPermissionProfileUUIDMap,
      partnerCompanyPermissionProfileUUIDMap,
      tongPlacePermissionProfileUUIDMap,
      contractorPermissionProfiles,
      partnerCompanyPermissionProfiles,
      tongPlacePermissionProfiles,
    } = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const { list, totalCount } = await this.employeeFeedbackService.findAll(
          paramsDto,
          queryRunner,
        );
        const contractorPermissionProfileUUIDMap = {};
        const partnerCompanyPermissionProfileUUIDMap = {};
        const tongPlacePermissionProfileUUIDMap = {};
        list.forEach((employeeFeedBack: EmployeeFeedback) => {
          this.setPermissionProfileUUIDListForFind(
            employeeFeedBack,
            contractorPermissionProfileUUIDMap,
            partnerCompanyPermissionProfileUUIDMap,
            tongPlacePermissionProfileUUIDMap,
          );
          if (employeeFeedBack.beforeFeedBack) {
            this.setPermissionProfileUUIDListForFind(
              employeeFeedBack.beforeFeedBack,
              contractorPermissionProfileUUIDMap,
              partnerCompanyPermissionProfileUUIDMap,
              tongPlacePermissionProfileUUIDMap,
            );
          }
          if (employeeFeedBack.afterFeedBack) {
            this.setPermissionProfileUUIDListForFind(
              employeeFeedBack.afterFeedBack,
              contractorPermissionProfileUUIDMap,
              partnerCompanyPermissionProfileUUIDMap,
              tongPlacePermissionProfileUUIDMap,
            );
          }
        });
        const [
          contractorPermissionProfiles,
          partnerCompanyPermissionProfiles,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          this.permissionsService.findContractorPermissionProfilesByPermissionProfileUUIDList(
            Object.keys(contractorPermissionProfileUUIDMap),
          ),
          this.permissionsService.findPartnerCompanyPermissionProfilesByPermissionProfileUUIDList(
            Object.keys(partnerCompanyPermissionProfileUUIDMap),
          ),
          this.permissionsService.findTongPlacePermissionProfilesByPermissionProfileUUIDList(
            Object.keys(tongPlacePermissionProfileUUIDMap),
          ),
        ]);
        return {
          list,
          totalCount,
          contractorPermissionProfileUUIDMap,
          partnerCompanyPermissionProfileUUIDMap,
          tongPlacePermissionProfileUUIDMap,
          contractorPermissionProfiles,
          partnerCompanyPermissionProfiles,
          tongPlacePermissionProfiles,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    contractorPermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        contractorPermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );
    partnerCompanyPermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        partnerCompanyPermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );
    tongPlacePermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        tongPlacePermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );
    const mergedList = list.map((employeeFeedBack: EmployeeFeedback) => {
      const mergedEmployeeFeedBack =
        this.mergePermissionProfileToEmployeeFeedback(
          employeeFeedBack,
          contractorPermissionProfileUUIDMap,
          partnerCompanyPermissionProfileUUIDMap,
          tongPlacePermissionProfileUUIDMap,
        );
      const before = this.mergePermissionProfileToEmployeeFeedback(
        mergedEmployeeFeedBack.beforeFeedBack,
        contractorPermissionProfileUUIDMap,
        partnerCompanyPermissionProfileUUIDMap,
        tongPlacePermissionProfileUUIDMap,
      );
      const after = this.mergePermissionProfileToEmployeeFeedback(
        mergedEmployeeFeedBack.afterFeedBack,
        contractorPermissionProfileUUIDMap,
        partnerCompanyPermissionProfileUUIDMap,
        tongPlacePermissionProfileUUIDMap,
      );
      mergedEmployeeFeedBack.beforeFeedBack = before;
      mergedEmployeeFeedBack.afterFeedBack = after;
      return mergedEmployeeFeedBack;
    });

    return { list: mergedList, totalCount };
  }

  @ApiOperation({
    summary: `현장의 종사자 의견청취 리스트 조회 API.`,
    description: `공개된 현장의 종사자 의견청취와 공개 비공개 상관없는 본인 작성 리스트 조회. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 현장의 공개된 종사자 의견청취 와 공개 비공개 상관없는 본인 작성 리스트`,
    type: FindEmployeeFeedbackListResponse,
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
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get(`/tong-places/:tongPlaceUUID/feed-back/all/list`)
  async findAllEmployeeFeedBackWithMine(
    @Param() params: FindEmployeeFeedbackParamDto,
    @Query() query: FindEmployeeFeedbackQueryDto,
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new FindEmployeeFeedbackDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.isPublic = false;
    paramsDto.userUUID = requester.uuid;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    const {
      list,
      totalCount,
      contractorPermissionProfileUUIDMap,
      partnerCompanyPermissionProfileUUIDMap,
      tongPlacePermissionProfileUUIDMap,
      contractorPermissionProfiles,
      partnerCompanyPermissionProfiles,
      tongPlacePermissionProfiles,
    } = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const { list, totalCount } = await this.employeeFeedbackService.findAll(
          paramsDto,
          queryRunner,
        );
        const contractorPermissionProfileUUIDMap = {};
        const partnerCompanyPermissionProfileUUIDMap = {};
        const tongPlacePermissionProfileUUIDMap = {};
        list.forEach((employeeFeedBack: EmployeeFeedback) => {
          this.setPermissionProfileUUIDListForFind(
            employeeFeedBack,
            contractorPermissionProfileUUIDMap,
            partnerCompanyPermissionProfileUUIDMap,
            tongPlacePermissionProfileUUIDMap,
          );
          if (employeeFeedBack.beforeFeedBack) {
            this.setPermissionProfileUUIDListForFind(
              employeeFeedBack.beforeFeedBack,
              contractorPermissionProfileUUIDMap,
              partnerCompanyPermissionProfileUUIDMap,
              tongPlacePermissionProfileUUIDMap,
            );
          }
          if (employeeFeedBack.afterFeedBack) {
            this.setPermissionProfileUUIDListForFind(
              employeeFeedBack.afterFeedBack,
              contractorPermissionProfileUUIDMap,
              partnerCompanyPermissionProfileUUIDMap,
              tongPlacePermissionProfileUUIDMap,
            );
          }
        });
        const [
          contractorPermissionProfiles,
          partnerCompanyPermissionProfiles,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          this.permissionsService.findContractorPermissionProfilesByPermissionProfileUUIDList(
            Object.keys(contractorPermissionProfileUUIDMap),
          ),
          this.permissionsService.findPartnerCompanyPermissionProfilesByPermissionProfileUUIDList(
            Object.keys(partnerCompanyPermissionProfileUUIDMap),
          ),
          this.permissionsService.findTongPlacePermissionProfilesByPermissionProfileUUIDList(
            Object.keys(tongPlacePermissionProfileUUIDMap),
          ),
        ]);
        return {
          list,
          totalCount,
          contractorPermissionProfileUUIDMap,
          partnerCompanyPermissionProfileUUIDMap,
          tongPlacePermissionProfileUUIDMap,
          contractorPermissionProfiles,
          partnerCompanyPermissionProfiles,
          tongPlacePermissionProfiles,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    contractorPermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        contractorPermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );
    partnerCompanyPermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        partnerCompanyPermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );
    tongPlacePermissionProfiles.forEach(
      (pp: HongTongPermissionProfileEntity) => {
        tongPlacePermissionProfileUUIDMap[pp.uuid] = pp;
      },
    );
    const mergedList = list.map((employeeFeedBack: EmployeeFeedback) => {
      const mergedEmployeeFeedBack =
        this.mergePermissionProfileToEmployeeFeedback(
          employeeFeedBack,
          contractorPermissionProfileUUIDMap,
          partnerCompanyPermissionProfileUUIDMap,
          tongPlacePermissionProfileUUIDMap,
        );
      const before = this.mergePermissionProfileToEmployeeFeedback(
        mergedEmployeeFeedBack.beforeFeedBack,
        contractorPermissionProfileUUIDMap,
        partnerCompanyPermissionProfileUUIDMap,
        tongPlacePermissionProfileUUIDMap,
      );
      const after = this.mergePermissionProfileToEmployeeFeedback(
        mergedEmployeeFeedBack.afterFeedBack,
        contractorPermissionProfileUUIDMap,
        partnerCompanyPermissionProfileUUIDMap,
        tongPlacePermissionProfileUUIDMap,
      );
      mergedEmployeeFeedBack.beforeFeedBack = before;
      mergedEmployeeFeedBack.afterFeedBack = after;
      return mergedEmployeeFeedBack;
    });

    return { list: mergedList, totalCount };
  }
  @ApiOperation({
    summary: `현장의 종사자 의견청취(처리전) 삭제 API.`,
    description: `의견청취(처리전) 삭제. 시공사의 ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.
    이떄는 처리후 의견청취가 달려있는경우는 같이 삭제된다.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 종사자 의견청취`,
    type: EmployeeFeedbackBaseResponse,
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
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(`/tong-places/:tongPlaceUUID/feed-back/:employeeFeedBackUUID`)
  async removeEmployeeFeedBackByContractorManagers(
    @Param() params: DeleteEmployeeFeedbackParamsDto,
  ) {
    const paramsDto = new DeleteEmployeeFeedbackDto();
    paramsDto.employeeFeedBackUUID = params.employeeFeedBackUUID;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const result =
          await this.employeeFeedbackService.removeEmployeeFeedBackByContractorManager(
            paramsDto,
            queryRunner,
          );
        const removeFileDtoList = [
          ...result.images.map(
            (image) =>
              new FindFileDto({
                fileUUID: image.uuid,
                type: FILE_ENUM.TONG_PLACE_FILE,
              }),
          ),
        ];
        if (result.afterFeedBack) {
          removeFileDtoList.push(
            ...result.afterFeedBack.images.map(
              (image) =>
                new FindFileDto({
                  fileUUID: image.uuid,
                  type: FILE_ENUM.TONG_PLACE_FILE,
                }),
            ),
          );
        }
        await Promise.all(
          removeFileDtoList.map((findFileDto) =>
            this.filesService.removePrivateFile(findFileDto, queryRunner),
          ),
        );
        return result;
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `종사자 의견청취 처리자, 신고자 세팅용 본인의 시공사 권한프로필 조회 API.`,
    description: `종사자 의견청취 처리자, 신고자 세팅용 본인의 시공사 권한프로필 조회 API.
    파라미터로 들어온 contractorUUID 에 해당하는 시공사의 본인 것만 조회 가능.`,
  })
  @ApiOkResponse({
    description: `조회된 해당 시공사의 내 권한 프로필`,
    type: ContractorPermissionProfileDefaultSuccessResponse,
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
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get('/contractors/:contractorUUID/permission-profiles/me')
  getMyContractorPermissionProfile(
    @Param() params: FindMyContractorPermissionProfileParamsDto,
    @Req() req: Request,
  ) {
    const me = req.decodedToken.user.user;
    const paramsDto = new FindMyContractorPermissionProfileDto();
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.myUUID = me.uuid;
    return this.permissionsService.findMyContractorPermissionProfileWithContractorUUID(
      paramsDto,
    );
  }

  @ApiOperation({
    summary: `종사자 의견청취 처리자, 신고자 세팅용 본인의 협력사 권한프로필 조회 API.`,
    description: `종사자 의견청취 처리자, 신고자 세팅용 본인의 협력사 권한프로필 조회 API.
    파라미터로 들어온 partnerCompanyUUID 에 해당하는 협력사의 본인 것만 조회 가능.`,
  })
  @ApiOkResponse({
    description: `조회된 해당 협력사의 내 권한 프로필`,
    type: PartnerCompanyPermissionProfileDefaultSuccessResponse,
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
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get('/partner-companies/:partnerCompanyUUID/permission-profiles/me')
  getMyPartnerCompanyPermissionProfile(
    @Param() params: FindMyPartnerCompanyPermissionProfileParamsDto,
    @Req() req: Request,
  ) {
    const me = req.decodedToken.user.user;
    const paramsDto = new FindMyPartnerCompanyPermissionProfileDto();
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
    paramsDto.myUUID = me.uuid;
    return this.permissionsService.findMyPartnerCompanyPermissionProfileWithPartnerCompanyUUID(
      paramsDto,
    );
  }

  @ApiOperation({
    summary: `종사자 의견청취 처리자, 신고자 세팅용 본인의 현장 권한프로필 조회 API.`,
    description: `종사자 의견청취 처리자, 신고자 세팅용 본인의 현장 권한프로필 조회 API.
    파라미터로 들어온 tongPlaceUUID 에 해당하는 협력사의 본인 것만 조회 가능.`,
  })
  @ApiOkResponse({
    description: `조회된 해당 현장의 내 권한 프로필`,
    type: TongPlacePermissionProfileDefaultSuccessResponse,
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
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get('/tong-places/:tongPlaceUUID/permission-profiles/me')
  getMyTongPlacePermissionProfile(
    @Param() params: FindMyTongPlacePermissionProfileParamsDto,
    @Req() req: Request,
  ) {
    const me = req.decodedToken.user.user;
    const paramsDto = new FindMyTongPlacePermissionProfileDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.myUUID = me.uuid;
    return this.permissionsService.findMyTongPlacePermissionProfileWithTongPlaceUUID(
      paramsDto,
    );
  }

  private setPermissionProfileUUIDListForFind(
    employeeFeedBack: EmployeeFeedback,
    contractorPermissionProfileUUIDList: Record<any, any>,
    partnerCompanyPermissionProfileUUIDList: Record<any, any>,
    tongPlacePermissionProfileUUIDList: Record<any, any>,
  ) {
    if (
      employeeFeedBack.permissionProfileType ===
      PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile
    )
      contractorPermissionProfileUUIDList[
        employeeFeedBack.permissionProfileUUID
      ] = null;
    else if (
      employeeFeedBack.permissionProfileType ===
      PermissionProfileAndAttendanceInfoTypeEnum.PartnerCompanyPermissionProfile
    )
      partnerCompanyPermissionProfileUUIDList[
        employeeFeedBack.permissionProfileUUID
      ] = null;
    else
      tongPlacePermissionProfileUUIDList[
        employeeFeedBack.permissionProfileUUID
      ] = null;
  }

  private mergePermissionProfileToEmployeeFeedback(
    employeeFeedBack: EmployeeFeedback,
    contractorPermissionProfileMap: Record<string, ContractorPermissionProfile>,
    partnerCompanyPermissionProfileMap: Record<
      string,
      PartnerCompanyPermissionProfile
    >,
    tongPlacePermissionProfileMap: Record<string, TongPlacePermissionProfile>,
  ) {
    if (!employeeFeedBack) return null;
    const plain = instanceToPlain(employeeFeedBack);
    if (
      employeeFeedBack.permissionProfileType ===
      PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile
    )
      plain.permissionProfile =
        contractorPermissionProfileMap[plain.permissionProfileUUID];
    else if (
      employeeFeedBack.permissionProfileType ===
      PermissionProfileAndAttendanceInfoTypeEnum.PartnerCompanyPermissionProfile
    )
      plain.permissionProfile =
        partnerCompanyPermissionProfileMap[plain.permissionProfileUUID];
    else
      plain.permissionProfile =
        tongPlacePermissionProfileMap[plain.permissionProfileUUID];
    return plain;
  }
}
