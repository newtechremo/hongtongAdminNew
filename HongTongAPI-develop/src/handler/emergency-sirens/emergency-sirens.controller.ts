import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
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
import { EmergencySirensService } from './emergency-sirens.service';
import {
  CreateEmergencySirenBodyDto,
  CreateEmergencySirenDto,
  CreateEmergencySirenParamsDto,
  CreateEmergencySirenSettingBaseParamsDto,
  CreateEmergencySirenSettingBodyDto,
  CreateEmergencySirenSettingByContractorRoleDto,
  CreateEmergencySirenSettingByContractorRoleParamsDto,
} from './dto/create-emergency-siren.dto';
import {
  DeactivateEmergencySirenBodyDto,
  DeactivateEmergencySirenDto,
  DeactivateEmergencySirenParamsDto,
  UpdateEmergencySirenSettingBodyDto,
  UpdateEmergencySirenSettingDto,
  UpdateEmergencySirenSettingParamsDto,
} from './dto/update-emergency-siren.dto';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { FilesService } from '../files/files.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ConfigService } from '@nestjs/config';
import { RemoLogger } from '../../logger/RemoLogger';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import { TONG_PLACE_PREFIX } from '../../aws/multerStorageService/constants/prefix-constant';
import {
  executeOperationWithTransaction,
  executeQueryAndOperationWithTransaction,
  executeQueryWithTransaction,
} from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { FILE_KEY_IMAGES } from '../../constants/FileMimeConstants';
import { EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT } from '../../constants/VarcharConstants';
import { CreateFileDto } from '../files/dto/create-file.dto';
import { FILE_ENUM } from '../files/enum/file.enum';
import { Request } from 'express';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { RoleGuard } from '../../guard/RoleGuard';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { Roles } from '../../decorators/roles.decorator';
import { RoleGuardDTOFactory } from '../../guard/dto/role-guard.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import { FindFileDto } from '../files/dto/find-file.dto';
import {
  CreateEmergencySirenSuccessResponse,
  DeActivateEmergencySirenSuccessResponse,
  EmergencySirenCreateSuccessResponse,
  EmergencySirenSettingDefaultSuccessResponse,
} from './responses/emergency-sirens.success.response';
import {
  FindEmergencySirensDto,
  FindEmergencySirenSettingByContractorParamsDto,
  FindEmergencySirenSettingByPartnerCompanyParamsDto,
  FindEmergencySirenSettingDto,
  FindEmergencySirensParamsDto,
  FindEmergencySirensQueryDto,
  FindOneEmergencySirenDetailForContractorDto,
  FindOneEmergencySirenDetailForContractorParamsDto,
  FindOneEmergencySirenDetailForPartnerCompanyDto,
  FindOneEmergencySirenDetailForPartnerCompanyParamsDto,
  FindOneEmergencySirenDetailForTongPlaceParamsDto,
  FindOneEmergencySirenDto,
  FindPartnerCompanyEmergencySirensParamsDto,
  GetEmergencySirenForStateCheckDto,
  GetEmergencySirenForStateCheckParamsDto,
  GetOneEmergencySirenForStateCheckParamsDto,
} from './dto/find-emergency-siren.dto';
import { NationalHolidaysService } from '../national-holidays/national-holidays.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { FindTongPlaceAttendanceDto } from '../attendances/dto/find-attendance.dto';
import {
  EmergencySirenDocument,
  EmergencySirenSchema,
} from './schemas/emergency-siren.schema';
import { CreateFCMMessageTypeDto } from './dto/create-fcm-notification.dto';
import {
  CreateFCMMessageDto,
  FCMMulticastMessage,
} from './dto/fcm-module-base.dto';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
} from './enum/fcm-android.enum';
import { Environment } from '../../utils/EnvValidator';
import { UsersService } from '../users/users.service';
import { FcmService } from './fcm.service';
import { FcmMessageTypeEnum } from './enum/fcm-message.enum';
import { User } from '../users/entities/user.entity';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';

import { ContractorsService } from '../contractors/contractors.service';

import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import {
  FindEmergencySirensWithAggregatedEscapeTargetCountSuccessResponse,
  FindOneEmergencySirenDetailForContractorSuccessResponse,
  FindOneEmergencySirenDetailForPartnerCompanySuccessResponse,
  GetEmergencySirenForStateSuccessResponse,
  GetOneEmergencySirenForEnterSirenPageSuccessResponse,
} from './responses/find-emergency-sirens.success.response';
import { TongPlacesGateway } from '../message-gate-way/tong-places.gateway';
import { MessageBaseDto } from '../message-gate-way/dto/message.dto';
import { AccidentState, AccidentStateName } from './enum/emergency-siren.enum';
import { TongPlacesApproveAttendancesGateway } from '../message-gate-way/tong-places-approve-attendances.gateway';
import {
  FindMyContractorPermissionProfileDto,
  FindMyPartnerCompanyPermissionProfileDto,
} from '../permissions/dto/find-my-permission.dto';
import { PermissionProfileAndAttendanceInfoTypeEnum } from '../documents/schemas/review-item.schema';
import { generateUUID } from '../../utils/UUIDUtils';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  AddLocationsToEscapeTargetUserBodyDto,
  AddLocationsToEscapeTargetUserDto,
  AddLocationsToEscapeTargetUserParamsDto,
  GetEscapeTargetUsersDto,
  GetEscapeTargetUsersQueryDto,
  GetEscapeTargetUsersSpecificOrgDto,
  GetEscapeTargetUsersSpecificOrgQueryDto,
  GetOneEscapeTargetUserDetailDto,
  GetOneEscapeTargetUserDetailParamsDto,
  GetOneEscapeTargetUserDetailQueryDto,
  UpdateEscapeStateToEscapeTargetUserBodyDto,
  UpdateEscapeStateToEscapeTargetUserDto,
  UpdateEscapeStateToEscapeTargetUserParamsDto,
} from './dto/target-user.dto';
import { EmergencySirenTargetUsersService } from './emergency-siren-target-users.service';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { FindContractorDto } from '../contractors/dto/find-contractor.dto';
import { PartnerCompanyJoinToTongPlacesService } from '../partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { FindPartnerCompanyJoinToTongPlaceDto } from '../partner-company-join-to-tong-place/dto/find-partner-company-join-to-tong-place.dto';
import { PartnerCompanyEvacueeCountReformatItemType } from './interface/emergency-siren-service-method-return-type';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import * as moment from 'moment-timezone';
import {
  GetEscapeIsEscapeUpdateTargetUserAPISuccessResponse,
  GetEscapeTargetUserAPISuccessResponse,
  GetEscapeTargetUsersAPISuccessResponse,
  GetEscapeTargetUsersSpecificOrgAPISuccessResponse,
  GetOneEscapeTargetUserDetailAPISuccessResponse,
} from './responses/escape-target.success.response';
import {
  generateAffiliatedCompanyWithPermissionProfile,
  generateJobTitleStringWithPermissionProfile,
} from '../documents/utils/generate-job-title-string';
import {
  EmergencySettingsMode,
  EmergencySettingsModeNumber,
} from './enum/emergency-settings.enum';
import { SendEmergencySirenDto } from './dto/send-emergency-siren.dto';
import { Types } from 'mongoose';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/emergency-sirens'])
@Controller({ version: '1', path: RESOURCE_ENUM['/emergency-sirens'] })
export class EmergencySirensController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    private readonly emergencySirensService: EmergencySirensService,
    private readonly emergencySirenTargetUsersService: EmergencySirenTargetUsersService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly filesService: FilesService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
    private readonly usersService: UsersService,
    private readonly nationalHolidaysService: NationalHolidaysService,
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly fcmService: FcmService,
    private readonly partnerCompaniesService: PartnerCompaniesService,
    private readonly partnerCompanyJoinToTongPlacesService: PartnerCompanyJoinToTongPlacesService,
    private readonly contractorsService: ContractorsService,
    private readonly partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService,
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
    private readonly tongPlacesGateway: TongPlacesGateway,
    private readonly tongPlacesApproveAttendancesGateway: TongPlacesApproveAttendancesGateway,
  ) {}
  //위급사이렌 생성, 대피자 명단 생성, 메시지 전송
  @ApiOperation({
    summary: `위급 사이렌 문서 생성하는 API.`,
    description: `위급 사이렌 문서 생성 API. 대피자 명단 / FCM을 같이 생성하고, 위급사이렌 문서와 대피자 명단 인원수를 return한다.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공. 생성된 문서, 대피자 명단 인원수.`,
    type: CreateEmergencySirenSuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Post('/contractors/:contractorUUID/tong-places/:tongPlaceUUID')
  async createEmergencySiren(
    @Param() params: CreateEmergencySirenParamsDto,
    @Body() body: CreateEmergencySirenBodyDto,
    @Req() req: Request,
  ) {
    const initiatorUUID = req.decodedToken.user.user.uuid;
    const current = new Date();
    const paramsDto = new CreateEmergencySirenDto({
      ...body,
      ...params,
      accidentState: AccidentState.Activating,
      accidentStateName: AccidentStateName.Activating,
      initiatedAtLocal: current,
      initiatedAtUTC: current,
      initiatorUUID,
    });
    const checkMode = this.emergencySirensService.checkInitiateMode(
      paramsDto.initiateMode,
    );
    if (checkMode.isAllDay === false && checkMode.isWeekDaysOnly === false) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} cannot create Emergency Siren. bad initiate mode`,
      });
    }
    const initiateModeNumber = checkMode.isAllDay
      ? EmergencySettingsModeNumber.ALL_DAYS
      : EmergencySettingsModeNumber.WEEK_DAYS_ONLY;
    const tongPlace =
      await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
        params.tongPlaceUUID,
        {},
      );
    const attendanceTargetDay = moment
      .tz(current, tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const attendanceDto = new FindTongPlaceAttendanceDto();
    attendanceDto.userUUID = paramsDto.initiatorUUID;
    attendanceDto.tongPlaceUUID = paramsDto.tongPlaceUUID;
    attendanceDto.targetDay = attendanceTargetDay;
    const targetDto = new FindTongPlaceAttendanceDto();
    targetDto.targetDay = attendanceTargetDay;
    targetDto.tongPlaceUUID = paramsDto.tongPlaceUUID;
    targetDto.attendanceApproved = true;

    if (!tongPlace)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid tongPlaceUUID`,
      });
    paramsDto.tongPlaceName = tongPlace.name;
    const {
      emergencySiren,
      emergencySirenSetting,
      userListForToken,
      escapeTargetCount,
    } = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const [emergencySirenSetting, previousActivatingSiren] =
          await Promise.all([
            this.emergencySirensService.findOneSetting(
              new FindEmergencySirenSettingDto({
                tongPlaceUUID: paramsDto.tongPlaceUUID,
              }),
              queryRunner,
            ),
            this.emergencySirensService.findOneEmergencySirenDocumentByTongPlaceUUID(
              new FindOneEmergencySirenDto({
                tongPlaceUUID: paramsDto.tongPlaceUUID,
                accidentState: AccidentState.Activating,
              }),
              session,
            ),
          ]);
        if (!emergencySirenSetting)
          throw new BadRequestException({
            message: `Not exist Emergency Siren Setting.`,
          });
        if (previousActivatingSiren)
          throw new ConflictException({
            message: `Exist Activating Emergency Siren in TongPlace`,
          });
        if (emergencySirenSetting.initiateModeNumber !== initiateModeNumber)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} cannot create Emergency Siren. not equal with setting bad initiate mode`,
          });
        const {
          isBetween,
          currentTimeString,
          possibleInitiateStartedAtString,
          possibleInitiateEndedAtString,
        } = this.emergencySirensService.isSirenActivationTime(
          current,
          tongPlace,
          emergencySirenSetting,
        );
        if (!isBetween)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${currentTimeString} is not between ${possibleInitiateStartedAtString} and ${possibleInitiateEndedAtString}`,
          });
        //user 있는지 확인
        const tongPlaceAttendance =
          await this.tongPlaceAttendancesService.findOneTongPlaceAttendance(
            attendanceDto,
            queryRunner,
          );
        if (!tongPlaceAttendance) {
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} cannot create Emergency Siren. no users avaliable for create`,
          });
        }
        if (
          tongPlaceAttendance.affiliatedCompanyType ===
          ATTENDANCE_COMPANY_TYPE.CONTRACTOR
        ) {
          const findMyContractorPermissionProfileDto =
            new FindMyContractorPermissionProfileDto();
          findMyContractorPermissionProfileDto.myUUID = initiatorUUID;
          findMyContractorPermissionProfileDto.contractorUUID =
            params.contractorUUID;
          const myPermissionProfile =
            await this.contractorPermissionProfilesService.findMyContractorPermissionProfileWithContractorUUID(
              findMyContractorPermissionProfileDto,
              queryRunner,
            );
          paramsDto.initiatorName = myPermissionProfile.name;
          paramsDto.initiatorPhone = myPermissionProfile.phone;
          paramsDto.initiatorJobTitle =
            generateJobTitleStringWithPermissionProfile(myPermissionProfile);
          paramsDto.initiatorAffiliatedCompany =
            generateAffiliatedCompanyWithPermissionProfile(myPermissionProfile);
          paramsDto.initiatorPermissionProfileUUID = myPermissionProfile.uuid;
          paramsDto.initiatorPermissionProfileType =
            PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
        } else {
          const findMyPartnerCompanyPermissionProfileDto =
            new FindMyPartnerCompanyPermissionProfileDto();
          findMyPartnerCompanyPermissionProfileDto.myUUID = initiatorUUID;
          findMyPartnerCompanyPermissionProfileDto.partnerCompanyUUID =
            tongPlaceAttendance.partnerCompanyUUID;
          const myPermissionProfile =
            await this.partnerCompanyPermissionProfilesService.findMyPartnerCompanyPermissionProfileWithPartnerCompanyUUID(
              findMyPartnerCompanyPermissionProfileDto,
              queryRunner,
            );
          paramsDto.initiatorName = myPermissionProfile.name;
          paramsDto.initiatorPhone = myPermissionProfile.phone;
          paramsDto.initiatorJobTitle =
            generateJobTitleStringWithPermissionProfile(myPermissionProfile);
          paramsDto.initiatorAffiliatedCompany =
            generateAffiliatedCompanyWithPermissionProfile(myPermissionProfile);
          paramsDto.initiatorPermissionProfileUUID = myPermissionProfile.uuid;
          paramsDto.initiatorPermissionProfileType =
            PermissionProfileAndAttendanceInfoTypeEnum.PartnerCompanyPermissionProfile;
        }
        const targetUserTongPlaceAttendances =
          await this.tongPlaceAttendancesService.findTongPlaceAttendance(
            targetDto,
            queryRunner,
          );
        const userListForToken = targetUserTongPlaceAttendances.map(
          (TongPlaceAttendance) => TongPlaceAttendance.user as User,
        );
        if (checkMode.isAllDay) {
          const emergencySiren =
            await this.emergencySirensService.createEmergencySiren(
              paramsDto,
              session,
            );
          const { escapeTargetCount } =
            await this.emergencySirensService.createEscapeTargetByTongPlaceAttendances(
              paramsDto.tongPlaceUUID,
              targetUserTongPlaceAttendances,
              emergencySiren,
              this.contractorPermissionProfilesService,
              this.partnerCompanyPermissionProfilesService,
              queryRunner,
              session,
            );
          return {
            emergencySiren,
            emergencySirenSetting,
            userListForToken,
            escapeTargetCount,
          };
        }
        const emergencySiren =
          await this.emergencySirensService.createWeekDaysEmergencySiren(
            paramsDto,
            this.tongPlacesService,
            this.nationalHolidaysService,
            queryRunner,
            session,
          );
        const { escapeTargetCount } =
          await this.emergencySirensService.createEscapeTargetByTongPlaceAttendances(
            paramsDto.tongPlaceUUID,
            targetUserTongPlaceAttendances,
            emergencySiren,
            this.contractorPermissionProfilesService,
            this.partnerCompanyPermissionProfilesService,
            queryRunner,
            session,
          );
        return {
          emergencySiren,
          emergencySirenSetting,
          userListForToken,
          escapeTargetCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    //대피자 명단, 메시지 전송
    const messageTypeDto = new CreateFCMMessageTypeDto();
    const messageParam = new CreateFCMMessageDto<EmergencySirenDocument>();
    const dataPayloadDto = new SendEmergencySirenDto({
      resourceType: EmergencySirenSchema.getCollectionName(),
      data: JSON.parse(
        JSON.stringify({
          _id: emergencySiren._id,
          tongPlaceUUID: tongPlace.uuid,
          accidentState: emergencySiren.accidentState,
          accidentStateName: emergencySiren.accidentStateName,
        }),
      ),
    });
    messageParam.notification = {
      title: `위급사이렌 발동`,
      body: `위급사이렌 발동`,
    };
    messageParam.webpush = {
      notification: {
        title: `위급사이렌 발동`,
        body: `위급사이렌 발동`,
        lang: 'ko-KR',
        timestamp: Date.now(),
        requireInteraction: true,
        vibrate: [200],
      },
      data: dataPayloadDto,
    };
    messageParam.apns = {
      headers: {
        'apns-expiration': '0',
        'apns-priority': '10',
      },
      payload: {
        aps: {
          contentAvailable: true,
          alert: {
            title: `위급사이렌 발동`,
            body: `위급사이렌 발동`,
          },
          sound: { name: '위급사이렌 사운드', critical: true, volume: 1.0 },
          category: 'EMERGENCY_SIREN_CATEGORY',
        },
        data: dataPayloadDto,
      },
    };
    messageParam.android = {
      priority: AndroidMessagePriorityEnum.high,
      notification: {
        title: `위급사이렌 발동`,
        body: `위급사이렌 발동`,
        priority: FCMNotificationPriorityEnum.max,
      },
      data: dataPayloadDto,
    };
    const SocketMessagePayload = new MessageBaseDto();
    SocketMessagePayload.text = 'emergency siren created';
    SocketMessagePayload.transactionUUID = generateUUID();
    if (userListForToken) {
      const nodeENV = this.configService.get('NODE_ENV');
      const dryRun =
        nodeENV === Environment.Local || nodeENV === Environment.Test;

      const androidDeviceToken = userListForToken
        .filter((user: User) => user.deviceToken)
        .map((user: User) => user.deviceToken);
      const appleDeviceToken = userListForToken
        .filter((user: User) => user.appleDeviceToken)
        .map((user: User) => user.appleDeviceToken);
      const webDeviceToken = userListForToken
        .filter((user: User) => user.webDeviceToken)
        .map((user: User) => user.webDeviceToken);
      messageTypeDto.tokens = [].concat(
        androidDeviceToken,
        appleDeviceToken,
        webDeviceToken,
      );
      if (!messageTypeDto.tokens.length) {
        //메시지 전달대상 x
        await Promise.all([
          this.tongPlacesGateway.sendEmergencySirenIssued(
            params.tongPlaceUUID,
            SocketMessagePayload,
          ),
          this.tongPlacesApproveAttendancesGateway.sendEmergencySirenIssued(
            params.tongPlaceUUID,
            SocketMessagePayload,
          ),
        ]);
        return { emergencySiren, escapeTargetCount };
      }
      const message = (await this.fcmService.generateFCMMessage(
        messageParam,
        messageTypeDto,
        FcmMessageTypeEnum.MULTICAST,
        SocketMessagePayload.transactionUUID,
      )) as FCMMulticastMessage<EmergencySirenDocument>;
      await this.fcmService.sendMulticastMessageList(
        [message],
        dryRun,
        null,
        0,
      );
    }
    await Promise.all([
      this.tongPlacesGateway.sendEmergencySirenIssued(
        params.tongPlaceUUID,
        SocketMessagePayload,
      ),
      this.tongPlacesApproveAttendancesGateway.sendEmergencySirenIssued(
        params.tongPlaceUUID,
        SocketMessagePayload,
      ),
    ]);
    return { emergencySiren, emergencySirenSetting, escapeTargetCount };
  }
  @ApiOperation({
    summary: `위급 사이렌 비활성화 하는 API.`,
    description: `위급 사이렌 상황 종료시 비활성화 하는 API`,
  })
  @ApiCreatedResponse({
    description: `생성 성공. 생성된 문서, 대피자 명단 인원수.`,
    type: DeActivateEmergencySirenSuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Patch(
    '/contractors/:contractorUUID/tong-places/:tongPlaceUUID/sirens/:emergencySirenId',
  )
  async deactivateEmergencySiren(
    @Param() params: DeactivateEmergencySirenParamsDto,
    @Body() body: DeactivateEmergencySirenBodyDto,
    @Req() req: Request,
  ) {
    const situationTerminatorUUID = req.decodedToken.user.user.uuid;

    const findMyContractorPermissionProfileDto =
      new FindMyContractorPermissionProfileDto();
    findMyContractorPermissionProfileDto.contractorUUID = params.contractorUUID;
    findMyContractorPermissionProfileDto.myUUID = situationTerminatorUUID;
    const { emergencySiren, escapeTargetCount } =
      await executeQueryAndOperationWithTransaction(
        this.dataSource,
        async (queryRunner, session) => {
          const permissionProfile =
            await this.contractorPermissionProfilesService.findMyContractorPermissionProfileWithContractorUUID(
              findMyContractorPermissionProfileDto,
              queryRunner,
            );
          if (!permissionProfile)
            throw new BadRequestException({
              message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid contractor user. not exist contractorPermissionProfile`,
            });
          const situationTerminatorPermissionProfileUUID =
            permissionProfile.uuid;
          const deactivateEmergencySirenDto = new DeactivateEmergencySirenDto({
            ...params,
            situationTerminatorName: permissionProfile.name,
            situationTerminatorPhone: permissionProfile.phone,
            situationTerminatorJobTitle:
              generateJobTitleStringWithPermissionProfile(permissionProfile),
            situationTerminatorAffiliatedCompany:
              generateAffiliatedCompanyWithPermissionProfile(permissionProfile),
            situationTerminatorUUID,
            situationTerminatorPermissionProfileUUID,
            situationTerminatorPermissionProfileType:
              PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
          });
          return await this.emergencySirensService.deactivateEmergencySiren(
            deactivateEmergencySirenDto,
            body.isForce,
            session,
          );
        },
        getSerializedErrorHandler(this.logger),
      );
    if (!emergencySiren) return { emergencySiren, escapeTargetCount };
    const SocketMessagePayload = new MessageBaseDto({
      text: 'Emergency siren DeActivated',
      transactionUUID: generateUUID(),
    });
    //대피자 명단, 메시지 전송
    const messageTypeDto = new CreateFCMMessageTypeDto();
    const messageParam = new CreateFCMMessageDto<EmergencySirenDocument>();
    const dataPayloadDto = new SendEmergencySirenDto({
      resourceType: EmergencySirenSchema.getCollectionName(),
      data: JSON.parse(
        JSON.stringify({
          _id: emergencySiren._id,
          accidentState: emergencySiren.accidentState,
          accidentStateName: emergencySiren.accidentStateName,
        }),
      ),
    });
    messageParam.notification = {
      title: `위급사이렌 상황 종료`,
      body: `위급사이렌 상황 종료`,
    };
    messageParam.webpush = {
      notification: {
        title: `위급사이렌 상황 종료`,
        body: `위급사이렌 상황 종료`,
        lang: 'ko-KR',
        timestamp: Date.now(),
        requireInteraction: true,
        vibrate: [200],
      },
      data: dataPayloadDto,
    };
    messageParam.apns = {
      headers: {
        'apns-expiration': '0',
        'apns-priority': '10',
      },
      payload: {
        aps: {
          contentAvailable: true,
          alert: {
            title: `위급사이렌 상황 종료`,
            body: `위급사이렌 상황 종료`,
          },
          sound: { name: '위급사이렌 사운드', critical: true, volume: 1.0 },
          category: 'EMERGENCY_SIREN_CATEGORY',
        },
        data: dataPayloadDto,
      },
    };
    messageParam.android = {
      priority: AndroidMessagePriorityEnum.high,
      notification: {
        title: `위급사이렌 상황 종료`,
        body: `위급사이렌 상황 종료`,
        priority: FCMNotificationPriorityEnum.max,
      },
      data: dataPayloadDto,
    };
    const escapeTargetUsers =
      await this.emergencySirenTargetUsersService.findEscapeTargetUserByEmergencySirenId(
        emergencySiren._id,
      );
    const userListForToken =
      await this.usersService.findUserTokenListForSendFCMByUserUUIDList(
        escapeTargetUsers.map((user) => user.userUUID),
      );
    if (userListForToken) {
      const nodeENV = this.configService.get('NODE_ENV');
      const dryRun =
        nodeENV === Environment.Local || nodeENV === Environment.Test;

      const androidDeviceToken = userListForToken
        .filter((user: User) => user.deviceToken)
        .map((user: User) => user.deviceToken);
      const appleDeviceToken = userListForToken
        .filter((user: User) => user.appleDeviceToken)
        .map((user: User) => user.appleDeviceToken);
      const webDeviceToken = userListForToken
        .filter((user: User) => user.webDeviceToken)
        .map((user: User) => user.webDeviceToken);
      messageTypeDto.tokens = [].concat(
        androidDeviceToken,
        appleDeviceToken,
        webDeviceToken,
      );
      if (!messageTypeDto.tokens.length) {
        //메시지 전달대상 x
        await Promise.all([
          this.tongPlacesGateway.sendEmergencySirenDeActivated(
            emergencySiren,
            SocketMessagePayload,
          ),
          this.tongPlacesApproveAttendancesGateway.sendEmergencySirenDeActivated(
            emergencySiren,
            SocketMessagePayload,
          ),
        ]);
        return { emergencySiren, escapeTargetCount };
      }
      const message = (await this.fcmService.generateFCMMessage(
        messageParam,
        messageTypeDto,
        FcmMessageTypeEnum.MULTICAST,
        SocketMessagePayload.transactionUUID,
      )) as FCMMulticastMessage<EmergencySirenDocument>;
      await this.fcmService.sendMulticastMessageList(
        [message],
        dryRun,
        null,
        0,
      );
    }
    await Promise.all([
      this.tongPlacesGateway.sendEmergencySirenDeActivated(
        emergencySiren,
        SocketMessagePayload,
      ),
      this.tongPlacesApproveAttendancesGateway.sendEmergencySirenDeActivated(
        emergencySiren,
        SocketMessagePayload,
      ),
    ]);
    return { emergencySiren, escapeTargetCount };
  }
  @ApiOperation({
    summary: `위급 사이렌 단건 상태 조회 API. (모든 유저용)`,
    description: `위급 사이렌 단건 상태 조회 API. (모든 유저용)`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 위급사이렌 데이터.`,
    type: GetEmergencySirenForStateSuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @Get('/tong-places/:tongPlaceUUID/sirens/:emergencySirenId')
  async getEmergencySirenForStateCheck(
    @Param() params: GetEmergencySirenForStateCheckParamsDto,
  ) {
    const emergencySiren =
      await this.emergencySirensService.getEmergencySirenDocumentForCheckState(
        new GetEmergencySirenForStateCheckDto({ ...params }),
      );
    if (!emergencySiren) return { emergencySiren: null };
    return { emergencySiren: emergencySiren.toJSON() };
  }
  @ApiOperation({
    summary: `위급 사이렌 단건 상태 조회 API. (모든 유저용)`,
    description: `위급 사이렌 단건 상태 조회 API. (모든 유저용)`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 위급사이렌 데이터.`,
    type: GetEmergencySirenForStateSuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @Get('/tong-places/:tongPlaceUUID/sirens-in-tong-place')
  async getOneEmergencySirenForStateCheck(
    @Param() params: GetOneEmergencySirenForStateCheckParamsDto,
  ) {
    const emergencySiren =
      await this.emergencySirensService.findOneEmergencySirenDocumentForEmergencySirenGuard(
        params.tongPlaceUUID,
      );
    if (!emergencySiren) return { emergencySiren: null };
    return { emergencySiren: emergencySiren.toJSON() };
  }
  @ApiOperation({
    summary: `위급 사이렌 단건 상태 조회 API. (모든 유저용)`,
    description: `위급 사이렌 단건 상태 조회 API. (모든 유저용)`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 위급사이렌 데이터.`,
    type: GetOneEmergencySirenForEnterSirenPageSuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @Get('/tong-places/:tongPlaceUUID/first-check')
  async getOneEmergencySirenForEnterSirenPage(
    @Param() params: GetOneEmergencySirenForStateCheckParamsDto,
  ) {
    const [emergencySirenSetting, emergencySiren] = await Promise.all([
      this.emergencySirensService.findOneSetting(
        new FindEmergencySirenSettingDto({
          tongPlaceUUID: params.tongPlaceUUID,
        }),
      ),
      this.emergencySirensService.findOneEmergencySirenDocumentForFirstCheck(
        params.tongPlaceUUID,
      ),
    ]);
    if (!emergencySiren) return { emergencySiren: null, emergencySirenSetting };
    return { emergencySiren: emergencySiren.toJSON(), emergencySirenSetting };
  }
  @ApiOperation({
    summary: `위급 사이렌에 대한 대피대상자 리스트 조회 API. (모든 유저용)`,
    description: `위급 사이렌 대한 대피대상자 리스트 조회 API. (모든 유저용)`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 대피 대상자 리스트`,
    type: GetEscapeTargetUsersAPISuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @Get(
    '/tong-places/:tongPlaceUUID/sirens/:emergencySirenId/escape-target-users',
  )
  async getEscapeTargetUsers(
    @Query() query: GetEscapeTargetUsersQueryDto,
    @Param() params: GetEmergencySirenForStateCheckParamsDto,
  ) {
    const paramsDto = new GetEscapeTargetUsersDto({
      ...query,
      ...params,
    });
    return await executeOperationWithTransaction(async (session) => {
      const escapeTargetUsers =
        await this.emergencySirenTargetUsersService.findEscapeTargetUserByEmergencySirenId(
          paramsDto.emergencySirenId,
          session,
        );
      return { escapeTargetUsers };
    }, getSerializedErrorHandler(this.logger));
  }
  @ApiOperation({
    summary: `위급 사이렌에 대한 대피대상자 한명 상세 조회 API. (모든 유저용)`,
    description: `위급 사이렌 대한 대피대상자 한명 상세 조회 API. (모든 유저용)
    위치정보는 최근 점 하나만 내려간다.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 대피 대상자 상세정보`,
    type: GetOneEscapeTargetUserDetailAPISuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @Get(
    '/tong-places/:tongPlaceUUID/sirens/:emergencySirenId/escape-target-users/detail',
  )
  async getOneEscapeTargetUserDetail(
    @Query() query: GetOneEscapeTargetUserDetailQueryDto,
    @Param() params: GetOneEscapeTargetUserDetailParamsDto,
  ) {
    const paramsDto = new GetOneEscapeTargetUserDetailDto({
      ...query,
      ...params,
    });
    return await executeOperationWithTransaction(async (session) => {
      const escapeTargetUser =
        await this.emergencySirenTargetUsersService.getOneEscapeTargetUserForDetail(
          paramsDto,
          false,
          session,
        );
      return { escapeTargetUser };
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `위급 사이렌에 대한 대피대상자 리스트(특정 조직별) 조회 API. (모든 유저용)`,
    description: `위급 사이렌 대한 대피대상자 리스트(특정 조직별) 조회 API. (모든 유저용)`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 대피 대상자 리스트`,
    type: GetEscapeTargetUsersSpecificOrgAPISuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @Get(
    '/tong-places/:tongPlaceUUID/sirens/:emergencySirenId/escape-target-users/organizations',
  )
  async getEscapeTargetUsersSpecificOrg(
    @Query() query: GetEscapeTargetUsersSpecificOrgQueryDto,
    @Param() params: GetEmergencySirenForStateCheckParamsDto,
  ) {
    const paramsDto = new GetEscapeTargetUsersSpecificOrgDto({
      ...query,
      ...params,
    });
    if (!paramsDto.contractorUUID && !paramsDto.partnerCompanyUUID)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} must be a include contractorUUID or partnerCompanyUUID`,
      });
    return await executeOperationWithTransaction(async (session) => {
      const [escapeTargetUsers, totalCount, isEscapedCount, isNotEscapedCount] =
        await this.emergencySirenTargetUsersService.findEscapeTargetUsersSpecificOrg(
          paramsDto,
          session,
        );
      return {
        escapeTargetUsers,
        totalCount,
        isEscapedCount,
        isNotEscapedCount,
      };
    }, getSerializedErrorHandler(this.logger));
  }
  @ApiOperation({
    summary: `위급 사이렌 단건 상세 조회 API. (시공사 관리자용)`,
    description: `위급 사이렌 단건 상세 조회 API. (시공사 관리자용)`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 위급사이렌 단건 상세 데이터.`,
    type: FindOneEmergencySirenDetailForContractorSuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @Get(
    '/contractors/:contractorUUID/tong-places/:tongPlaceUUID/sirens/:emergencySirenId',
  )
  async findOneEmergencySirenDetailForContractor(
    @Param() params: FindOneEmergencySirenDetailForContractorParamsDto,
  ) {
    const findContractorDto = new FindContractorDto();
    findContractorDto.contractorUUID = params.contractorUUID;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { emergencySiren, contractorAggregate, partnerCompanyAggregate } =
          await this.emergencySirensService.findOneEmergencySirenDocumentForDetail(
            new FindOneEmergencySirenDetailForContractorDto({ ...params }),
            session,
          );
        if (!emergencySiren)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist emergency siren`,
          });
        const [contractor, tongPlaceRelatedPartnerCompanies] =
          await Promise.all([
            this.contractorsService.findContractor(
              findContractorDto,
              queryRunner,
            ),
            this.partnerCompanyJoinToTongPlacesService.findPartnerCompanyJoinedTongPlaceWithDeleted(
              new FindPartnerCompanyJoinToTongPlaceDto({
                tongPlaceUUID: params.tongPlaceUUID,
              }),
              queryRunner,
            ),
          ]);
        const contractorAggregateData =
          this.emergencySirensService.getNameMergedContractorAggregateData(
            contractor,
            contractorAggregate,
          );
        const partnerCompanyAggregateData =
          this.emergencySirensService.getNameMergedPartnerCompanyAggregateData(
            tongPlaceRelatedPartnerCompanies,
            partnerCompanyAggregate,
          );
        return {
          emergencySiren: emergencySiren.toJSON(),
          contractorAggregate: contractorAggregateData,
          partnerCompanyAggregate: partnerCompanyAggregateData,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `위급 사이렌 단건 상세 조회 API. (협력사 관리자용)`,
    description: `위급 사이렌 단건 상세 조회 API. (협력사 관리자용)`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 위급사이렌 단건 상세 데이터.`,
    type: FindOneEmergencySirenDetailForPartnerCompanySuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @Get(
    '/partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID/sirens/:emergencySirenId',
  )
  async findOneEmergencySirenDetailForPartnerCompany(
    @Param() params: FindOneEmergencySirenDetailForPartnerCompanyParamsDto,
  ) {
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { emergencySiren, partnerCompanyAggregate } =
          await this.emergencySirensService.findOneEmergencySirenDocumentForDetail(
            new FindOneEmergencySirenDetailForPartnerCompanyDto({ ...params }),
            session,
          );
        if (!emergencySiren)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist emergency siren`,
          });
        const tongPlaceRelatedPartnerCompanies =
          await this.partnerCompanyJoinToTongPlacesService.findPartnerCompanyJoinedTongPlaceWithDeleted(
            new FindPartnerCompanyJoinToTongPlaceDto({
              tongPlaceUUID: params.tongPlaceUUID,
            }),
            queryRunner,
          );
        const partnerCompanyAggregateData = tongPlaceRelatedPartnerCompanies
          .map((partnerCompany: PartnerCompany) => {
            const existAggregate = partnerCompanyAggregate.find(
              (aggregateResultItem) =>
                aggregateResultItem.partnerCompanyUUID === partnerCompany.uuid,
            );
            if (!existAggregate) return;
            return Object.assign(existAggregate, {
              name: partnerCompany.name,
            });
          })
          .filter(
            (result: PartnerCompanyEvacueeCountReformatItemType | undefined) =>
              result !== undefined,
          );
        return {
          emergencySiren: emergencySiren.toJSON(),
          partnerCompanyAggregate: partnerCompanyAggregateData,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `위급 사이렌 단건 상세 조회 API. (앱에서 모든 유저가 호출 가능)`,
    description: `위급 사이렌 단건 상세 조회 API. (앱에서 모든 유저가 호출 가능)`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 위급사이렌 단건 상세 데이터.`,
    type: FindOneEmergencySirenDetailForPartnerCompanySuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @Get('/tong-places/:tongPlaceUUID/sirens/:emergencySirenId/detail-for-app')
  async findOneEmergencySirenDetailForTongPlace(
    @Param() params: FindOneEmergencySirenDetailForTongPlaceParamsDto,
  ) {
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
            {},
            queryRunner,
          );
        const contractor = await tongPlace.contractor;
        const { emergencySiren, contractorAggregate, partnerCompanyAggregate } =
          await this.emergencySirensService.findOneEmergencySirenDocumentForDetail(
            new FindOneEmergencySirenDetailForContractorDto({
              ...params,
              contractorUUID: contractor.uuid,
            }),
            session,
          );
        if (!emergencySiren)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist emergency siren`,
          });
        const tongPlaceRelatedPartnerCompanies =
          await this.partnerCompanyJoinToTongPlacesService.findPartnerCompanyJoinedTongPlaceWithDeleted(
            new FindPartnerCompanyJoinToTongPlaceDto({
              tongPlaceUUID: params.tongPlaceUUID,
            }),
            queryRunner,
          );
        const contractorAggregateData =
          this.emergencySirensService.getNameMergedContractorAggregateData(
            contractor,
            contractorAggregate,
          );
        const partnerCompanyAggregateData =
          this.emergencySirensService.getNameMergedPartnerCompanyAggregateData(
            tongPlaceRelatedPartnerCompanies,
            partnerCompanyAggregate,
          );
        return {
          emergencySiren: emergencySiren.toJSON(),
          contractorAggregate: contractorAggregateData,
          partnerCompanyAggregate: partnerCompanyAggregateData,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `위급 사이렌 단건 상세 조회 API(전체 보기. 출근유저 없는 회사도). (앱에서 모든 유저가 호출 가능)`,
    description: `위급 사이렌 단건 상세 조회 API(전체 보기, 출근유저 없는 회사도). (앱에서 모든 유저가 호출 가능)`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 위급사이렌 단건 상세 데이터.`,
    type: FindOneEmergencySirenDetailForPartnerCompanySuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @Get(
    '/tong-places/:tongPlaceUUID/sirens/:emergencySirenId/detail-for-app/not-attendances',
  )
  async findOneEmergencySirenDetailForTongPlaceIncludeNotAttendancesCompanies(
    @Param() params: FindOneEmergencySirenDetailForTongPlaceParamsDto,
  ) {
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
            {},
            queryRunner,
          );
        const contractor = await tongPlace.contractor;
        const { emergencySiren, contractorAggregate, partnerCompanyAggregate } =
          await this.emergencySirensService.findOneEmergencySirenDocumentForDetail(
            new FindOneEmergencySirenDetailForContractorDto({
              ...params,
              contractorUUID: contractor.uuid,
            }),
            session,
          );
        if (!emergencySiren)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist emergency siren`,
          });
        const tongPlaceRelatedPartnerCompanies =
          await this.partnerCompanyJoinToTongPlacesService.findPartnerCompanyJoinedTongPlaceWithDeleted(
            new FindPartnerCompanyJoinToTongPlaceDto({
              tongPlaceUUID: params.tongPlaceUUID,
            }),
            queryRunner,
          );
        const contractorAggregateData =
          this.emergencySirensService.getNameMergedContractorAggregateData(
            contractor,
            contractorAggregate,
            true,
          );
        const partnerCompanyAggregateData =
          this.emergencySirensService.getNameMergedPartnerCompanyAggregateData(
            tongPlaceRelatedPartnerCompanies,
            partnerCompanyAggregate,
            true,
          );
        return {
          emergencySiren: emergencySiren.toJSON(),
          contractorAggregate: contractorAggregateData,
          partnerCompanyAggregate: partnerCompanyAggregateData,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `위급 사이렌 대피 대상자의 위치정보 업데이트 하는 API.`,
    description: `위급 사이렌 대피 대상자의 위치정보 업데이트  하는 API`,
  })
  @ApiCreatedResponse({
    description: `수정 성공. 수정된 대피 대상자 정보.`,
    type: GetEscapeTargetUserAPISuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Patch('/sirens/:emergencySirenId/escape-targets/locations')
  async addLocationsToEscapeTargetUser(
    @Param() params: AddLocationsToEscapeTargetUserParamsDto,
    @Body() body: AddLocationsToEscapeTargetUserBodyDto,
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    const paramsDto = new AddLocationsToEscapeTargetUserDto({
      emergencySirenId: params.emergencySirenId,
      points: body.points,
      userUUID,
    });
    const result = await executeOperationWithTransaction(async (session) => {
      const escapeTargetUser =
        await this.emergencySirenTargetUsersService.addLocationHistoryToUser(
          paramsDto,
          session,
        );
      if (!escapeTargetUser)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist in escape target user list`,
        });
      return { escapeTargetUser };
    }, getSerializedErrorHandler(this.logger));
    await this.tongPlacesApproveAttendancesGateway.broadCastLocationUpdatedSingleEscapeTargetInfo(
      result.escapeTargetUser,
    );
    return result;
  }
  @ApiOperation({
    summary: `위급 사이렌 대피 대상자의 대피상태 업데이트 하는 API.`,
    description: `위급 사이렌 대피 대상자의 대피상태 업데이트  하는 API`,
  })
  @ApiCreatedResponse({
    description: `수정 성공. 수정된 대피 대상자 정보.`,
    type: GetEscapeIsEscapeUpdateTargetUserAPISuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Patch('/sirens/:emergencySirenId/escape-targets/escape-state')
  async updateEscapeStateToEscapeTargetUser(
    @Param() params: UpdateEscapeStateToEscapeTargetUserParamsDto,
    @Body() body: UpdateEscapeStateToEscapeTargetUserBodyDto,
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    const paramsDto = new UpdateEscapeStateToEscapeTargetUserDto({
      emergencySirenId: params.emergencySirenId,
      isEscape: body.isEscape,
      userUUID,
    });
    const result = await executeOperationWithTransaction(async (session) => {
      const escapeTargetUser =
        await this.emergencySirenTargetUsersService.updateEscapeStateToUser(
          paramsDto,
          session,
        );
      if (!escapeTargetUser)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist in escape target user list`,
        });
      const { emergencySirenDocument } =
        await this.emergencySirensService.findOneEmergencySirenDocumentWithAggregatedEscapeTargetCount(
          escapeTargetUser.emergencySiren as Types.ObjectId,
          session,
        );
      const emergencySirenSetting =
        await this.emergencySirensService.findOneSetting(
          new FindEmergencySirenSettingDto({
            tongPlaceUUID: emergencySirenDocument.tongPlaceUUID,
          }),
        );
      return {
        emergencySirenDocument,
        escapeTargetUser,
        emergencySirenSetting,
      };
    }, getSerializedErrorHandler(this.logger));
    await this.tongPlacesApproveAttendancesGateway.broadCastIsEscapeUpdatedSingleEscapeTargetInfo(
      result,
    );
    return result;
  }

  @ApiOperation({
    summary: `위급 사이렌 리스트(대피 대상자 관련 카운팅 포함된) 와 설정정보 조회 API. (시공사 관리자용)`,
    description: `위급 사이렌 리스트(대피 대상자 관련 카운팅 포함된) 와 설정정보 조회 API. (시공사 관리자용)`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 위급사이렌 설정 데이터.`,
    type: FindEmergencySirensWithAggregatedEscapeTargetCountSuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Get('/contractors/:contractorUUID/tong-places/:tongPlaceUUID/siren-list')
  async findContractorEmergencySirenListWithAggregatedEscapeTargetCount(
    @Query() query: FindEmergencySirensQueryDto,
    @Param() params: FindEmergencySirensParamsDto,
  ) {
    const { page, count } = query;
    const { contractorUUID, tongPlaceUUID } = params;
    const paramsDto = new FindEmergencySirensDto({
      contractorUUID,
      tongPlaceUUID,
      page,
      count,
    });
    const findEmergencySirenSettingDto = new FindEmergencySirenSettingDto({
      contractorUUID,
      tongPlaceUUID,
    });
    const setting = await this.emergencySirensService.findOneSetting(
      findEmergencySirenSettingDto,
    );
    const { emergencySirenDocuments, totalCount } =
      await executeOperationWithTransaction(async (session) => {
        return await this.emergencySirensService.findEmergencySirenDocumentsWithAggregatedEscapeTargetCount(
          paramsDto,
          session,
        );
      }, getSerializedErrorHandler(this.logger));
    return {
      list: emergencySirenDocuments,
      setting,
      totalCount,
    };
  }

  @ApiOperation({
    summary: `위급 사이렌 리스트(대피 대상자 관련 카운팅 포함된) 와 설정정보 조회 API. (협력사 관리자용)`,
    description: `위급 사이렌 리스트(대피 대상자 관련 카운팅 포함된) 와 설정정보 조회 API. (협력사 관리자용)`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 위급사이렌 설정 데이터.`,
    type: FindEmergencySirensWithAggregatedEscapeTargetCountSuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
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
  @Get(
    '/partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID/siren-list',
  )
  async findPartnerCompanyEmergencySirenListWithAggregatedEscapeTargetCount(
    @Query() query: FindEmergencySirensQueryDto,
    @Param() params: FindPartnerCompanyEmergencySirensParamsDto,
  ) {
    const { page, count } = query;
    const { tongPlaceUUID } = params;
    const paramsDto = new FindEmergencySirensDto({
      tongPlaceUUID,
      page,
      count,
    });
    const findEmergencySirenSettingDto = new FindEmergencySirenSettingDto({
      tongPlaceUUID,
    });
    const setting = await this.emergencySirensService.findOneSetting(
      findEmergencySirenSettingDto,
    );
    const { emergencySirenDocuments, totalCount } =
      await executeOperationWithTransaction(async (session) => {
        return await this.emergencySirensService.findEmergencySirenDocumentsWithAggregatedEscapeTargetCount(
          paramsDto,
          session,
        );
      }, getSerializedErrorHandler(this.logger));
    return {
      list: emergencySirenDocuments,
      setting,
      totalCount,
    };
  }

  @ApiOperation({
    summary: `위급 사이렌 설정 생성 API. (시공사, 현장 UUID)`,
    description: `위급 사이렌 설정 생성 API.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공. 생성된 위급사이렌 설정 데이터.`,
    type: EmergencySirenCreateSuccessResponse,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
        maxCount: EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT,
      },
    ]),
  )
  @Post('settings/contractors/:contractorUUID/tong-places/:tongPlaceUUID')
  async createSettingByContractorRole(
    @Param() params: CreateEmergencySirenSettingByContractorRoleParamsDto,
    @Body() body: CreateEmergencySirenSettingBodyDto,
    @UploadedFiles()
    files: {
      images: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    if (
      !this.emergencySirensService.isValidInitiateDateParameters(
        body.possibleInitiateStartedAt,
        body.possibleInitiateEndedAt,
      )
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.possibleInitiateStartedAt} must be before ${body.possibleInitiateEndedAt}`,
      });

    const paramsDto = new CreateEmergencySirenSettingByContractorRoleDto({
      ...params,
      ...body,
    });
    const createImagesParams = [];
    if (files && files.images && files.images.length) {
      const uploadedFiles = await Promise.all(
        files.images.map((image) => {
          const uploadSingleFileParamsDto = new UploadSingleFileParamsDto({
            bucket: this.configService.get('S3BUCKET_PUBLIC'),
            file: image,
            prefix: TONG_PLACE_PREFIX,
            resourceUUID: params.tongPlaceUUID,
          });
          return this.multerService.uploadPublicFile(uploadSingleFileParamsDto);
        }),
      );
      files.images.forEach((file, index) => {
        const createFileDto = new CreateFileDto({
          name: file.fieldname,
          type: FILE_ENUM.TONG_PLACE_FILE,
          url: uploadedFiles[index],
          userUUID: requester.uuid,
        });
        createImagesParams.push(createFileDto);
      });
    }
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const createdFiles = await Promise.all(
          createImagesParams.map((fileParam) =>
            this.filesService.createFile(fileParam, queryRunner),
          ),
        );
        if (createdFiles && createdFiles.length) {
          paramsDto.images = createdFiles;
          const createdSetting =
            await this.emergencySirensService.createSetting(
              paramsDto,
              queryRunner,
            );
          return { emergencySirenSetting: createdSetting };
        }
        const createdSetting = await this.emergencySirensService.createSetting(
          paramsDto,
          queryRunner,
        );
        return { emergencySirenSetting: createdSetting };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `위급 사이렌 설정 생성 API. (현장 UUID)`,
    description: `위급 사이렌 설정 생성 API.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공. 생성된 위급사이렌 설정 데이터.`,
    type: EmergencySirenCreateSuccessResponse,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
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
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: FILE_KEY_IMAGES,
        maxCount: EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT,
      },
    ]),
  )
  @Post('settings/tong-places/:tongPlaceUUID')
  async createSettingByTongPlaceRole(
    @Param() params: CreateEmergencySirenSettingBaseParamsDto,
    @Body() body: CreateEmergencySirenSettingBodyDto,
    @UploadedFiles()
    files: {
      images: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    if (
      !this.emergencySirensService.isValidInitiateDateParameters(
        body.possibleInitiateStartedAt,
        body.possibleInitiateEndedAt,
      )
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.possibleInitiateStartedAt} must be before ${body.possibleInitiateEndedAt}`,
      });

    const createImagesParams = [];
    if (files && files.images && files.images.length) {
      const uploadedFiles = await Promise.all(
        files.images.map((image) => {
          const uploadSingleFileParamsDto = new UploadSingleFileParamsDto({
            bucket: this.configService.get('S3BUCKET_PUBLIC'),
            file: image,
            prefix: TONG_PLACE_PREFIX,
            resourceUUID: params.tongPlaceUUID,
          });
          return this.multerService.uploadPublicFile(uploadSingleFileParamsDto);
        }),
      );
      files.images.forEach((file, index) => {
        const createFileDto = new CreateFileDto({
          name: file.fieldname,
          type: FILE_ENUM.TONG_PLACE_FILE,
          url: uploadedFiles[index],
          userUUID: requester.uuid,
        });
        createImagesParams.push(createFileDto);
      });
    }
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
            {},
            queryRunner,
          );
        const contractor = await tongPlace.contractor;
        if (!contractor)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid tong place. emergency siren setting must be include contractor`,
          });
        const paramsDto = new CreateEmergencySirenSettingByContractorRoleDto({
          ...params,
          ...body,
          contractorUUID: contractor.uuid,
        });
        const createdFiles = await Promise.all(
          createImagesParams.map((fileParam) =>
            this.filesService.createFile(fileParam, queryRunner),
          ),
        );
        if (createdFiles && createdFiles.length) {
          paramsDto.images = createdFiles;
          const createdSetting =
            await this.emergencySirensService.createSetting(
              paramsDto,
              queryRunner,
            );
          return { emergencySirenSetting: createdSetting };
        }
        const createdSetting = await this.emergencySirensService.createSetting(
          paramsDto,
          queryRunner,
        );
        return { emergencySirenSetting: createdSetting };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  findAllSettings() {
    return this.emergencySirensService.findAllSettings();
  }

  @ApiOperation({
    summary: `위급 사이렌 설정 조회 API. (시공사 관리자용)`,
    description: `위급 사이렌 설정 수정 API. (시공사 관리자용)`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 위급사이렌 설정 데이터.`,
    type: EmergencySirenSettingDefaultSuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('settings/contractor/:contractorUUID/tong-places/:tongPlaceUUID')
  async findOneContractorEmergencySirenSetting(
    @Param() params: FindEmergencySirenSettingByContractorParamsDto,
  ) {
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const existSetting = await this.emergencySirensService.findOneSetting(
          new FindEmergencySirenSettingDto({ ...params }),
        );
        if (existSetting) return existSetting;
        const tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
            {},
            queryRunner,
          );
        const current = new Date();
        const defaultSettingDto =
          new CreateEmergencySirenSettingByContractorRoleDto({
            emergencyShelterCoordinates: undefined,
            contractorUUID: params.contractorUUID,
            tongPlaceUUID: tongPlace.uuid,
            emergencyShelter: '미지정',
            possibleInitiateStartedAt: moment
              .tz(current, tongPlace.timeZoneLocale)
              .startOf('day')
              .toDate(),
            possibleInitiateEndedAt: moment
              .tz(current, tongPlace.timeZoneLocale)
              .endOf('day')
              .toDate(),
            initiateMode: EmergencySettingsMode.ALL_DAYS,
            initiateModeNumber: EmergencySettingsModeNumber.ALL_DAYS,
          });
        const createdSetting = await this.emergencySirensService.createSetting(
          defaultSettingDto,
          queryRunner,
        );
        return createdSetting;
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `위급 사이렌 설정 조회 API. (협력사 관리자용)`,
    description: `위급 사이렌 설정 수정 API. (협력사 관리자용)`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 위급사이렌 설정 데이터.`,
    type: EmergencySirenSettingDefaultSuccessResponse,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get(
    'settings/partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID',
  )
  async findOnePartnerCompanyEmergencySirenSetting(
    @Param() params: FindEmergencySirenSettingByPartnerCompanyParamsDto,
  ) {
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const existSetting = await this.emergencySirensService.findOneSetting(
          new FindEmergencySirenSettingDto({
            tongPlaceUUID: params.tongPlaceUUID,
          }),
        );
        if (existSetting) return existSetting;
        const tongPlace =
          await this.tongPlacesService.findOneTongPlaceWithContractor(
            new FindTongPlaceDto({ tongPlaceUUID: params.tongPlaceUUID }),
            queryRunner,
          );
        const contractor = await tongPlace.contractor;
        const current = new Date();
        const defaultSettingDto =
          new CreateEmergencySirenSettingByContractorRoleDto({
            emergencyShelterCoordinates: undefined,
            contractorUUID: contractor.uuid,
            tongPlaceUUID: tongPlace.uuid,
            emergencyShelter: '미지정',
            possibleInitiateStartedAt: moment
              .tz(current, tongPlace.timeZoneLocale)
              .startOf('day')
              .toDate(),
            possibleInitiateEndedAt: moment
              .tz(current, tongPlace.timeZoneLocale)
              .endOf('day')
              .toDate(),
            initiateMode: EmergencySettingsMode.ALL_DAYS,
            initiateModeNumber: EmergencySettingsModeNumber.ALL_DAYS,
          });
        const createdSetting = await this.emergencySirensService.createSetting(
          defaultSettingDto,
          queryRunner,
        );
        return createdSetting;
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `위급 사이렌 수정 API.`,
    description: `위급 사이렌 수정 API.`,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 위급사이렌 설정 데이터.`,
    type: EmergencySirenCreateSuccessResponse,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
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
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: FILE_KEY_IMAGES,
        maxCount: EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT,
      },
    ]),
  )
  @Patch('settings/:tongPlaceUUID')
  async updateSettings(
    @Param() params: UpdateEmergencySirenSettingParamsDto,
    @Body() body: UpdateEmergencySirenSettingBodyDto,
    @UploadedFiles()
    files: {
      images: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const createImagesParams = [];
    if (files && files.images && files.images.length) {
      const uploadedFiles = await Promise.all(
        files.images.map((image) => {
          const uploadSingleFileParamsDto = new UploadSingleFileParamsDto({
            bucket: this.configService.get('S3BUCKET_PUBLIC'),
            file: image,
            prefix: TONG_PLACE_PREFIX,
            resourceUUID: params.tongPlaceUUID,
          });
          return this.multerService.uploadPublicFile(uploadSingleFileParamsDto);
        }),
      );
      files.images.forEach((file, index) => {
        const createFileDto = new CreateFileDto({
          name: file.fieldname,
          type: FILE_ENUM.TONG_PLACE_FILE,
          url: uploadedFiles[index],
          userUUID: requester.uuid,
        });
        createImagesParams.push(createFileDto);
      });
    }
    const removeImagesParams = [];
    if (body.removeImageFileUUIDList) {
      const findRemovedFiles = await Promise.all(
        body.removeImageFileUUIDList.map((item) => {
          const findFileParams = new FindFileDto({
            fileUUID: item,
          });
          return this.filesService.findOneFile(findFileParams);
        }),
      );
      findRemovedFiles.forEach((item) => removeImagesParams.push(item));
    }
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
            {},
            queryRunner,
          );
        const contractor = await tongPlace.contractor;
        if (!contractor)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid tong place. emergency siren setting must be include contractor`,
          });
        const paramsDto = new UpdateEmergencySirenSettingDto({
          ...params,
          ...body,
          contractorUUID: contractor.uuid,
        });

        if (paramsDto.initiateMode === EmergencySettingsMode.NONE) {
          paramsDto.initiateMode = EmergencySettingsMode.ALL_DAYS;
          paramsDto.initiateModeNumber = EmergencySettingsModeNumber.ALL_DAYS;
        }
        if (removeImagesParams.length) {
          paramsDto.removeImages = removeImagesParams;
        }
        const createdFiles = await Promise.all(
          createImagesParams.map((fileParam) =>
            this.filesService.createFile(fileParam, queryRunner),
          ),
        );
        if (createdFiles && createdFiles.length) {
          paramsDto.images = createdFiles;
          const emergencySirenSetting =
            await this.emergencySirensService.updateSettings(
              paramsDto,
              this.filesService,
              queryRunner,
            );
          return { emergencySirenSetting };
        }
        const emergencySirenSetting =
          await this.emergencySirensService.updateSettings(
            paramsDto,
            this.filesService,
            queryRunner,
          );
        return { emergencySirenSetting };
      },
      getSerializedErrorHandler(this.logger),
    );
  }
}
