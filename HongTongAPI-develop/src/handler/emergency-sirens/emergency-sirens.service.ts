import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  CheckHolidayDto,
  CreateEmergencySirenDto,
  CreateEmergencySirenSettingBaseDto,
  CreateEscapeTargetListDto,
} from './dto/create-emergency-siren.dto';
import {
  DeactivateEmergencySirenDto,
  UpdateEmergencySirenSettingDto,
} from './dto/update-emergency-siren.dto';
import {
  ClientSession,
  FilterQuery,
  Model,
  PipelineStage,
  Types,
  UpdateQuery,
} from 'mongoose';
import {
  FCMSendTransactionDocument,
  FcmSendTransactionSchema,
} from './schemas/fcm-send-transaction.schema';
import {
  EmergencySirenSendTransactionDocument,
  EmergencySirenSendTransactionSchema,
} from './schemas/emergency-siren-send-transaction.schema';
import {
  EmergencySirenDocument,
  EmergencySirenSchema,
} from './schemas/emergency-siren.schema';
import { EMERGENCY_SIREN_SETTINGS_REPOSITORY } from '../../constants/ProvideConstants';
import { EmergencySirenSettingsEntity } from './entities/emergency-siren-setting.entity';
import {
  EscapeTargetDocument,
  EscapeTargetSchema,
} from './schemas/escape-target.schema';
import { FindManyOptions, QueryRunner, Repository } from 'typeorm';
import { instanceToPlain } from 'class-transformer';
import {
  EmergencySettingDefaultSelect,
  EmergencySirenSettingWithFileSelect,
} from './constants/emergency-setting.default-select';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { FilesService } from '../files/files.service';
import { FindFileDto } from '../files/dto/find-file.dto';
import { EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT } from '../../constants/VarcharConstants';
import { File } from '../files/entities/file.entity';
import {
  FindEmergencySirensDto,
  FindEmergencySirenSettingDto,
  FindOneEmergencySirenDetailForContractorDto,
  FindOneEmergencySirenDetailForPartnerCompanyDto,
  FindOneEmergencySirenDetailForTongPlaceDto,
  FindOneEmergencySirenDto,
  FindTongPlaceEmergencySirensParamsDto,
  GetEmergencySirenForStateCheckDto,
} from './dto/find-emergency-siren.dto';

import {
  EmergencySettingsMode,
  EmergencySettingsModeNumber,
} from './enum/emergency-settings.enum';

import { User } from '../users/entities/user.entity';
import { GetPageNo, GetTakeNo } from '../../utils/PageNationUtils';
import {
  EmergencySirenDocumentDefaultFilter,
  EmergencySirenDocumentForCheckStateFilter,
  EmergencySirenDocumentForFirstCheckFilter,
  EmergencySirenDocumentInListFilter,
} from './constants/emergency-siren-document.filter';
import {
  contractorEvacueeCountResultItemType,
  evacueeCountAggregationResultItemType,
  findEmergencySirenDocumentsReturnType,
  findOneEmergencySirenDocumentForDetailReturnType,
  PartnerCompanyEvacueeCountReformatItemType,
  partnerCompanyEvacueeCountResultItemType,
} from './interface/emergency-siren-service-method-return-type';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { NationalHolidaysService } from '../national-holidays/national-holidays.service';
import { GetNationalHolliDaysTimeZoneDto } from '../national-holidays/dto/get-national-holiday.dto';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import {
  FindContractorPermissionProfileForSendEmergencySirenDto,
  FindPartnerCompanyPermissionProfileForSendEmergencySirenDto,
} from '../permissions/dto/find-permission-profile.dto';
import { PermissionProfileAndAttendanceInfoTypeEnum } from '../documents/schemas/review-item.schema';
import { HongTongPermissionProfileEntity } from '../../base/hongTongBaseEntity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { AccidentState, AccidentStateName } from './enum/emergency-siren.enum';
import { uniqBy } from 'lodash';
import { generateJobTitleStringWithJobTitle } from '../documents/utils/generate-job-title-string';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import * as moment from 'moment-timezone';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { EscapeTargetDocumentSirenGuardDefaultFilter } from '../message-gate-way/constants/escape-target-document.filter';

@Injectable()
export class EmergencySirensService {
  constructor(
    @Inject(FcmSendTransactionSchema.getModelInjectName())
    private readonly fcmSendTransactionDocumentModel: Model<FCMSendTransactionDocument>,
    @Inject(EmergencySirenSendTransactionSchema.getModelInjectName())
    private readonly emergencySirenSendTransactionDocumentModel: Model<EmergencySirenSendTransactionDocument>,
    @Inject(EmergencySirenSchema.getModelInjectName())
    private readonly emergencySirenDocumentModel: Model<EmergencySirenDocument>,
    @Inject(EscapeTargetSchema.getModelInjectName())
    private readonly escapeTargetDocumentModel: Model<EscapeTargetDocument>,
    @Inject(EMERGENCY_SIREN_SETTINGS_REPOSITORY)
    private readonly emergencySirenSettingsEntityRepository: Repository<EmergencySirenSettingsEntity>,
  ) {}
  async createSetting(
    createEmergencySirenSettingDto: CreateEmergencySirenSettingBaseDto,
    queryRunner?: QueryRunner,
  ) {
    const params = instanceToPlain(createEmergencySirenSettingDto);

    if (params.initiateMode === EmergencySettingsMode.NONE) {
      params.initiateMode = EmergencySettingsMode.ALL_DAYS;
      params.initiateModeNumber = EmergencySettingsModeNumber.ALL_DAYS;
    }
    if (queryRunner) {
      const settingEntity = queryRunner.manager.create(
        EmergencySirenSettingsEntity,
        params,
      );
      await queryRunner.manager.save(
        EmergencySirenSettingsEntity,
        settingEntity,
      );
      return settingEntity;
    }
    const settingEntity =
      this.emergencySirenSettingsEntityRepository.create(params);
    await this.emergencySirenSettingsEntityRepository.save(settingEntity);
    return settingEntity;
  }

  //initiate mode 확인하는 함수
  isAllDayMode(checkMode: EmergencySettingsMode) {
    return (
      checkMode === EmergencySettingsMode.ALL_DAYS ||
      checkMode === EmergencySettingsMode.NONE
    );
  }
  isWeekDaysOnlyMode(checkMode: EmergencySettingsMode) {
    return checkMode === EmergencySettingsMode.WEEK_DAYS_ONLY;
  }
  isValidInitiateDateParameters(
    possibleInitiateStartedAt: Date,
    possibleInitiateEndedAt: Date,
  ) {
    return moment
      .tz(possibleInitiateStartedAt, 'utc')
      .isBefore(moment.tz(possibleInitiateEndedAt, 'utc'));
  }

  checkInitiateMode(checkMode: EmergencySettingsMode): {
    isAllDay: boolean;
    isWeekDaysOnly: boolean;
  } {
    if (this.isAllDayMode(checkMode)) {
      return {
        isAllDay: true,
        isWeekDaysOnly: false,
      };
    } else if (this.isWeekDaysOnlyMode(checkMode)) {
      return {
        isAllDay: false,
        isWeekDaysOnly: true,
      };
    }
    return {
      isAllDay: false,
      isWeekDaysOnly: false,
    };
  }

  //주말+공휴일인지 확인하는 함수
  async checkHoliday(params: CheckHolidayDto) {
    const tongPlaceDayMoment = params.tongPlaceDayMoment;
    const tongPlaceHoliday = params.tongPlaceHoliday;
    if (
      tongPlaceDayMoment.getDay() === 0 ||
      tongPlaceDayMoment.getDay() === 6
    ) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} cannot create Emergency Siren due to weekend issue`,
      });
    }

    tongPlaceHoliday.nationalHolliDays.forEach((holiday) => {
      if (holiday.holyDayLocalUTC0.getTime() === tongPlaceDayMoment.getTime()) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} cannot create Emergency Siren due to national holiday issue`,
        });
      }
    });
    return params;
  }

  //위급사이렌 생성하는 함수
  //추후 위급사이렌 발동된 시공사 관리자만 해제 가능하게 설정해야 함
  async createEmergencySiren(
    params: CreateEmergencySirenDto,
    session?: ClientSession,
  ) {
    const saveParams = instanceToPlain(params);
    const emergencySiren = new this.emergencySirenDocumentModel({
      ...saveParams,
    });
    return await emergencySiren.save({ session });
  }
  async createWeekDaysEmergencySiren(
    params: CreateEmergencySirenDto,
    tongPlacesService: TongPlacesService,
    nationalHolidaysService: NationalHolidaysService,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const tongPlaceEntity =
      await tongPlacesService.findOneTongPlaceByTongPlaceUUID(
        params.tongPlaceUUID,
        {},
        queryRunner,
      );
    const holidayDto = new GetNationalHolliDaysTimeZoneDto();
    holidayDto.timeZoneLocale = tongPlaceEntity.timeZoneLocale;
    const tongPlaceHoliday =
      await nationalHolidaysService.getPublicHolidaysByTimeZone(
        holidayDto,
        queryRunner,
      );
    const tongPlaceDayMoment = params.initiatedAtLocal;
    const checkHolidayDto = new CheckHolidayDto();
    checkHolidayDto.tongPlaceDayMoment = tongPlaceDayMoment;
    checkHolidayDto.tongPlaceHoliday = tongPlaceHoliday;
    await this.checkHoliday(checkHolidayDto);
    return await this.createEmergencySiren(params, session);
  }

  //대피자 명단 만드는 함수, 유저가 속한 시공사/협력사의 UUID가 포함되어 있음
  async createEscapeTarget(user: User, params: CreateEscapeTargetListDto) {
    return new this.escapeTargetDocumentModel({
      contractorUUID: params.contractorUUID,
      partnerCompanyUUID: params.partnerCompanyUUID,
      tongPlaceUUID: params.tongPlaceUUID,
      emergencySiren: params.emergencySiren,
      userUUID: user.uuid,
      phone: user.phone,
      userName: user.profile.name,
      jobTitle: params.jobTitle,
      affiliatedCompany: params.affiliatedCompany,
      permissionProfileUUID: params.permissionProfileUUID,
      permissionProfileType: params.permissionProfileType,
      attendanceAtLocal: params.attendanceAtLocal,
      isEscape: false, // default = false
    });
  }

  async createEscapeTargetByTongPlaceAttendances(
    tongPlaceUUID: string,
    tongPlaceAttendances: TongPlaceAttendance[],
    emergencySirenDocument: EmergencySirenDocument,
    contractorPermissionProfilesService: ContractorPermissionProfilesService,
    partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const preparedParams = new Map<string, CreateEscapeTargetListDto>();
    const contractorPermissionProfileParams =
      new Array<FindContractorPermissionProfileForSendEmergencySirenDto>();
    const partnerCompanyPermissionProfileParams =
      new Array<FindPartnerCompanyPermissionProfileForSendEmergencySirenDto>();
    tongPlaceAttendances.map(async (tongPlaceAttendance) => {
      const user = tongPlaceAttendance.user as User;
      const targetListDto = new CreateEscapeTargetListDto();
      targetListDto.tongPlaceUUID = tongPlaceUUID;
      targetListDto.userUUID = user.uuid;
      targetListDto.userName = user.profile.name;
      targetListDto.emergencySiren = emergencySirenDocument;
      targetListDto.jobTitle = generateJobTitleStringWithJobTitle(
        tongPlaceAttendance.jobTitle,
      );
      targetListDto.affiliatedCompany = tongPlaceAttendance.affiliatedCompany;
      if (tongPlaceAttendance.contractorUUID)
        targetListDto.role = USER_TYPE[tongPlaceAttendance.contractorRole];
      else if (tongPlaceAttendance.partnerCompanyUUID)
        targetListDto.role = USER_TYPE[tongPlaceAttendance.partnerCompanyRole];
      targetListDto.attendanceAtLocal = tongPlaceAttendance.attendanceDateLocal;
      preparedParams.set(user.uuid, targetListDto);
      if (tongPlaceAttendance.contractorUUID) {
        contractorPermissionProfileParams.push(
          new FindContractorPermissionProfileForSendEmergencySirenDto({
            userUUID: user.uuid,
            contractorUUID: tongPlaceAttendance.contractorUUID,
          }),
        );
        return;
      }
      if (tongPlaceAttendance.partnerCompanyUUID) {
        partnerCompanyPermissionProfileParams.push(
          new FindPartnerCompanyPermissionProfileForSendEmergencySirenDto({
            userUUID: user.uuid,
            partnerCompanyUUID: tongPlaceAttendance.partnerCompanyUUID,
          }),
        );
        return;
      }
    });
    const [contractorPermissionProfiles, partnerCompanyPermissionProfiles] =
      await Promise.all([
        contractorPermissionProfilesService.findForSendEmergencySiren(
          contractorPermissionProfileParams,
          queryRunner,
        ),
        partnerCompanyPermissionProfilesService.findForSendEmergencySiren(
          partnerCompanyPermissionProfileParams,
          queryRunner,
        ),
      ]);
    const escapeTargetList = this.createEscapeTargetByPermissionProfiles(
      preparedParams,
      uniqBy(
        [...contractorPermissionProfiles, ...partnerCompanyPermissionProfiles],
        'userUUID',
      ),
    );
    const escapeTargetCount = escapeTargetList.length;
    const tasks = [];
    while (escapeTargetList.length > 0) {
      tasks.push(
        this.escapeTargetDocumentModel.insertMany(
          escapeTargetList.splice(0, 1000),
          { session },
        ),
      );
    }
    const insertedResult = await Promise.all(tasks);
    return { escapeTargetList: insertedResult.flat(), escapeTargetCount };
  }
  createEscapeTargetByPermissionProfiles(
    params: Map<string, CreateEscapeTargetListDto>,
    permissionProfiles: HongTongPermissionProfileEntity[],
  ) {
    return permissionProfiles
      .map((permissionProfile: HongTongPermissionProfileEntity) => {
        if (
          !(permissionProfile instanceof ContractorPermissionProfile) &&
          !(permissionProfile instanceof PartnerCompanyPermissionProfile)
        )
          return;
        if (!params.has(permissionProfile.userUUID)) return;
        const targetListDto = params.get(permissionProfile.userUUID);
        if (permissionProfile instanceof ContractorPermissionProfile) {
          targetListDto.contractorUUID = permissionProfile.contractorUUID;
          targetListDto.permissionProfileType =
            PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
        } else {
          targetListDto.partnerCompanyUUID =
            permissionProfile.partnerCompanyUUID;
          targetListDto.permissionProfileType =
            PermissionProfileAndAttendanceInfoTypeEnum.PartnerCompanyPermissionProfile;
        }
        targetListDto.permissionProfileUUID = permissionProfile.uuid;
        targetListDto.phone = permissionProfile.phone;

        return new this.escapeTargetDocumentModel({
          contractorUUID: targetListDto.contractorUUID,
          partnerCompanyUUID: targetListDto.partnerCompanyUUID,
          tongPlaceUUID: targetListDto.tongPlaceUUID,
          emergencySiren: targetListDto.emergencySiren,
          userUUID: targetListDto.userUUID,
          phone: targetListDto.phone,
          userName: targetListDto.userName,
          jobTitle: targetListDto.jobTitle,
          affiliatedCompany: targetListDto.affiliatedCompany,
          role: targetListDto.role,
          permissionProfileUUID: targetListDto.permissionProfileUUID,
          permissionProfileType: targetListDto.permissionProfileType,
          attendanceAtLocal: targetListDto.attendanceAtLocal,
          isEscape: false, // default = false
        });
      })
      .filter((result) => result !== undefined);
  }

  //위급사이렌 문서 찾기
  async findOneEmergencySirenDocumentByTongPlaceUUID(
    paramsDto: FindOneEmergencySirenDto,
    session?: ClientSession,
  ) {
    const { tongPlaceUUID, accidentState } = paramsDto;
    const filterQuery: FilterQuery<EmergencySirenDocument> = {
      tongPlaceUUID,
      accidentState,
    };

    return await this.emergencySirenDocumentModel
      .findOne(filterQuery, EmergencySirenDocumentDefaultFilter, { session })
      .sort({
        createdAt: 'descending',
        _id: 'descending',
      })
      .exec();
  }

  //현장 uuid로 위급사이렌 문서 개수 찾기
  async countAllEmergencySirenCountByTongPlaceUUID(
    params: FindTongPlaceEmergencySirensParamsDto,
    startDate: Date,
    endDate: Date,
    session?: ClientSession,
  ): Promise<number> {
    const filterQuery: FilterQuery<EmergencySirenDocument> = {
      tongPlaceUUID: params.tongPlaceUUID,
      initiatedAtLocal: { $gte: startDate },
      terminatedAtLocal: { $lte: endDate },
    };
    return await this.emergencySirenDocumentModel
      .countDocuments(filterQuery, { session })
      .exec();
  }

  async getEmergencySirenDocumentForCheckState(
    paramsDto: GetEmergencySirenForStateCheckDto,
    session?: ClientSession,
  ) {
    const { tongPlaceUUID, emergencySirenId } = paramsDto;
    const filterQuery: FilterQuery<EmergencySirenDocument> = {
      _id: emergencySirenId,
      tongPlaceUUID,
    };

    return await this.emergencySirenDocumentModel
      .findOne(filterQuery, EmergencySirenDocumentForCheckStateFilter, {
        session,
      })
      .sort({
        createdAt: 'descending',
        _id: 'descending',
      })
      .exec();
  }
  async findOneEmergencySirenDocumentForEmergencySirenGuard(
    tongPlaceUUID: string,
    session?: ClientSession,
  ) {
    const filterQuery: FilterQuery<EmergencySirenDocument> = {
      tongPlaceUUID,
      accidentState: AccidentState.Activating,
    };
    return await this.emergencySirenDocumentModel
      .findOne(filterQuery, EmergencySirenDocumentForCheckStateFilter, {
        session,
      })
      .sort({
        createdAt: 'descending',
        _id: 'descending',
      })
      .exec();
  }
  async findOneEmergencySirenDocumentForFirstCheck(
    tongPlaceUUID: string,
    session?: ClientSession,
  ) {
    const filterQuery: FilterQuery<EmergencySirenDocument> = {
      tongPlaceUUID,
      accidentState: AccidentState.Activating,
    };
    return await this.emergencySirenDocumentModel
      .findOne(filterQuery, EmergencySirenDocumentForFirstCheckFilter, {
        session,
      })
      .sort({
        createdAt: 'descending',
        _id: 'descending',
      })
      .exec();
  }
  async findOneEmergencySirenDocumentForDetail(
    paramsDto:
      | FindOneEmergencySirenDetailForContractorDto
      | FindOneEmergencySirenDetailForPartnerCompanyDto
      | FindOneEmergencySirenDetailForTongPlaceDto,
    session?: ClientSession,
  ): Promise<findOneEmergencySirenDocumentForDetailReturnType> {
    const { tongPlaceUUID, emergencySirenId } = paramsDto;
    const emergencySirenContractorTargetMatchStage: PipelineStage = {
      $match: {
        emergencySiren: emergencySirenId,
        contractorUUID: {
          $ne: null,
        },
      },
    };
    const emergencySirenPartnerCompanyTargetMatchStage: PipelineStage = {
      $match: {
        emergencySiren: emergencySirenId,
        partnerCompanyUUID: {
          $ne: null,
        },
      },
    };
    const contractorAggregateStage: PipelineStage = {
      $group: {
        _id: '$contractorUUID',
        contractorUUID: { $first: '$contractorUUID' },
        totalTargetCount: { $sum: 1 },
        evacueeCount: {
          $sum: { $cond: [{ $eq: ['$isEscape', true] }, 1, 0] },
        },
        NonEvacueeCount: {
          $sum: { $cond: [{ $eq: ['$isEscape', false] }, 1, 0] }, // Count waiting documents
        },
      },
    };
    const partnerCompanyAggregateStage: PipelineStage = {
      $group: {
        _id: '$partnerCompanyUUID',
        partnerCompanyUUID: { $first: '$partnerCompanyUUID' },
        totalTargetCount: { $sum: 1 },
        evacueeCount: {
          $sum: { $cond: [{ $eq: ['$isEscape', true] }, 1, 0] },
        },
        NonEvacueeCount: {
          $sum: { $cond: [{ $eq: ['$isEscape', false] }, 1, 0] }, // Count waiting documents
        },
      },
    };
    const contractorProjectionStage: PipelineStage = {
      $project: {
        _id: 0,
        contractorUUID: 1,
        totalTargetCount: 1,
        evacueeCount: 1,
        NonEvacueeCount: 1,
      },
    };
    const partnerCompanyProjectionStage: PipelineStage = {
      $project: {
        _id: 0,
        partnerCompanyUUID: 1,
        totalTargetCount: 1,
        evacueeCount: 1,
        NonEvacueeCount: 1,
      },
    };
    const filterQuery: FilterQuery<EmergencySirenDocument> = {
      _id: emergencySirenId,
      tongPlaceUUID,
    };
    const mongoFindOptions = { session };
    if (
      paramsDto instanceof FindOneEmergencySirenDetailForContractorDto ||
      paramsDto instanceof FindOneEmergencySirenDetailForTongPlaceDto
    ) {
      const [emergencySiren, contractorAggregate, partnerCompanyAggregate] =
        await Promise.all([
          this.emergencySirenDocumentModel
            .findOne(
              filterQuery,
              EmergencySirenDocumentDefaultFilter,
              mongoFindOptions,
            )
            .sort({
              createdAt: 'descending',
              _id: 'descending',
            })
            .exec(),
          await this.escapeTargetDocumentModel
            .aggregate(
              [
                emergencySirenContractorTargetMatchStage,
                contractorAggregateStage,
                contractorProjectionStage,
              ],
              mongoFindOptions,
            )
            .exec(),
          await this.escapeTargetDocumentModel
            .aggregate(
              [
                emergencySirenPartnerCompanyTargetMatchStage,
                partnerCompanyAggregateStage,
                partnerCompanyProjectionStage,
              ],
              mongoFindOptions,
            )
            .exec(),
        ]);
      return { emergencySiren, contractorAggregate, partnerCompanyAggregate };
    }
    const [emergencySiren, partnerCompanyAggregate] = await Promise.all([
      this.emergencySirenDocumentModel
        .findOne(
          filterQuery,
          EmergencySirenDocumentDefaultFilter,
          mongoFindOptions,
        )
        .sort({
          createdAt: 'descending',
          _id: 'descending',
        })
        .exec(),
      await this.escapeTargetDocumentModel
        .aggregate(
          [
            emergencySirenPartnerCompanyTargetMatchStage,
            partnerCompanyAggregateStage,
            partnerCompanyProjectionStage,
          ],
          mongoFindOptions,
        )
        .exec(),
    ]);
    return { emergencySiren, partnerCompanyAggregate };
  }
  async findEmergencySirenDocumentsWithAggregatedEscapeTargetCount(
    { contractorUUID, tongPlaceUUID, page, count }: FindEmergencySirensDto,
    session?: ClientSession,
  ): Promise<{
    emergencySirenDocuments: Array<findEmergencySirenDocumentsReturnType>;
    totalCount: number;
  }> {
    const mongoFindOptions = { session };
    const limit = GetTakeNo(count);
    const skip = GetPageNo(page) * limit;
    const [emergencySirenDocuments, totalCount] = await Promise.all([
      this.emergencySirenDocumentModel
        .find(
          { contractorUUID, tongPlaceUUID },
          EmergencySirenDocumentInListFilter,
          mongoFindOptions,
        )
        .sort({ createdAt: 'desc', _id: 'desc' })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.emergencySirenDocumentModel
        .countDocuments(
          {
            contractorUUID,
            tongPlaceUUID,
          },
          mongoFindOptions,
        )
        .exec(),
    ]);
    const emergencySirenDocumentIds = emergencySirenDocuments.map(
      (emergencySiren) => emergencySiren._id,
    );
    const emergencySirenTargetMatchStage: PipelineStage = {
      $match: {
        emergencySiren: {
          $in: emergencySirenDocumentIds,
        },
      },
    };
    const emergencySirenTargetGroupStage: PipelineStage = {
      $group: {
        _id: '$emergencySiren',
        totalTargetCount: { $sum: 1 },
        evacueeCount: {
          $sum: { $cond: [{ $eq: ['$isEscape', true] }, 1, 0] },
        },
        NonEvacueeCount: {
          $sum: { $cond: [{ $eq: ['$isEscape', false] }, 1, 0] }, // Count waiting documents
        },
      },
    };
    const aggregateResult = await this.escapeTargetDocumentModel
      .aggregate<evacueeCountAggregationResultItemType>(
        [emergencySirenTargetMatchStage, emergencySirenTargetGroupStage],
        mongoFindOptions,
      )
      .exec();
    return {
      emergencySirenDocuments: emergencySirenDocuments.map(
        (emergencySirenDocument): findEmergencySirenDocumentsReturnType => {
          const existAggregationItem = aggregateResult.find((resultItem) => {
            return resultItem._id.equals(emergencySirenDocument._id);
          });
          if (!existAggregationItem) {
            const emptyValue: Omit<
              evacueeCountAggregationResultItemType,
              '_id'
            > = {
              totalTargetCount: 0,
              evacueeCount: 0,
              NonEvacueeCount: 0,
            };
            return Object.assign<
              EmergencySirenDocument,
              Omit<evacueeCountAggregationResultItemType, '_id'>
            >(emergencySirenDocument.toJSON(), emptyValue);
          }
          const copy = Object.assign({}, existAggregationItem);
          delete copy._id;
          return Object.assign<
            EmergencySirenDocument,
            Omit<evacueeCountAggregationResultItemType, '_id'>
          >(emergencySirenDocument.toJSON(), copy);
        },
      ),
      totalCount,
    };
  }

  async findOneEmergencySirenDocumentWithAggregatedEscapeTargetCount(
    emergencySirenId: Types.ObjectId | string,
    session?: ClientSession,
  ): Promise<{
    emergencySirenDocument: findEmergencySirenDocumentsReturnType;
  }> {
    const mongoFindOptions = { session };
    const emergencySirenDocument = await this.emergencySirenDocumentModel
      .findOne(
        { _id: emergencySirenId },
        EmergencySirenDocumentInListFilter,
        mongoFindOptions,
      )
      .sort({ createdAt: 'desc', _id: 'desc' })
      .exec();
    const emergencySirenTargetMatchStage: PipelineStage = {
      $match: {
        emergencySiren: emergencySirenId,
      },
    };
    const emergencySirenTargetGroupStage: PipelineStage = {
      $group: {
        _id: '$emergencySiren',
        totalTargetCount: { $sum: 1 },
        evacueeCount: {
          $sum: { $cond: [{ $eq: ['$isEscape', true] }, 1, 0] },
        },
        NonEvacueeCount: {
          $sum: { $cond: [{ $eq: ['$isEscape', false] }, 1, 0] }, // Count waiting documents
        },
      },
    };
    const aggregateResult = await this.escapeTargetDocumentModel
      .aggregate<evacueeCountAggregationResultItemType>(
        [emergencySirenTargetMatchStage, emergencySirenTargetGroupStage],
        mongoFindOptions,
      )
      .exec();
    const existAggregationItem = aggregateResult.find((resultItem) => {
      return resultItem._id.equals(emergencySirenDocument._id);
    });
    if (!existAggregationItem) {
      const emptyValue: Omit<evacueeCountAggregationResultItemType, '_id'> = {
        totalTargetCount: 0,
        evacueeCount: 0,
        NonEvacueeCount: 0,
      };
      return {
        emergencySirenDocument: Object.assign<
          EmergencySirenDocument,
          Omit<evacueeCountAggregationResultItemType, '_id'>
        >(emergencySirenDocument.toJSON(), emptyValue),
      };
    }
    const copy = Object.assign({}, existAggregationItem);
    delete copy._id;
    return {
      emergencySirenDocument: Object.assign<
        EmergencySirenDocument,
        Omit<evacueeCountAggregationResultItemType, '_id'>
      >(emergencySirenDocument.toJSON(), copy),
    };
  }
  async findAllSettings(queryRunner?: QueryRunner) {
    const findManyOptions: FindManyOptions<EmergencySirenSettingsEntity> = {
      select: EmergencySettingDefaultSelect,
    };
    if (queryRunner) {
      const [list, totalCount] = await queryRunner.manager.findAndCount(
        EmergencySirenSettingsEntity,
        findManyOptions,
      );
      return { list, totalCount };
    }
    const [list, totalCount] =
      await this.emergencySirenSettingsEntityRepository.findAndCount(
        findManyOptions,
      );
    return { list, totalCount };
  }

  async findOneSetting(
    params: FindEmergencySirenSettingDto,
    queryRunner?: QueryRunner,
  ) {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        where[key] = value;
      }
    });
    const findOneOption: FindOneOptions<EmergencySirenSettingsEntity> = {
      select: EmergencySirenSettingWithFileSelect,
      where,
      relations: {
        images: true,
      },
    };
    if (queryRunner) {
      return await queryRunner.manager.findOne<EmergencySirenSettingsEntity>(
        EmergencySirenSettingsEntity,
        findOneOption,
      );
    }
    return await this.emergencySirenSettingsEntityRepository.findOne(
      findOneOption,
    );
  }

  async updateSettings(
    paramsDto: UpdateEmergencySirenSettingDto,
    filesService: FilesService,
    queryRunner?: QueryRunner,
  ) {
    const findOneOption: FindOneOptions<EmergencySirenSettingsEntity> = {
      where: {
        contractorUUID: paramsDto.contractorUUID,
        tongPlaceUUID: paramsDto.tongPlaceUUID,
      },
      relations: {
        images: true,
      },
    };
    if (queryRunner) {
      const settingEntity = await queryRunner.manager.findOne(
        EmergencySirenSettingsEntity,
        findOneOption,
      );
      this.checkInitiateDateParamsWhenUpdateEmergencySetting(
        paramsDto,
        settingEntity,
      );

      const modifiedSettingEntity = await this.modifySettingEntity(
        settingEntity,
        paramsDto,
        filesService,
        queryRunner,
      );
      await queryRunner.manager.save(
        EmergencySirenSettingsEntity,
        modifiedSettingEntity,
      );
      return modifiedSettingEntity;
    }
    const settingEntity =
      await this.emergencySirenSettingsEntityRepository.findOne(findOneOption);
    this.checkInitiateDateParamsWhenUpdateEmergencySetting(
      paramsDto,
      settingEntity,
    );
    const modifiedSettingEntity = await this.modifySettingEntity(
      settingEntity,
      paramsDto,
      filesService,
      queryRunner,
    );
    await this.emergencySirenSettingsEntityRepository.save(
      modifiedSettingEntity,
    );
    return modifiedSettingEntity;
  }

  async deactivateEmergencySiren(
    params: DeactivateEmergencySirenDto,
    isForce = false,
    session?: ClientSession,
  ) {
    const current = new Date();
    const escapeTargetFilter: FilterQuery<EscapeTargetDocument> = {
      emergencySiren: params.emergencySirenId.toString(),
      isEscape: false,
    };
    const escapeTargetOptions = { session };
    const emergencySirenFilter: FilterQuery<EmergencySirenDocument> = {
      _id: params.emergencySirenId.toString(),
      tongPlaceUUID: params.tongPlaceUUID,
      accidentState: AccidentState.Activating,
    };
    const emergencySirenUpdate: UpdateQuery<EmergencySirenDocument> = {
      accidentState: AccidentState.DeActivated,
      accidentStateName: AccidentStateName.DeActivated,
      situationTerminatorUUID: params.situationTerminatorUUID,
      situationTerminatorPermissionProfileUUID:
        params.situationTerminatorPermissionProfileUUID,
      situationTerminatorPermissionProfileType:
        params.situationTerminatorPermissionProfileType,
      terminatedAtLocal: current,
      terminatedAtUTC: current,
    };
    const emergencySirenUpdateOptions = { session, new: true };
    if (isForce) {
      await this.escapeTargetDocumentModel
        .updateMany(
          escapeTargetFilter,
          { escapedAtLocal: current, escapedAtUTC: current },
          escapeTargetOptions,
        )
        .exec();
      const emergencySiren = await this.emergencySirenDocumentModel
        .findOneAndUpdate(
          emergencySirenFilter,
          emergencySirenUpdate,
          emergencySirenUpdateOptions,
        )
        .exec();
      return { emergencySiren, escapeTargetCount: 0 };
    }
    const existNotEscapeUserCount = await this.escapeTargetDocumentModel
      .countDocuments(escapeTargetFilter, escapeTargetOptions)
      .exec();
    if (!existNotEscapeUserCount)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} existNotEscapeUser`,
      });
    const emergencySiren = await this.emergencySirenDocumentModel
      .findOneAndUpdate(
        emergencySirenFilter,
        emergencySirenUpdate,
        emergencySirenUpdateOptions,
      )
      .exec();
    return { emergencySiren, escapeTargetCount: existNotEscapeUserCount };
  }

  isSirenActivationTime(
    current: Date,
    tongPlace: TongPlace,
    emergencySirenSetting: EmergencySirenSettingsEntity,
  ): {
    isBetween: boolean;
    currentTimeString: string;
    possibleInitiateStartedAtString: string;
    possibleInitiateEndedAtString: string;
  } {
    const currentTimeMoment = moment.tz(current, tongPlace.timeZoneLocale);
    const currentStartOfDayMoment = currentTimeMoment.clone().startOf('day');
    const currentTimeString = currentTimeMoment.toISOString();

    const possibleInitiateStartedAtStartOfDayMoment = moment
      .tz(
        emergencySirenSetting.possibleInitiateStartedAt,
        tongPlace.timeZoneLocale,
      )
      .startOf('day');
    const startedAtDuration = moment.duration(
      moment
        .tz(
          emergencySirenSetting.possibleInitiateStartedAt,
          tongPlace.timeZoneLocale,
        )
        .diff(possibleInitiateStartedAtStartOfDayMoment, 'millisecond'),
    );
    const conditionDuration = moment.duration(
      moment
        .tz(
          emergencySirenSetting.possibleInitiateEndedAt,
          tongPlace.timeZoneLocale,
        )
        .diff(
          moment.tz(
            emergencySirenSetting.possibleInitiateStartedAt,
            tongPlace.timeZoneLocale,
          ),
          'millisecond',
        ),
    );
    const possibleInitiateStartedAtMoment = currentStartOfDayMoment
      .clone()
      .add(startedAtDuration);
    const possibleInitiateEndedAtMoment = possibleInitiateStartedAtMoment
      .clone()
      .add(conditionDuration);
    const possibleInitiateStartedAtString =
      possibleInitiateStartedAtMoment.toISOString();
    const possibleInitiateEndedAtString =
      possibleInitiateEndedAtMoment.toISOString();
    const isBetween = currentTimeMoment.isBetween(
      possibleInitiateStartedAtMoment,
      possibleInitiateEndedAtMoment,
      null,
      '[]',
    );
    return {
      isBetween,
      currentTimeString,
      possibleInitiateStartedAtString,
      possibleInitiateEndedAtString,
    };
  }

  getNameMergedContractorAggregateData(
    contractor: Contractor,
    contractorAggregate: Array<contractorEvacueeCountResultItemType>,
    includeNotExist = false,
  ) {
    if (!contractorAggregate.length) {
      if (includeNotExist) {
        return [
          {
            totalTargetCount: 0,
            evacueeCount: 0,
            NonEvacueeCount: 0,
            contractorUUID: contractor.uuid,
          },
        ];
      }
      return [];
    }
    return contractorAggregate.map((aggregateData) =>
      Object.assign(aggregateData, {
        name: contractor.name,
      }),
    );
  }

  getNameMergedPartnerCompanyAggregateData(
    tongPlaceRelatedPartnerCompanies: PartnerCompany[],
    partnerCompanyAggregate: Array<partnerCompanyEvacueeCountResultItemType>,
    includeNotExist = false,
  ) {
    return tongPlaceRelatedPartnerCompanies
      .map((partnerCompany: PartnerCompany) => {
        const existAggregate = partnerCompanyAggregate.find(
          (aggregateResultItem) =>
            aggregateResultItem.partnerCompanyUUID === partnerCompany.uuid,
        );
        if (!existAggregate) {
          if (includeNotExist) {
            const notExistEscapeTargetDocuments: partnerCompanyEvacueeCountResultItemType =
              {
                partnerCompanyUUID: partnerCompany.uuid,
                totalTargetCount: 0,
                evacueeCount: 0,
                NonEvacueeCount: 0,
              };
            return Object.assign(notExistEscapeTargetDocuments, {
              name: partnerCompany.name,
            });
          }
          return;
        }
        return Object.assign(existAggregate, {
          name: partnerCompany.name,
        });
      })
      .filter(
        (result: PartnerCompanyEvacueeCountReformatItemType | undefined) =>
          result !== undefined,
      );
  }

  async findOneEmergencySirenTarget(
    userUUID: string,
    emergencySirenId: Types.ObjectId | string,
  ) {
    const escapeTargetFilterQuery: FilterQuery<EscapeTargetDocument> = {
      emergencySiren: emergencySirenId.toString(),
      userUUID,
    };
    const escapeTargetDocument = await this.escapeTargetDocumentModel
      .findOne(
        escapeTargetFilterQuery,
        EscapeTargetDocumentSirenGuardDefaultFilter,
      )
      .exec();
    return escapeTargetDocument;
  }

  private checkInitiateDateParamsWhenUpdateEmergencySetting(
    paramsDto: UpdateEmergencySirenSettingDto,
    settingEntity: EmergencySirenSettingsEntity,
  ) {
    if (
      paramsDto.possibleInitiateStartedAt &&
      paramsDto.possibleInitiateEndedAt
    ) {
      if (
        !this.isValidInitiateDateParameters(
          paramsDto.possibleInitiateStartedAt,
          paramsDto.possibleInitiateEndedAt,
        )
      )
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${paramsDto.possibleInitiateStartedAt} must be before ${paramsDto.possibleInitiateEndedAt}`,
        });
    } else if (paramsDto.possibleInitiateStartedAt) {
      if (
        !this.isValidInitiateDateParameters(
          paramsDto.possibleInitiateStartedAt,
          settingEntity.possibleInitiateEndedAt,
        )
      )
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${paramsDto.possibleInitiateStartedAt} must be before ${settingEntity.possibleInitiateEndedAt}`,
        });
    } else if (paramsDto.possibleInitiateEndedAt) {
      if (
        !this.isValidInitiateDateParameters(
          settingEntity.possibleInitiateStartedAt,
          paramsDto.possibleInitiateEndedAt,
        )
      )
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${settingEntity.possibleInitiateStartedAt} must be before ${paramsDto.possibleInitiateEndedAt}`,
        });
    }
    return true;
  }

  private async modifySettingEntity(
    settingEntity: EmergencySirenSettingsEntity,
    paramsDto: UpdateEmergencySirenSettingDto,
    filesService: FilesService,
    queryRunner: QueryRunner,
  ) {
    const params = instanceToPlain(paramsDto);
    if (!settingEntity)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid setting contractorUUID&tongPlaceUUID`,
      });
    if (paramsDto.images && paramsDto.removeImages) {
      const removeFileUUIDList = await this.removeFiles(
        paramsDto,
        filesService,
        queryRunner,
      );
      settingEntity.images.filter(
        (existImage) => !removeFileUUIDList.includes(existImage.uuid),
      );
      if (
        settingEntity.images.length + paramsDto.images.length <=
        EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT
      ) {
        const images = await Promise.all(
          paramsDto.images.map((image: File) => {
            image.emergencySirenSettingContractorUUID =
              settingEntity.contractorUUID;
            image.emergencySirenSettingTongPlaceUUID =
              settingEntity.tongPlaceUUID;
            if (queryRunner) {
              return queryRunner.manager.save(image);
            } else {
              return image.save();
            }
          }),
        );
        settingEntity.images.push(...images);
      }
    } else if (paramsDto.images) {
      if (
        settingEntity.images.length + paramsDto.images.length <=
        EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT
      ) {
        const images = await Promise.all(
          paramsDto.images.map((image: File) => {
            image.emergencySirenSettingContractorUUID =
              settingEntity.contractorUUID;
            image.emergencySirenSettingTongPlaceUUID =
              settingEntity.tongPlaceUUID;
            if (queryRunner) {
              return queryRunner.manager.save(image);
            } else {
              return image.save();
            }
          }),
        );
        settingEntity.images.push(...images);
      }
    } else if (params.removeImages) {
      const removeFileUUIDList = await this.removeFiles(
        paramsDto,
        filesService,
        queryRunner,
      );
      settingEntity.images.filter(
        (existImage) => !removeFileUUIDList.includes(existImage.uuid),
      );
    }
    delete params.contractorUUID;
    delete params.tongPlaceUUID;
    delete params.images;
    delete params.removeImages;
    Object.entries(paramsDto).forEach(([key, value]) => {
      settingEntity[key] = value;
    });
    return settingEntity;
  }

  private async removeFiles(
    params: Record<string, any>,
    filesService: FilesService,
    queryRunner?: QueryRunner,
  ) {
    const removeFileUUIDList = [];
    await Promise.all(
      params.removeImages.map((image: File) => {
        const findFileDto = new FindFileDto({ fileUUID: image.uuid });
        removeFileUUIDList.push(image.uuid);
        return filesService.removePublicFile(findFileDto, queryRunner);
      }),
    );
    return removeFileUUIDList;
  }
}
