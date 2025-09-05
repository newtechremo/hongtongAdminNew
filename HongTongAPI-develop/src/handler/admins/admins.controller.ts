import {
  Body,
  Controller,
  Get,
  HttpException,
  Inject,
  InternalServerErrorException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AdminsService } from './admins.service';
import {
  DAUPeriodDto,
  DAUQueryDto,
  MAUPeriodDto,
  MAUQueryDto,
  YAUPeriodDto,
  YAUQueryDto,
} from './dto/admins.dto';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiOperation,
  ApiRequestTimeoutResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { TooManyRequestResponse } from '../../baseResponse/tooManyRequestResponse';
import { UnAuthorizationResponse } from '../../baseResponse/unAuthorizationResponse';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  DAUOneDaySuccessResponse,
  DAUSuccessResponse,
  GetAllUsersSuccessResponse,
  GetUniqueActiveUserSuccessResponse,
  MAUinPeriodSuccessResponse,
  MAUSuccessResponse,
  YAUinPeriodSuccessResponse,
  YAUSuccessResponse,
} from './response/admins.success.response';
import { DataSource } from 'typeorm';
import { ContractorsService } from '../contractors/contractors.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ConfigService } from '@nestjs/config';
import { RemoLogger } from '../../logger/RemoLogger';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { ContractorDefaultSuccessResponse } from '../contractors/responses/contractor.success.response';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { FILE_KEY_BUSINESS_REGISTER_NUMBER_IMG } from '../../constants/FileMimeConstants';
import {
  ReplaceContractorBusinessRegisterNumberImgBodyDto,
  ReplaceContractorBusinessRegisterNumberImgParamsDto,
} from './dto/update-contractor.dto';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import { CONTRACTOR_PREFIX } from '../../aws/multerStorageService/constants/prefix-constant';
import { UpdateContractorDto } from '../contractors/dto/update-contractor.dto';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FindContractorDto } from '../contractors/dto/find-contractor.dto';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { JWTBackOfficeAdminGuard } from '../../guard/JWTBackOfficeAdminGuard';
import { RiskCategoriesService } from '../risk-categories/risk-categories.service';
import {
  InsertConstructionTypesFromExcelBodyDto,
  InsertConstructionTypesFromExcelParamsDto,
  InsertConstructionTypesFromExcelToContractorDto,
  InsertConstructionTypesFromExcelToTongPlaceDto,
} from './dto/upsert-construction-types.dto';
import {
  InsertContractorConstructionTypesSuccessResponse,
  InsertTongPlaceConstructionTypesSuccessResponse,
} from './response/insert-construction-types.success.response';

@ApiExtraModels(
  InsertContractorConstructionTypesSuccessResponse,
  InsertTongPlaceConstructionTypesSuccessResponse,
)
@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/admins'])
@Controller({ version: '1', path: RESOURCE_ENUM['/admins'] })
@UseGuards(JWTBackOfficeAdminGuard)
export class AdminsController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly adminsService: AdminsService,
    private readonly contractorsService: ContractorsService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly riskCategoriesService: RiskCategoriesService,
    private readonly logger: RemoLogger,
  ) {}
  @ApiOperation({
    summary: `DAU(Daily Active User) 가져오는 API`,
    description: `DAU(Daily Active User) 가져오는 API. 관리자 계정 토큰이 필요하고, 날짜 설정 가능.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공, DAU 정보`,
    type: DAUOneDaySuccessResponse,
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
  @Get('dau')
  async getDAU(@Query() query: DAUQueryDto, @Req() req: Request) {
    try {
      const result = await this.adminsService.getDAU(query);
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Internal Server error. Failed to fetch Data.',
      );
    }
  }
  @ApiOperation({
    summary: `MAU(Monthly Active User) 가져오는 API`,
    description: `MAU(Monthly Active User) 가져오는 API. 관리자 계정 토큰이 필요하고, 연도와 월 설정 가능.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공, MAU 정보`,
    type: MAUSuccessResponse,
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
  @Get('mau')
  async getMAU(@Query() query: MAUQueryDto, @Req() req: Request) {
    try {
      const result = await this.adminsService.getMAU(query);
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Internal Server error. Failed to fetch Data.',
      );
    }
  }

  @ApiOperation({
    summary: `YAU(Yearly Active User) 가져오는 API`,
    description: `YAU(Yearly Active User) 가져오는 API. 관리자 계정 토큰이 필요하고, 연도 설정 가능.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공, YAU 정보`,
    type: YAUSuccessResponse,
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
  @Get('yau')
  async getYAU(@Query() query: YAUQueryDto, @Req() req: Request) {
    try {
      const result = await this.adminsService.getYAU(query);
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Internal Server error. Failed to fetch Data.',
      );
    }
  }
  @ApiOperation({
    summary: `기간 동안의 DAU(Daily Active User) 가져오는 API`,
    description: `기간 동안의 DAU(Daily Active User) 가져오는 API. 관리자 계정 토큰이 필요하고, 시작일과 종료일 설정 가능.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공, DAU 정보`,
    type: DAUSuccessResponse,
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
  @Get('dau/period')
  async getDAUPeriod(@Query() query: DAUPeriodDto, @Req() req: Request) {
    try {
      const result = await this.adminsService.getDAUPeriod(query);
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Internal Server error. Failed to fetch Data.',
      );
    }
  }
  @ApiOperation({
    summary: `기간 동안의 MAU(월간 접속자 수)를 listup하는 API`,
    description: `기간 동안의 MAU(월간 접속자 수)를 listup하는 API. 관리자 계정 토큰이 필요하고, 시작일과 종료일을 YYYY-MM-DD 형태로 입력한다. 월 단위로 해당 달의 MAU를 출력함`,
  })
  @ApiCreatedResponse({
    description: `생성 성공, MAU in Period 정보`,
    type: MAUinPeriodSuccessResponse,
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
  @Get('mau/period')
  async getMAUPeriod(@Query() query: MAUPeriodDto, @Req() req: Request) {
    try {
      const result = await this.adminsService.getMAUPeriod(query);
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Internal Server error. Failed to fetch Data.',
      );
    }
  }

  @ApiOperation({
    summary: `기간 동안의 YAU(연간 접속자 수)를 listup하는 API`,
    description: `기간 동안의 YAU(연간 접속자 수)를 listup하는 API. 관리자 계정 토큰이 필요하고, 시작/종료연도를 입력한다.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공, YAU in Period 정보`,
    type: YAUinPeriodSuccessResponse,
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
  @Get('yau/period')
  async getYAUPeriod(@Query() query: YAUPeriodDto, @Req() req: Request) {
    try {
      const result = await this.adminsService.getYAUPeriod(query);
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Internal Server error. Failed to fetch Data.',
      );
    }
  }

  @ApiOperation({
    summary: `특정 month를 입력했을 때 해당 month의 1일부터 말일까지의 DAU를 출력하는 API.`,
    description: `특정 month를 입력했을 때 해당 month의 1일부터 말일까지의 DAU를 출력하는 API. 관리자 계정 토큰이 필요하고, 연도와 월을 입력한다.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공, DAU in month 정보`,
    type: DAUSuccessResponse,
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
  @Get('dau/month')
  async getDAUInMonth(@Query() query: MAUQueryDto, @Req() req: Request) {
    try {
      const result = await this.adminsService.getDAUInMonth(query);
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Internal Server error. Failed to fetch Data.',
      );
    }
  }
  @ApiOperation({
    summary: `총 유저 수 구하는 API`,
    description: `총 유저 수 구하는 API. DB에 저장된 총 유저 수를 불러온다.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공, 총 유저 수`,
    type: GetAllUsersSuccessResponse,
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
  @Get('getallusers')
  async getAllUsers(@Req() req: Request) {
    try {
      const result = await this.adminsService.getAllUsers();
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Internal Server error. Failed to fetch Data.',
      );
    }
  }
  @ApiOperation({
    summary: `특정 기간 동안 중복 없는 유저 수 집계`,
    description: `특정 기간 동안 중복 없는 유저 수를 집계하는 API. 관리자 계정 토큰이 필요하고, 시작일과 종료일을 YYYY-MM-DD로 입력한다.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공, unique user 정보`,
    type: GetUniqueActiveUserSuccessResponse,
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
  @Get('uniqueuser')
  async getUniqueActiveUserInPeriod(
    @Query() query: DAUPeriodDto,
    @Req() req: Request,
  ) {
    try {
      const result = await this.adminsService.getUniqueActiveUserInPeriod(
        query,
      );
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Internal Server error. Failed to fetch Data.',
      );
    }
  }
  @ApiOperation({
    summary: `시공사 사업자 등록번호 이미지 변경 API`,
    description: `시공사 사업자 등록번호 이미지 변경 API. 백오피스에서만 호출 할 수 있다.`,
  })
  @ApiCreatedResponse({
    description: `수정 성공, 시공사 정보`,
    type: ContractorDefaultSuccessResponse,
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
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_BUSINESS_REGISTER_NUMBER_IMG, maxCount: 1 },
    ]),
  )
  @Patch('contractors/:contractorUUID/business-register-number-image')
  async replaceContractorBusinessRegisterNumberImg(
    @Param() params: ReplaceContractorBusinessRegisterNumberImgParamsDto,
    @Body() body: ReplaceContractorBusinessRegisterNumberImgBodyDto,
    @UploadedFiles()
    files: {
      businessRegisterNumberImg?: Express.Multer.File;
    },
  ) {
    const { contractorUUID } = params;
    const findContractorDto = new FindContractorDto();
    findContractorDto.contractorUUID = contractorUUID;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const contractor = await this.contractorsService.findContractor(
          findContractorDto,
          queryRunner,
        );
        if (files && files.businessRegisterNumberImg) {
          const updateContractorParams = new UpdateContractorDto();
          updateContractorParams.contractorUUID = contractor.uuid;
          const businessRegisterNumberImgParam = new UploadSingleFileParamsDto({
            bucket: this.configService.get('S3BUCKET_PRIVATE'),
            file: files.businessRegisterNumberImg[0],
            prefix: CONTRACTOR_PREFIX,
            resourceUUID: contractor.uuid,
          });
          updateContractorParams.businessRegisterNumberImg =
            await this.multerService.uploadPrivateFile(
              businessRegisterNumberImgParam,
            );
          return await this.contractorsService.updateContractor(
            updateContractorParams,
            queryRunner,
          );
        }
        return contractor;
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `type 에 해당하는 조직에 작업공종(Excel 에서) 추가하는 API`,
    description: `type 에 해당하는 조직에 작업공종(Excel 에서) 추가하는 API. 백오피스에서만 호출 할 수 있다.
    sheetName 이 잘못되면 유효하지 않은 엑셀 이라고 에러 응답한다.
    
    엑셀 데이터는 이전에 입력된 작업공종이 중복되지 않도록 새로 추가한 내용만 존재하는 엑셀을 올리도록 한다.
    
    엑셀 파일에 데이터 꼭 꼭 확인하고 업로드 하도록 한다.(잘못 올리면 현재로서는 되돌리기 힘듬)`,
  })
  @ApiCreatedResponse({
    description: `추가 성공. 추가된 데이터`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath(
            'InsertContractorConstructionTypesSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'InsertTongPlaceConstructionTypesSuccessResponse',
          ),
        },
      ],
    },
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
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'excelFile', maxCount: 1 }]))
  @Post('construction-types/add/:type/not-default/:uuid')
  async insertConstructionTypesFromExcel(
    @Param() params: InsertConstructionTypesFromExcelParamsDto,
    @Body() body: InsertConstructionTypesFromExcelBodyDto,
    @UploadedFiles()
    files: {
      excelFile: Express.Multer.File[];
    },
  ) {
    const { uuid, type } = params;
    const paramsDto =
      type === 'contractors'
        ? new InsertConstructionTypesFromExcelToContractorDto({
            contractorUUID: uuid,
            sheetName: body.sheetName,
            excelFile: files.excelFile[0],
          })
        : new InsertConstructionTypesFromExcelToTongPlaceDto({
            tongPlaceUUID: uuid,
            sheetName: body.sheetName,
            excelFile: files.excelFile[0],
          });
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const majorCategories =
          await this.adminsService.insertConstructionTypesFromExcel(
            paramsDto,
            this.riskCategoriesService,
            queryRunner,
          );
        return { majorCategories };
      },
      getSerializedErrorHandler(this.logger),
    );
  }
}
