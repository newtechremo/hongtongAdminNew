import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { StatusService } from './status.service';
import {
  CreateStatusBodyDto,
  CreateStatusDto,
} from './dto/create-status-body.dto';
import { HealthStatusEnum } from './enums/health-status-enum';
import { Status, StatusFileType } from './entities/status.entity';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import {
  FindAllNormalAnnouncementsStatusDto,
  FindAllStatusDto,
} from './dto/find-status.dto';
import { DeleteStatusDto } from './dto/delete-status.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import {
  CreateStatusResponse,
  StatusesWithCountResponse,
  SystemStatusesWithCountResponse,
} from './response/createStatusResponse';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import { RequestHeader } from '../../decorators/RequestHeader';
import {
  DEFAULT_PAGE_ITEM_COUNT,
  DEFAULT_PAGE_NO,
} from '../../base/pageNation';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { JWTBackOfficeAdminGuard } from '../../guard/JWTBackOfficeAdminGuard';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { Request } from 'express';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { FILE_KEY_FILES } from '../../constants/FileMimeConstants';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import { STATUS_PREFIX } from '../../aws/multerStorageService/constants/prefix-constant';
import { ConfigService } from '@nestjs/config';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/status'])
@Controller({ version: '1', path: RESOURCE_ENUM['/status'] })
export class StatusController {
  constructor(
    private readonly statusService: StatusService,
    private readonly configService: ConfigService,
    private readonly multerService: MulterService,
  ) {}
  @ApiOperation({
    summary: `서버 상태 생성 API`,
    description: `서버 상태 생성 API${lineBreakFromMD}
    일반 공지를 생성 할 때에는 isNormalAnnouncement 를 true 로 세팅하고 healthStatus 는 세팅하지 않도록 한다.
    일반 공지가 아닌경우는 isNormalAnnouncement 는 세팅하지 않고 생성할 시스템 상태에 따라 healthStatus 를 세팅하도록 한다.
    주의할 점은 healthStatus 와 같이 사용하지 않도록 주의하도록 한다.`,
  })
  @ApiOkResponse({
    description: '생성된 상태.',
    type: CreateStatusResponse,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseGuards(JWTBackOfficeAdminGuard)
  @UseInterceptors(
    FileFieldsInterceptor([{ name: FILE_KEY_FILES, maxCount: 5 }]),
  )
  @Post()
  async create(
    @Body() bodyDto: CreateStatusBodyDto,
    @UploadedFiles()
    files: {
      files?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    let status: Status;
    const plain = instanceToPlain(bodyDto);
    const createStatusDto = plainToInstance(
      CreateStatusDto,
      Object.assign(plain, { authorName: '관리자' }),
    );
    if (files && files.files && files.files.length) {
      const fileURLList = await Promise.all(
        files.files.map((file) =>
          this.multerService.uploadPublicFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PUBLIC'),
              file,
              prefix: STATUS_PREFIX,
              resourceUUID: requester.uuid,
            }),
          ),
        ),
      );
      createStatusDto.files = files.files.map((file, index): StatusFileType => {
        return {
          name: Buffer.from(file.originalname, 'latin1').toString('utf-8'),
          srcURL: fileURLList[index],
          distURL: fileURLList[index],
        };
      });
    }
    if (createStatusDto.isNormalAnnouncement) {
      status = await this.statusService.createNormalAnnouncementStatus(
        createStatusDto,
      );
      return { status };
    }
    switch (createStatusDto.healthStatus) {
      case HealthStatusEnum.ApplyingHotfix:
      case HealthStatusEnum.InMaintenanceMode:
        status = await this.statusService.createUnNormalOperatingStatus(
          createStatusDto,
        );
        break;
      case HealthStatusEnum.OperatingNormally:
        status = await this.statusService.createOperatingNormallyStatus(
          createStatusDto,
        );
        break;
      default:
        status = await this.statusService.createOperatingNormallyStatus(
          createStatusDto,
        );
        break;
    }
    delete status.parentStatus;
    delete status.childStatusHistoryList;
    return { status };
  }
  @ApiOperation({
    summary: `서버 시스템 상태 리스트 조회 API. 시스템 상태 열린게 있는 경우는 작업중임.`,
    description: `서버 시스템 상태 리스트 조회 API${lineBreakFromMD}`,
  })
  @ApiOkResponse({
    description: '조회된 서버 상태 리스트.',
    type: SystemStatusesWithCountResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(JWTUserGuard)
  @Get()
  async findAll(
    @RequestHeader(new ValidationPipe({ validateCustomDecorators: true }))
    headers: AuthorizationHeaderDTO,
    @Query()
    query: FindAllStatusDto,
  ) {
    query.page = query.page ? query.page : DEFAULT_PAGE_NO;
    query.count =
      query.count >= DEFAULT_PAGE_ITEM_COUNT
        ? query.count
        : DEFAULT_PAGE_ITEM_COUNT;
    const statuses = await this.statusService.findAllOperatingStatus(query);
    return statuses;
  }
  @ApiOperation({
    summary: `서버 일반 공지 리스트 조회 API`,
    description: `서버 일반 공지 리스트 조회 API${lineBreakFromMD}`,
  })
  @ApiOkResponse({
    description: '조회된 서버 상태 리스트.',
    type: StatusesWithCountResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(JWTUserGuard)
  @Get('normal-announcements')
  async findNormalAnnouncements(
    @RequestHeader(new ValidationPipe({ validateCustomDecorators: true }))
    headers: AuthorizationHeaderDTO,
    @Query()
    query: FindAllNormalAnnouncementsStatusDto,
  ) {
    query.page = query.page ? query.page : DEFAULT_PAGE_NO;
    query.count = query.count >= 5 ? query.count : 5;
    const statuses = await this.statusService.findAllNormalStatus(query);
    return statuses;
  }
  @ApiOperation({
    summary: `서버 상태 삭제 API`,
    description: `서버 상태 삭제 API${lineBreakFromMD}`,
  })
  @ApiOkResponse({
    description: '삭제 성공 여부',
  })
  @ApiBearerAuth('authorization')
  @UseGuards(JWTBackOfficeAdminGuard)
  @Delete()
  async delete(
    @RequestHeader(new ValidationPipe({ validateCustomDecorators: true }))
    headers: AuthorizationHeaderDTO,
    @Query()
    query: DeleteStatusDto,
  ) {
    const isSuccess = await this.statusService.deleteOne(query);
    return { isSuccess };
  }
  @ApiOperation({
    summary: `서버 상태 수정 API`,
    description: `서버 상태 수정 API${lineBreakFromMD}`,
  })
  @ApiOkResponse({
    description: '수정된 상태.',
    type: CreateStatusResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(JWTBackOfficeAdminGuard)
  @Patch()
  async modifyStatus(
    @RequestHeader(new ValidationPipe({ validateCustomDecorators: true }))
    headers: AuthorizationHeaderDTO,
    @Body()
    updateStatusDto: UpdateStatusDto,
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const status = await this.statusService.modifyStatus(updateStatusDto);
    return { status };
  }
}
