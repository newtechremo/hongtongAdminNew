import {
  Body,
  Controller,
  Inject,
  NotFoundException,
  Patch,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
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
import { DataSource } from 'typeorm';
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
  NOT_FOUND_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { RequestParam } from '../../decorators/RequestParam';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { RemoLogger } from '../../logger/RemoLogger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FileShareContractorPermissionProfilesService } from '../file-share-contractor-permission-profiles/file-share-contractor-permission-profiles.service';
import { FileSharePartnerCompanyPermissionProfilesService } from '../file-share-partner-company-permission-profiles/file-share-partner-company-permission-profiles.service';
import { FileShareTongPlacePermissionProfilesService } from '../file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { FindFileDto, FindFileShareDto } from './dto/find-file.dto';
import { UpdateFileDto } from './dto/update-file.dto';
import { FilesService } from './files.service';
import { ProfilesService } from '../profiles/profiles.service';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { TongPlaceAttendanceInfosService } from '../tong-place-attendance-infos/tong-place-attendance-infos.service';
import { FindTongPlacePermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { FindTongPlaceAttendanceInfoDto } from '../attendances/dto/find-attendance-info.dto';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/files'])
@Controller({ version: '1', path: RESOURCE_ENUM['/files'] })
export class FilesController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    private readonly filesService: FilesService,
    private readonly fileShareContractorPermissionProfilesService: FileShareContractorPermissionProfilesService,
    private readonly fileSharePartnerCompanyPermissionProfilesService: FileSharePartnerCompanyPermissionProfilesService,
    private readonly fileShareTongPlacePermissionProfilesService: FileShareTongPlacePermissionProfilesService,
    private readonly profilesService: ProfilesService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly tongPlaceAttendanceInfosService: TongPlaceAttendanceInfosService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `파일 업데이트 API.`,
    description: `파일 업데이트 API.`,
  })
  @ApiCreatedResponse({
    description: `업데이트 성공. 업데이트된 파일.${lineBreakFromMD}
    return 받아야 할 프로필 UUID가 없다면 업데이트 된 파일 return.${lineBreakFromMD}
    profileUUID가 있으면 fileList가 있는 profile을,${lineBreakFromMD}
    tongPlacePermissionProfileUUID가 있으면 fileShareTongPlacePermissionProfileList가 있는 tongPlacePermissionProfile과 tongPlaceAttendanceInfo가 내려간다.`,
    // type: FileDefaultSuccessResponse,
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
    description: '업데이트할 파일 UUID',
    name: 'fileUUID',
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  // @ApiConsumes('multipart/form-data')
  @Patch('/:fileUUID')
  async updateFile(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindFileDto,
    @Body() body: UpdateFileDto,
  ) {
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const file = await this.filesService.findOneFile(
          new FindFileDto({
            fileUUID: params.fileUUID,
          }),
          queryRunner,
        );
        const updatedFile = await this.filesService.updateFile(
          file,
          body,
          queryRunner,
        );

        // file Share update
        const [
          fileShareContractor,
          fileSharePartnerCompany,
          fileShareTongPlace,
        ] = await Promise.all([
          this.fileShareContractorPermissionProfilesService.findAllFileShareContractorPermissionProfile(
            new FindFileShareDto({
              fileUUID: params.fileUUID,
            }),
            queryRunner,
          ),
          this.fileSharePartnerCompanyPermissionProfilesService.findAllFileSharePartnerCompanyPermissionProfile(
            new FindFileShareDto({
              fileUUID: params.fileUUID,
            }),
            queryRunner,
          ),
          this.fileShareTongPlacePermissionProfilesService.findAllFileShareTongPlacePermissionProfile(
            new FindFileShareDto({
              fileUUID: params.fileUUID,
            }),
            queryRunner,
          ),
        ]);
        await Promise.all([
          ...Array.from({ length: fileShareContractor.length }, (k, v) => {
            return this.fileShareContractorPermissionProfilesService.updateFileShareContractorPermissionProfile(
              fileShareContractor[v],
              body,
              queryRunner,
            );
          }),
          ...Array.from({ length: fileSharePartnerCompany.length }, (k, v) => {
            return this.fileSharePartnerCompanyPermissionProfilesService.updateFileSharePartnerCompanyPermissionProfile(
              fileSharePartnerCompany[v],
              body,
              queryRunner,
            );
          }),
          ...Array.from({ length: fileShareTongPlace.length }, (k, v) => {
            return this.fileShareTongPlacePermissionProfilesService.updateFileShareTongPlacePermissionProfile(
              fileShareTongPlace[v],
              body,
              queryRunner,
            );
          }),
        ]);

        return updatedFile;
      },
      getSerializedErrorHandler(this.logger),
    );

    if (body.profileUUID) {
      const profile = await this.profilesService.findProfileWithUUID(
        body.profileUUID,
      );
      return profile;
    } else if (body.tongPlacePermissionProfileUUID) {
      const tongPlacePermissionProfileResult =
        await executeQueryWithTransaction(
          this.dataSource,
          async (queryRunner) => {
            const tongPlacePermissionProfile =
              await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfileWithFiles(
                new FindTongPlacePermissionProfileDto({
                  tongPlacePermissionProfileUUID:
                    body.tongPlacePermissionProfileUUID,
                }),
                true,
                queryRunner,
              );
            if (!tongPlacePermissionProfile) {
              throw new NotFoundException({
                message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place permission profile.`,
              });
            }
            const tongPlaceAttendanceInfo =
              await this.tongPlaceAttendanceInfosService.findOneTongPlaceAttendanceInfo(
                new FindTongPlaceAttendanceInfoDto({
                  userUUID: tongPlacePermissionProfile.userUUID,
                  tongPlaceUUID: tongPlacePermissionProfile.tongPlaceUUID,
                }),
                true,
                queryRunner,
              );
            return { tongPlacePermissionProfile, tongPlaceAttendanceInfo };
          },
          getSerializedErrorHandler(this.logger),
        );
      return tongPlacePermissionProfileResult;
    } else {
      return result;
    }
  }
}
