import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isDate } from 'class-validator';
import { parseISO } from 'date-fns';
import * as moment from 'moment-timezone';
import { ClientSession, FilterQuery, Model } from 'mongoose';
import { QueryRunner } from 'typeorm';
import {
  HongTongAttendanceEntity,
  HongTongAttendanceInfoEntity,
} from '../../base/hongTongBaseEntity';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { isAfterOrEqual, isBeforeOrEqual } from '../../utils/DateUtil';
import { GetTakeNo } from '../../utils/PageNationUtils';
import {
  FindAttendancesForSafetyEducationInitConfirmListDto,
  FindContractorTongPlaceAttendanceForInitConfirmListDto,
  FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto,
  FindTongPlaceAttendanceForInitConfirmListDto,
} from '../attendances/dto/find-attendance-for-init-confirm-list.dto';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { SafetyEducationSchema } from '../safety-educations/schemas/safety-education.schema';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TIME_ZONE } from '../tong-places/enum/tong-place-time-zone';
import { User } from '../users/entities/user.entity';
import { ChangeConfirmStateDto } from './dto/change-confirm-state.dto';
import { CreateRiskAssessmentCheckUserDto } from './dto/create-risk-assessment-check-user.dto';
import { CreateRiskAssessmentConfirmListDto } from './dto/create-risk-assessment-confirm-list.dto';
import { DeleteConfirmAndUnConfirmDto } from './dto/delete-confirm-and-un-confirm.dto';
import {
  FindMappedRiskAssessmentUnConfirmedAndConfirmedCountListDto,
  FindMappedSafetyEducationUnConfirmedAndConfirmedCountListDto,
  FindMappedTBMUnConfirmedAndConfirmedCountListDto,
  FindRiskAssessmentConfirmListDto,
} from './dto/find-risk-assessment-confirm-list.dto';
import {
  CountDocumentsDto,
  FindConfirmAndUnConfirmListRangeParamsDto,
} from './dto/get-document.dto';
import {
  CallInitConfirmAndUnConfirmListWithAttendanceHistoryBaseDto,
  CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto,
  CallInitSafetyEducationConfirmAndUnConfirmListWithAttendanceHistoryDto,
  InitConfirmListWithAttendanceHistoryDto,
} from './dto/init-confirm-list-with-attendance-history.dto';
import {
  RiskAssessmentCheckUserDocument,
  RiskAssessmentCheckUserSchema,
} from './schemas/risk-assessment-check-user.schema';
import {
  RiskAssessmentConfirmedListDocument,
  RiskAssessmentConfirmedListSchema,
} from './schemas/risk-assessment-confirmed-list.schema';
import { RiskAssessmentDocument } from './schemas/risk-assessment-document.schema';
import {
  RiskAssessmentUnConfirmedListDocument,
  RiskAssessmentUnConfirmedListSchema,
} from './schemas/risk-assessment-unconfirmed-list.schema';
import { generateJobTitleStringWithAttendanceInfo } from './utils/generate-job-title-string';

@Injectable()
export class CheckDocumentsService {
  constructor(
    @Inject(RiskAssessmentCheckUserSchema.getModelInjectName())
    private readonly riskAssessmentCheckUserModel: Model<RiskAssessmentCheckUserDocument>,
    @Inject(RiskAssessmentConfirmedListSchema.getModelInjectName())
    private readonly riskAssessmentConfirmedListModel: Model<RiskAssessmentConfirmedListDocument>,
    @Inject(RiskAssessmentUnConfirmedListSchema.getModelInjectName())
    private readonly riskAssessmentUnConfirmedListModel: Model<RiskAssessmentUnConfirmedListDocument>,
  ) {}
  async findRiskAssessmentConfirmedListByMultipleParams(
    params: Array<FindRiskAssessmentConfirmListDto>,
    documentType: 'RiskAssessmentDocument' | 'SafetyEducationDocument',
    session?: ClientSession,
  ): Promise<Array<RiskAssessmentConfirmedListDocument>> {
    const mongoFindOptions = { session };
    const onModel =
      documentType === 'RiskAssessmentDocument'
        ? RiskAssessmentDocument.getCollectionName()
        : SafetyEducationSchema.getCollectionName();
    if (params.length === 0) return [];
    const filter: FilterQuery<RiskAssessmentConfirmedListDocument> = {
      $or: params.map((param) => {
        return {
          checkWorkingDate: param.checkWorkingDate,
          document: param.document,
          onModel,
        };
      }),
    };
    const riskAssessmentConfirmedList =
      await this.riskAssessmentConfirmedListModel
        .find(filter, {}, mongoFindOptions)
        .exec();
    return riskAssessmentConfirmedList;
  }
  async findRiskAssessmentUnConfirmedListByMultipleParams(
    params: Array<FindRiskAssessmentConfirmListDto>,
    documentType: 'RiskAssessmentDocument' | 'SafetyEducationDocument',
    session?: ClientSession,
  ): Promise<Array<RiskAssessmentUnConfirmedListDocument>> {
    const mongoFindOptions = { session };
    const onModel =
      documentType === 'RiskAssessmentDocument'
        ? RiskAssessmentDocument.getCollectionName()
        : SafetyEducationSchema.getCollectionName();
    if (params.length === 0) return [];
    const filter: FilterQuery<RiskAssessmentConfirmedListDocument> = {
      $or: params.map((param) => {
        return {
          checkWorkingDate: param.checkWorkingDate,
          document: param.document,
          onModel,
        };
      }),
    };
    const riskAssessmentUnConfirmedList =
      await this.riskAssessmentUnConfirmedListModel
        .find(filter, {}, mongoFindOptions)
        .exec();
    return riskAssessmentUnConfirmedList;
  }
  async findRiskAssessmentConfirmAndUnConfirmListByMultipleParams(
    params: Array<FindRiskAssessmentConfirmListDto>,
    documentType: 'RiskAssessmentDocument' | 'SafetyEducationDocument',
    session?: ClientSession,
  ): Promise<{
    riskAssessmentConfirmedList: Array<RiskAssessmentConfirmedListDocument>;
    riskAssessmentUnConfirmedList: Array<RiskAssessmentUnConfirmedListDocument>;
  }> {
    const [riskAssessmentConfirmedList, riskAssessmentUnConfirmedList] =
      await Promise.all([
        this.findRiskAssessmentConfirmedListByMultipleParams(
          params,
          documentType,
          session,
        ),
        this.findRiskAssessmentUnConfirmedListByMultipleParams(
          params,
          documentType,
          session,
        ),
      ]);
    return { riskAssessmentConfirmedList, riskAssessmentUnConfirmedList };
  }
  async createRiskAssessmentConfirmAndUnConfirmList(
    params: CreateRiskAssessmentConfirmListDto,
    tongPlace: TongPlace,
    session?: ClientSession,
  ): Promise<{
    riskAssessmentConfirmedList: RiskAssessmentConfirmedListDocument;
    riskAssessmentUnConfirmedList: RiskAssessmentUnConfirmedListDocument;
  }> {
    params.checkWorkingDate = this.formatDate(params, tongPlace);
    const [riskAssessmentConfirmedList, riskAssessmentUnConfirmedList] =
      await Promise.all([
        this.riskAssessmentConfirmedListModel
          .findOneAndUpdate(
            {
              checkWorkingDate: params.checkWorkingDate,
              document: params.document,
              onModel: RiskAssessmentDocument.getCollectionName(),
            },
            {
              checkWorkingDate: params.checkWorkingDate,
              document: params.document,
              onModel: RiskAssessmentDocument.getCollectionName(),
            },
            { session, upsert: true, new: true },
          )
          .exec(),
        this.riskAssessmentUnConfirmedListModel
          .findOneAndUpdate(
            {
              checkWorkingDate: params.checkWorkingDate,
              document: params.document,
              onModel: RiskAssessmentDocument.getCollectionName(),
            },
            {
              checkWorkingDate: params.checkWorkingDate,
              document: params.document,
              onModel: RiskAssessmentDocument.getCollectionName(),
            },
            { session, upsert: true, new: true },
          )
          .exec(),
      ]);
    return { riskAssessmentConfirmedList, riskAssessmentUnConfirmedList };
  }

  async createSafetyEducationConfirmAndUnConfirmList(
    params: CreateRiskAssessmentConfirmListDto,
    tongPlace: TongPlace,
    session?: ClientSession,
  ): Promise<{
    safetyEducationConfirmedList: RiskAssessmentConfirmedListDocument;
    safetyEducationUnConfirmedList: RiskAssessmentUnConfirmedListDocument;
  }> {
    params.checkWorkingDate = this.formatDate(params, tongPlace);
    const [safetyEducationConfirmedList, safetyEducationUnConfirmedList] =
      await Promise.all([
        this.riskAssessmentConfirmedListModel
          .findOneAndUpdate(
            {
              checkWorkingDate: params.checkWorkingDate,
              document: params.document,
              onModel: SafetyEducationSchema.getCollectionName(),
            },
            {
              checkWorkingDate: params.checkWorkingDate,
              document: params.document,
              onModel: SafetyEducationSchema.getCollectionName(),
            },
            { session, upsert: true, new: true },
          )
          .exec(),
        this.riskAssessmentUnConfirmedListModel
          .findOneAndUpdate(
            {
              checkWorkingDate: params.checkWorkingDate,
              document: params.document,
              onModel: SafetyEducationSchema.getCollectionName(),
            },
            {
              checkWorkingDate: params.checkWorkingDate,
              document: params.document,
              onModel: SafetyEducationSchema.getCollectionName(),
            },
            { session, upsert: true, new: true },
          )
          .exec(),
      ]);
    return { safetyEducationConfirmedList, safetyEducationUnConfirmedList };
  }

  async findRiskAssessmentConfirmedList(
    params: FindRiskAssessmentConfirmListDto,
    tongPlace: TongPlace,
    session?: ClientSession,
  ): Promise<RiskAssessmentConfirmedListDocument> {
    params.checkWorkingDate = this.formatDate(params, tongPlace);
    const mongoFindOptions = { session };
    const filter = {
      checkWorkingDate: params.checkWorkingDate,
      document: params.document,
      onModel: RiskAssessmentDocument.getCollectionName(),
    };
    const riskAssessmentConfirmedList =
      await this.riskAssessmentConfirmedListModel
        .findOne(filter, {}, mongoFindOptions)
        .exec();
    return riskAssessmentConfirmedList;
  }

  async findRiskAssessmentUnConfirmedList(
    params: FindRiskAssessmentConfirmListDto,
    tongPlace: TongPlace,
    session?: ClientSession,
  ): Promise<RiskAssessmentUnConfirmedListDocument> {
    params.checkWorkingDate = this.formatDate(params, tongPlace);
    const mongoFindOptions = { session };
    const filter = {
      checkWorkingDate: params.checkWorkingDate,
      document: params.document,
      onModel: RiskAssessmentDocument.getCollectionName(),
    };
    const riskAssessmentUnConfirmedList =
      await this.riskAssessmentUnConfirmedListModel
        .findOne(filter, {}, mongoFindOptions)
        .exec();
    return riskAssessmentUnConfirmedList;
  }

  async findRiskAssessmentConfirmedListWithRange(
    params: FindConfirmAndUnConfirmListRangeParamsDto,
    session?: ClientSession,
  ): Promise<Array<RiskAssessmentConfirmedListDocument>> {
    const mongoFindOptions = { session };
    const filter = params.cursor
      ? {
          checkWorkingDate: {
            $lte: params.endedAt,
            $gte: params.startedAt,
            $gt: params.cursor,
          },
          document: params.document,
          onModel: RiskAssessmentDocument.getCollectionName(),
        }
      : {
          checkWorkingDate: {
            $lte: params.endedAt,
            $gte: params.startedAt,
          },
          document: params.document,
          onModel: RiskAssessmentDocument.getCollectionName(),
        };
    const limit = GetTakeNo(DEFAULT_PAGE_ITEM_COUNT);
    const riskAssessmentConfirmedList =
      await this.riskAssessmentConfirmedListModel
        .find(filter, {}, mongoFindOptions)
        .sort({ checkWorkingDate: 'asc' })
        .limit(limit)
        .exec();
    return riskAssessmentConfirmedList;
  }

  //위험성평가 문서 확인율 (TBM도 여기에서)
  async riskAssessmentConfirmationRate(
    params: CountDocumentsDto,
    session?: ClientSession,
  ): Promise<number> {
    const mongoFindOptions = { session };
    const filter = {
      checkWorkingDate: {
        $lte: params.endedAt,
        $gte: params.startedAt,
      },
      'document.tongPlace.uuid': params.tongPlaceUUID,
      onModel: RiskAssessmentDocument.getCollectionName(),
    };

    const confirmData = await this.riskAssessmentConfirmedListModel
      .find(filter, { document: true, count: true })
      .exec();
    const confirmCount = confirmData.reduce((sum, doc) => sum + doc.count, 0);

    const unConfirmData = await this.riskAssessmentUnConfirmedListModel
      .find(filter, { document: true, count: true })
      .exec();
    const unConfirmCount = unConfirmData.reduce(
      (sum, doc) => sum + doc.count,
      0,
    );

    const total = confirmCount + unConfirmCount;
    const riskAssessmentConfirmationRate = total > 0 ? confirmCount / total : 0;

    return riskAssessmentConfirmationRate;
  }

  // {
  //   const mongoFindOptions = { session };
  //   const filter = {
  //     checkWorkingDate: {
  //       $lte: params.endedAt,
  //       $gte: params.startedAt,
  //     },
  //     'document.tongPlace.uuid': params.tongPlaceUUID,
  //     onModel: RiskAssessmentDocument.getCollectionName(),
  //   };

  //   const confirmCount = await this.riskAssessmentConfirmedListModel
  //     .countDocuments(filter)
  //     .exec();
  //   const unConfirmCount = await this.riskAssessmentUnConfirmedListModel
  //     .countDocuments(filter)
  //     .exec();

  //   const confirmationRate = confirmCount / (confirmCount + unConfirmCount);
  //   return confirmationRate;
  // }

  //TBM 문서 확인율

  async findRiskAssessmentUnConfirmedListWithRange(
    params: FindConfirmAndUnConfirmListRangeParamsDto,
    session?: ClientSession,
  ): Promise<Array<RiskAssessmentUnConfirmedListDocument>> {
    const mongoFindOptions = { session };
    const filter = params.cursor
      ? {
          checkWorkingDate: {
            $lte: params.endedAt,
            $gte: params.startedAt,
            $gt: params.cursor,
          },
          document: params.document,
          onModel: RiskAssessmentDocument.getCollectionName(),
        }
      : {
          checkWorkingDate: {
            $lte: params.endedAt,
            $gte: params.startedAt,
          },
          document: params.document,
          onModel: RiskAssessmentDocument.getCollectionName(),
        };
    const limit = GetTakeNo(DEFAULT_PAGE_ITEM_COUNT);
    const riskAssessmentUnConfirmedList =
      await this.riskAssessmentUnConfirmedListModel
        .find(filter, {}, mongoFindOptions)
        .sort({ checkWorkingDate: 'asc' })
        .limit(limit)
        .exec();
    return riskAssessmentUnConfirmedList;
  }

  async findSafetyEducationUnConfirmedList(
    params: FindRiskAssessmentConfirmListDto,
    tongPlace: TongPlace,
    session?: ClientSession,
  ): Promise<RiskAssessmentUnConfirmedListDocument> {
    params.checkWorkingDate = this.formatDate(params, tongPlace);
    const mongoFindOptions = { session };
    const filter = {
      checkWorkingDate: params.checkWorkingDate,
      document: params.document,
    };
    const riskAssessmentUnConfirmedList =
      await this.riskAssessmentUnConfirmedListModel
        .findOne(filter, {}, mongoFindOptions)
        .exec();
    return riskAssessmentUnConfirmedList;
  }

  async findSafetyEducationConfirmedList(
    params: FindRiskAssessmentConfirmListDto,
    tongPlace: TongPlace,
    session?: ClientSession,
  ): Promise<RiskAssessmentConfirmedListDocument> {
    params.checkWorkingDate = this.formatDate(params, tongPlace);
    const mongoFindOptions = { session };
    const filter = {
      checkWorkingDate: params.checkWorkingDate,
      document: params.document,
    };
    const riskAssessmentConfirmedList =
      await this.riskAssessmentConfirmedListModel
        .findOne(filter, {}, mongoFindOptions)
        .exec();
    return riskAssessmentConfirmedList;
  }

  async findUnConfirmedListByDocumentId(
    documentId: string,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const filter = {
      document: documentId,
    };
    const riskAssessmentUnConfirmedList =
      await this.riskAssessmentUnConfirmedListModel
        .findOne(filter, {}, mongoFindOptions)
        .sort({ _id: 'desc' })
        .exec();
    return riskAssessmentUnConfirmedList;
  }
  async findConfirmedListByDocumentId(
    documentId: string,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const filter = {
      document: documentId,
    };
    const riskAssessmentConfirmedList =
      await this.riskAssessmentConfirmedListModel
        .findOne(filter, {}, mongoFindOptions)
        .sort({ _id: 'desc' })
        .exec();
    return riskAssessmentConfirmedList;
  }
  async findUsingUnConfirmedListByDocumentId(
    documentId: string,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const filter = {
      document: documentId,
      count: { $ne: 0 },
    };
    const riskAssessmentUnConfirmedList =
      await this.riskAssessmentUnConfirmedListModel
        .findOne(filter, {}, mongoFindOptions)
        .sort({ _id: 'desc' })
        .exec();
    return riskAssessmentUnConfirmedList;
  }
  async findUsingConfirmedListByDocumentId(
    documentId: string,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const filter = {
      document: documentId,
      count: { $ne: 0 },
    };
    const riskAssessmentConfirmedList =
      await this.riskAssessmentConfirmedListModel
        .findOne(filter, {}, mongoFindOptions)
        .sort({ _id: 'desc' })
        .exec();
    return riskAssessmentConfirmedList;
  }

  async findMappedRiskAssessmentUnConfirmedAndConfirmedCountList(
    params: FindMappedRiskAssessmentUnConfirmedAndConfirmedCountListDto,
    tongPlace: TongPlace,
    session?: ClientSession,
  ): Promise<any> {
    params.checkWorkingDate = this.formatDate(params, tongPlace);
    const mongoFindOptions = { session };
    const filter = {
      checkWorkingDate: params.checkWorkingDate,
      document: { $in: params.documents },
      onModel: RiskAssessmentDocument.getCollectionName(),
    };
    const [riskAssessmentConfirmedList, riskAssessmentUnConfirmedList] =
      await Promise.all([
        this.riskAssessmentConfirmedListModel
          .find(
            filter,
            { document: true, checkWorkingDate: true, count: true },
            mongoFindOptions,
          )
          .exec(),
        this.riskAssessmentUnConfirmedListModel
          .find(
            filter,
            { document: true, checkWorkingDate: true, count: true },
            mongoFindOptions,
          )
          .exec(),
      ]);
    const resultData = {};
    params.documents.forEach((documentId) => {
      const existConfirm = riskAssessmentConfirmedList.find(
        (list) => list.document.toString() === documentId,
      );
      const existUnConfirm = riskAssessmentUnConfirmedList.find(
        (list) => list.document.toString() === documentId,
      );
      resultData[documentId] = {
        confirmCount: existConfirm ? existConfirm.count : 0,
        unConfirmCount: existUnConfirm ? existUnConfirm.count : 0,
      };
    });
    return resultData;
  }

  async findMappedTBMUnConfirmedAndConfirmedCountList(
    params: FindMappedTBMUnConfirmedAndConfirmedCountListDto,
    session?: ClientSession,
  ): Promise<any> {
    const resultData = {};
    if (params.findDtoList.length === 0) return resultData;
    const mongoFindOptions = { session };
    const filter = {
      $or: params.findDtoList,
    };
    const [riskAssessmentConfirmedList, riskAssessmentUnConfirmedList] =
      await Promise.all([
        this.riskAssessmentConfirmedListModel
          .find(
            filter,
            { document: true, checkWorkingDate: true, count: true },
            mongoFindOptions,
          )
          .exec(),
        this.riskAssessmentUnConfirmedListModel
          .find(
            filter,
            { document: true, checkWorkingDate: true, count: true },
            mongoFindOptions,
          )
          .exec(),
      ]);
    params.findDtoList.forEach((item) => {
      const existConfirm = riskAssessmentConfirmedList.find(
        (list) => list.document.toString() === item.document.toString(),
      );
      const existUnConfirm = riskAssessmentUnConfirmedList.find(
        (list) => list.document.toString() === item.document.toString(),
      );
      resultData[item.document] = {
        confirmCount: existConfirm ? existConfirm.count : 0,
        unConfirmCount: existUnConfirm ? existUnConfirm.count : 0,
      };
    });
    return resultData;
  }

  async findMappedSafetyEducationUnConfirmedAndConfirmedCountList(
    params: FindMappedSafetyEducationUnConfirmedAndConfirmedCountListDto,
    session?: ClientSession,
  ): Promise<any> {
    const resultData = {};
    if (params.findDtoList.length === 0) return resultData;
    const mongoFindOptions = { session };
    const filter = {
      $or: params.findDtoList,
    };
    const [riskAssessmentConfirmedList, riskAssessmentUnConfirmedList] =
      await Promise.all([
        this.riskAssessmentConfirmedListModel
          .find(
            filter,
            { document: true, checkWorkingDate: true, count: true },
            mongoFindOptions,
          )
          .exec(),
        this.riskAssessmentUnConfirmedListModel
          .find(
            filter,
            { document: true, checkWorkingDate: true, count: true },
            mongoFindOptions,
          )
          .exec(),
      ]);
    params.findDtoList.forEach((item) => {
      const existConfirm = riskAssessmentConfirmedList.find(
        (list) => list.document.toString() === item.document.toString(),
      );
      const existUnConfirm = riskAssessmentUnConfirmedList.find(
        (list) => list.document.toString() === item.document.toString(),
      );
      resultData[item.document] = {
        confirmCount: existConfirm ? existConfirm.count : 0,
        unConfirmCount: existUnConfirm ? existUnConfirm.count : 0,
      };
    });
    return resultData;
  }

  async addCheckUserInUnConfirmedList(
    params: FindRiskAssessmentConfirmListDto,
    userParams: CreateRiskAssessmentCheckUserDto,
    tongPlace: TongPlace,
    session?: ClientSession,
  ): Promise<RiskAssessmentUnConfirmedListDocument> {
    const riskAssessmentCheckUser = new this.riskAssessmentCheckUserModel({
      uuid: userParams.uuid,
      permissionProfileUUID: userParams.permissionProfileUUID,
      profileType: userParams.profileType,
      name: userParams.name,
      affiliatedCompany: userParams.affiliatedCompany,
      jobTitle: userParams.jobTitle,
      signature: userParams.signature,
    });
    const riskAssessmentUnConfirmedList =
      await this.riskAssessmentUnConfirmedListModel
        .findOneAndUpdate(
          {
            document: params.document,
            checkWorkingDate: this.formatDate(params, tongPlace),
          },
          {
            $addToSet: {
              unConfirmedUserList: {
                $each: [riskAssessmentCheckUser],
              },
            },
          },
          { session, new: true },
        )
        .exec();
    if (!riskAssessmentUnConfirmedList) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} risk assessment unConfirmed list.`,
      });
    }
    const nowCount = riskAssessmentUnConfirmedList.unConfirmedUserList.length;
    riskAssessmentUnConfirmedList.count = nowCount;
    await riskAssessmentUnConfirmedList.save({ session });
    return riskAssessmentUnConfirmedList;
  }

  async removeCheckUserInConfirm(
    confirmedList: RiskAssessmentConfirmedListDocument,
    attendances: HongTongAttendanceEntity[],
    attendanceInfos: HongTongAttendanceInfoEntity[],
    session?: ClientSession,
  ) {
    if (!confirmedList) return;
    const originLength = confirmedList.confirmedUserList.length;
    confirmedList.confirmedUserList.filter(
      (checkUser: RiskAssessmentCheckUserDocument) =>
        attendances.find(
          (
            attendance:
              | TongPlaceAttendance
              | PartnerCompanyAttendance
              | ContractorAttendance,
          ) => checkUser.uuid !== (attendance.user as User).uuid,
        ),
    );

    const filteredLength = confirmedList.confirmedUserList.length;
    confirmedList.count = originLength - filteredLength;
    confirmedList.markModified('confirmedUserList');
    await confirmedList.updateOne(confirmedList, { session });
    return { confirmedList };
  }
  async removeCheckUserInUnConfirmList(
    unConfirmedList: RiskAssessmentUnConfirmedListDocument,
    attendances: HongTongAttendanceEntity[],
    attendanceInfos: HongTongAttendanceInfoEntity[],
    session?: ClientSession,
  ) {
    if (!unConfirmedList) return;
    const originLength = unConfirmedList.unConfirmedUserList.length;
    unConfirmedList.unConfirmedUserList.filter(
      (checkUser: RiskAssessmentCheckUserDocument) =>
        attendances.find(
          (
            attendance:
              | TongPlaceAttendance
              | PartnerCompanyAttendance
              | ContractorAttendance,
          ) => checkUser.uuid !== (attendance.user as User).uuid,
        ),
    );
    const filteredLength = unConfirmedList.unConfirmedUserList.length;
    unConfirmedList.count = originLength - filteredLength;
    unConfirmedList.markModified('unConfirmedUserList');
    await unConfirmedList.updateOne(unConfirmedList, { session });
    return { unConfirmedList };
  }
  async removeCheckUserConfirmAndUnConfirm(
    params: {
      confirmedList?: RiskAssessmentConfirmedListDocument;
      unConfirmedList?: RiskAssessmentUnConfirmedListDocument;
    },
    attendances: HongTongAttendanceEntity[],
    attendanceInfos: HongTongAttendanceInfoEntity[],
    session?: ClientSession,
  ) {
    const { confirmedList, unConfirmedList } = params;
    return await Promise.all([
      this.removeCheckUserInConfirm(
        confirmedList,
        attendances,
        attendanceInfos,
        session,
      ),
      this.removeCheckUserInUnConfirmList(
        unConfirmedList,
        attendances,
        attendanceInfos,
        session,
      ),
    ]);
  }
  async addCheckUserInUnConfirmedListWithAttendance(
    riskAssessmentUnConfirmedList: RiskAssessmentUnConfirmedListDocument,
    attendances: HongTongAttendanceEntity[],
    attendanceInfos: HongTongAttendanceInfoEntity[],
    session?: ClientSession,
  ): Promise<RiskAssessmentUnConfirmedListDocument> {
    if (attendances.length !== attendanceInfos.length)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid parameter. attendances.length !== attendanceInfos.length`,
      });
    const riskAssessmentCheckUsers = attendances.map((attendance, index) => {
      if (attendance instanceof TongPlaceAttendance) {
        return new this.riskAssessmentCheckUserModel({
          uuid: (attendance.user as User).uuid,
          permissionProfileUUID: attendanceInfos[index].uuid,
          profileType: TongPlaceAttendanceInfo.name,
          name: (attendance.user as User).profile.name,
          affiliatedCompany: attendanceInfos[index].affiliatedCompany,
          jobTitle: generateJobTitleStringWithAttendanceInfo(
            attendanceInfos[index],
          ),
          signature: (attendance.user as User).profile.signature,
        });
      } else if (attendance instanceof PartnerCompanyAttendance) {
        return new this.riskAssessmentCheckUserModel({
          uuid: (attendance.user as User).uuid,
          permissionProfileUUID: attendanceInfos[index].uuid,
          profileType: PartnerCompanyAttendanceInfo.name,
          name: (attendance.user as User).profile.name,
          affiliatedCompany: attendanceInfos[index].affiliatedCompany,
          jobTitle: generateJobTitleStringWithAttendanceInfo(
            attendanceInfos[index],
          ),
          signature: (attendance.user as User).profile.signature,
        });
      } else if (attendance instanceof ContractorAttendance) {
        return new this.riskAssessmentCheckUserModel({
          uuid: (attendance.user as User).uuid,
          permissionProfileUUID: attendanceInfos[index].uuid,
          profileType: ContractorAttendanceInfo.name,
          name: (attendance.user as User).profile.name,
          affiliatedCompany: attendanceInfos[index].affiliatedCompany,
          jobTitle: generateJobTitleStringWithAttendanceInfo(
            attendanceInfos[index],
          ),
          signature: (attendance.user as User).profile.signature,
        });
      } else
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid parameter. not supported attendance or attendance info type.`,
        });
    });
    const updatedRiskAssessmentUnConfirmedList =
      await this.riskAssessmentUnConfirmedListModel
        .findOneAndUpdate(
          {
            _id: riskAssessmentUnConfirmedList._id,
          },
          {
            $addToSet: {
              unConfirmedUserList: {
                $each: riskAssessmentCheckUsers,
              },
            },
          },
          { session, new: true },
        )
        .exec();
    updatedRiskAssessmentUnConfirmedList.count =
      updatedRiskAssessmentUnConfirmedList.unConfirmedUserList.length;
    await updatedRiskAssessmentUnConfirmedList.save({ session });
    return updatedRiskAssessmentUnConfirmedList;
  }
  async addCheckUserInConfirmedListWithAttendance(
    riskAssessmentConfirmedList: RiskAssessmentConfirmedListDocument,
    attendances: HongTongAttendanceEntity[],
    attendanceInfos: HongTongAttendanceInfoEntity[],
    session?: ClientSession,
  ): Promise<RiskAssessmentConfirmedListDocument> {
    if (attendances.length !== attendanceInfos.length)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid parameter. attendances.length !== attendanceInfos.length`,
      });
    const riskAssessmentCheckUsers = attendances.map((attendance, index) => {
      if (attendance instanceof TongPlaceAttendance) {
        return new this.riskAssessmentCheckUserModel({
          uuid: (attendance.user as User).uuid,
          permissionProfileUUID: attendanceInfos[index].uuid,
          profileType: TongPlaceAttendanceInfo.name,
          name: (attendance.user as User).profile.name,
          affiliatedCompany: attendanceInfos[index].affiliatedCompany,
          jobTitle: generateJobTitleStringWithAttendanceInfo(
            attendanceInfos[index],
          ),
          signature: (attendance.user as User).profile.signature,
        });
      } else if (attendance instanceof PartnerCompanyAttendance) {
        return new this.riskAssessmentCheckUserModel({
          uuid: (attendance.user as User).uuid,
          permissionProfileUUID: attendanceInfos[index].uuid,
          profileType: PartnerCompanyAttendanceInfo.name,
          name: (attendance.user as User).profile.name,
          affiliatedCompany: attendanceInfos[index].affiliatedCompany,
          jobTitle: generateJobTitleStringWithAttendanceInfo(
            attendanceInfos[index],
          ),
          signature: (attendance.user as User).profile.signature,
        });
      } else if (attendance instanceof ContractorAttendance) {
        return new this.riskAssessmentCheckUserModel({
          uuid: (attendance.user as User).uuid,
          permissionProfileUUID: attendanceInfos[index].uuid,
          profileType: ContractorAttendanceInfo.name,
          name: (attendance.user as User).profile.name,
          affiliatedCompany: attendanceInfos[index].affiliatedCompany,
          jobTitle: generateJobTitleStringWithAttendanceInfo(
            attendanceInfos[index],
          ),
          signature: (attendance.user as User).profile.signature,
        });
      } else
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid parameter. not supported attendance or attendance info type.`,
        });
    });
    const updatedRiskAssessmentConfirmedList =
      await this.riskAssessmentConfirmedListModel
        .findOneAndUpdate(
          {
            _id: riskAssessmentConfirmedList._id,
          },
          {
            $addToSet: {
              confirmedUserList: {
                $each: riskAssessmentCheckUsers,
              },
            },
          },
          { session, new: true },
        )
        .exec();
    updatedRiskAssessmentConfirmedList.count =
      updatedRiskAssessmentConfirmedList.confirmedUserList.length;
    await updatedRiskAssessmentConfirmedList.save({ session });
    return updatedRiskAssessmentConfirmedList;
  }

  async changeConfirmState(
    params: ChangeConfirmStateDto,
    session?: ClientSession,
  ) {
    const [riskAssessmentConfirmedList, riskAssessmentUnConfirmedList] =
      await Promise.all([
        this.findRiskAssessmentConfirmedList(
          new FindRiskAssessmentConfirmListDto(params),
          params.tongPlace,
          session,
        ),
        this.findRiskAssessmentUnConfirmedList(
          new FindRiskAssessmentConfirmListDto(params),
          params.tongPlace,
          session,
        ),
      ]);
    const currentCheckWorkingDate = moment
      .tz(
        new Date(),
        params.tongPlace
          ? params.tongPlace.timeZoneLocale
          : TIME_ZONE['Asia/Seoul'],
      )
      .startOf('day')
      .toDate();
    if (!riskAssessmentUnConfirmedList || !riskAssessmentConfirmedList) {
      return {
        riskAssessmentConfirmedList: {
          checkWorkingDate: currentCheckWorkingDate,
          confirmedUserList: [],
          count: 0,
          document: params.document,
        },
        riskAssessmentUnConfirmedList: {
          checkWorkingDate: currentCheckWorkingDate,
          unConfirmedUserList: [],
          count: 0,
          document: params.document,
        },
      };
    }
    const riskAssessmentCheckUser =
      riskAssessmentUnConfirmedList.unConfirmedUserList.find(
        (item) => item.uuid === params.userUUID,
      );
    if (riskAssessmentCheckUser) {
      const index = riskAssessmentUnConfirmedList.unConfirmedUserList.findIndex(
        (unConfirmedUser) => unConfirmedUser.uuid === params.userUUID,
      );
      if (index !== -1) {
        riskAssessmentConfirmedList.confirmedUserList.push(
          riskAssessmentCheckUser,
        );
        riskAssessmentConfirmedList.count += 1;
        riskAssessmentUnConfirmedList.unConfirmedUserList.splice(index, 1);
        riskAssessmentUnConfirmedList.count -= 1;
      }
      await Promise.all([
        riskAssessmentConfirmedList.save({ session }),
        riskAssessmentUnConfirmedList.save({ session }),
      ]);
    }
    return { riskAssessmentConfirmedList, riskAssessmentUnConfirmedList };
  }
  async changeRiskAssessmentMeetingRecordConfirmState(
    params: ChangeConfirmStateDto,
    session?: ClientSession,
  ) {
    const [riskAssessmentConfirmedList, riskAssessmentUnConfirmedList] =
      await Promise.all([
        this.findRiskAssessmentConfirmedList(
          new FindRiskAssessmentConfirmListDto(params),
          params.tongPlace,
          session,
        ),
        this.findRiskAssessmentUnConfirmedList(
          new FindRiskAssessmentConfirmListDto(params),
          params.tongPlace,
          session,
        ),
      ]);
    const currentCheckWorkingDate = moment
      .tz(
        new Date(),
        params.tongPlace
          ? params.tongPlace.timeZoneLocale
          : TIME_ZONE['Asia/Seoul'],
      )
      .startOf('day')
      .toDate();
    if (!riskAssessmentUnConfirmedList || !riskAssessmentConfirmedList) {
      return {
        riskAssessmentConfirmedList: {
          checkWorkingDate: currentCheckWorkingDate,
          confirmedUserList: [],
          count: 0,
          document: params.document,
        },
        riskAssessmentUnConfirmedList: {
          checkWorkingDate: currentCheckWorkingDate,
          unConfirmedUserList: [],
          count: 0,
          document: params.document,
        },
      };
    }
    const riskAssessmentCheckUser =
      riskAssessmentUnConfirmedList.unConfirmedUserList.find(
        (item) => item.uuid === params.userUUID,
      );
    if (riskAssessmentCheckUser) {
      const index = riskAssessmentUnConfirmedList.unConfirmedUserList.findIndex(
        (unConfirmedUser) => unConfirmedUser.uuid === params.userUUID,
      );
      if (index !== -1) {
        riskAssessmentConfirmedList.confirmedUserList.push(
          riskAssessmentCheckUser,
        );
        riskAssessmentConfirmedList.count += 1;
        riskAssessmentUnConfirmedList.unConfirmedUserList.splice(index, 1);
        riskAssessmentUnConfirmedList.count -= 1;
      }
      await Promise.all([
        riskAssessmentConfirmedList.save({ session }),
        riskAssessmentUnConfirmedList.save({ session }),
      ]);
    }
    return { riskAssessmentConfirmedList, riskAssessmentUnConfirmedList };
  }

  async changeSafetyEducationConfirmState(
    params: ChangeConfirmStateDto,
    session?: ClientSession,
  ) {
    const [riskAssessmentConfirmedList, riskAssessmentUnConfirmedList] =
      await Promise.all([
        this.findSafetyEducationConfirmedList(
          new FindRiskAssessmentConfirmListDto(params),
          params.tongPlace,
          session,
        ),
        this.findSafetyEducationUnConfirmedList(
          new FindRiskAssessmentConfirmListDto(params),
          params.tongPlace,
          session,
        ),
      ]);
    if (!riskAssessmentUnConfirmedList || !riskAssessmentConfirmedList) {
      return {
        riskAssessmentConfirmedList: {
          checkWorkingDate: moment
            .tz(
              new Date(),
              params.tongPlace?.timeZoneLocale
                ? params.tongPlace.timeZoneLocale
                : 'Asia/Seoul',
            )
            .startOf('day')
            .toDate(),
          confirmedUserList: [],
          count: 0,
          document: params.document,
        },
        riskAssessmentUnConfirmedList: {
          checkWorkingDate: moment
            .tz(
              new Date(),
              params.tongPlace?.timeZoneLocale
                ? params.tongPlace.timeZoneLocale
                : 'Asia/Seoul',
            )
            .startOf('day')
            .toDate(),
          unConfirmedUserList: [],
          count: 0,
          document: params.document,
        },
      };
    }

    const riskAssessmentCheckUser =
      riskAssessmentUnConfirmedList.unConfirmedUserList.find(
        (item) => item.uuid === params.userUUID,
      );
    if (riskAssessmentCheckUser) {
      const index = riskAssessmentUnConfirmedList.unConfirmedUserList.findIndex(
        (unConfirmedUser) => unConfirmedUser.uuid === params.userUUID,
      );
      if (index !== -1) {
        riskAssessmentConfirmedList.confirmedUserList.push(
          riskAssessmentCheckUser,
        );
        riskAssessmentConfirmedList.count += 1;
        riskAssessmentUnConfirmedList.unConfirmedUserList.splice(index, 1);
        riskAssessmentUnConfirmedList.count -= 1;
      }
      await Promise.all([
        riskAssessmentConfirmedList.save({ session }),
        riskAssessmentUnConfirmedList.save({ session }),
      ]);
    }
    return { riskAssessmentConfirmedList, riskAssessmentUnConfirmedList };
  }

  async initDocumentConfirmAndUnConfirmListWithHistory(
    params: CallInitConfirmAndUnConfirmListWithAttendanceHistoryBaseDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const {
      attendancesService,
      documentsService,
      document,
      findAttendanceForInitConfirmListDto,
      tongPlaceEntity,
      partnerCompanyUUID,
    } = params;

    if (documentsService.isRiskAssessmentDocumentType(document)) {
      if (documentsService.isTBMDocumentType(document)) {
        if (
          !moment
            .tz(
              moment
                .tz(new Date(), tongPlaceEntity.timeZoneLocale)
                .startOf('day')
                .toDate(),
              tongPlaceEntity.timeZoneLocale,
            )
            .isSame(new Date(document.workingDay), 'day')
        )
          return;
        return await this.callInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistory(
          new CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto(
            {
              findAttendanceForInitConfirmListDto,
              attendancesService,
              documentsService,
              document,
              tongPlaceEntity,
              partnerCompanyUUID,
            },
          ),
          queryRunner,
          session,
        );
      } else if (
        documentsService.isFirstAssessmentDocumentType(document) ||
        documentsService.isOccasionalAssessmentDocumentType(document) ||
        documentsService.isRegularAssessmentDocumentType(document)
      ) {
        const currentDate = moment
          .tz(new Date(), tongPlaceEntity.timeZoneLocale)
          .toDate();
        if (
          !(
            isAfterOrEqual(currentDate, document.startedAt) &&
            isBeforeOrEqual(currentDate, document.endedAt)
          )
        )
          return;
        return await this.callInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistory(
          new CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto(
            {
              findAttendanceForInitConfirmListDto,
              attendancesService,
              documentsService,
              document,
              tongPlaceEntity,
              partnerCompanyUUID,
            },
          ),
          queryRunner,
          session,
        );
      }
      return;
    }
    /**
     * 안전교육 처리
     */
    const currentUTCLocaleDate = moment
      .tz(new Date(), tongPlaceEntity.timeZoneLocale)
      .startOf('day')
      .toDate();
    const conditionMoment = moment.tz(
      currentUTCLocaleDate,
      tongPlaceEntity.timeZoneLocale,
    );
    const educationDate = new Date(document.educationDate);
    if (!conditionMoment.isSame(educationDate, 'day')) {
      return;
    }
    return await this.callInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistory(
      new CallInitSafetyEducationConfirmAndUnConfirmListWithAttendanceHistoryDto(
        {
          findAttendanceForInitConfirmListDto,
          attendancesService,
          documentsService,
          document,
          tongPlaceEntity,
          partnerCompanyUUID,
        },
      ),
      queryRunner,
      session,
    );
  }
  async removeAllDocumentConfirmAndUnConfirmListByDocumentId(
    params: DeleteConfirmAndUnConfirmDto,
    session?: ClientSession,
  ) {
    const { document, documentsService, documentId } = params;
    const mongoFindOptions = { session };
    const onModel = documentsService.isRiskAssessmentDocumentType(document)
      ? RiskAssessmentDocument.getCollectionName()
      : SafetyEducationSchema.getCollectionName();
    const filter = {
      document: documentId,
      onModel,
    };
    const [confirmDeleteResult, unConfirmDeleteResult] = await Promise.all([
      this.riskAssessmentConfirmedListModel
        .deleteMany(filter, mongoFindOptions)
        .exec(),
      this.riskAssessmentUnConfirmedListModel
        .deleteMany(filter, mongoFindOptions)
        .exec(),
    ]);
    const deletedCount =
      confirmDeleteResult.deletedCount + unConfirmDeleteResult.deletedCount;
    return deletedCount;
  }

  formatDate(
    params:
      | FindMappedRiskAssessmentUnConfirmedAndConfirmedCountListDto
      | FindRiskAssessmentConfirmListDto,
    tongPlace?: TongPlace,
  ) {
    return isDate(params.checkWorkingDate)
      ? moment
          .tz(
            params.checkWorkingDate,
            tongPlace ? tongPlace.timeZoneLocale : 'Asia/Seoul',
          )
          .startOf('day')
          .toDate()
      : moment
          .tz(
            parseISO(params.checkWorkingDate),
            tongPlace ? tongPlace.timeZoneLocale : 'Asia/Seoul',
          )
          .startOf('day')
          .toDate();
  }

  private async callInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistory(
    params: CallInitConfirmAndUnConfirmListWithAttendanceHistoryBaseDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    if (
      params instanceof
      CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto
    ) {
      const {
        findAttendanceForInitConfirmListDto,
        attendancesService,
        documentsService,
        document,
        tongPlaceEntity,
        partnerCompanyUUID,
      } = params;
      if (documentsService.isRiskAssessmentDocumentType(document)) {
        /**
         * onlyMember true 이면 근로자만
         * onlyMember false 이면 근로자는 제외하고 대상 찾도록 하고 있는데
         * tbm 문서인 경우 onlyMember false 로 세팅하면서 관리자만 들어감.(올바르지 않은 동작)
         * tbm 문서가 아닌 경우(이경우는 위에서 걸러서 위험성평가문서들임) onlyMember true 로 세팅하면서 근로자만 들어감.(올바른 동작)
         * 즉 tbm 문서인 경우 onlyMember 처리 외에 전체 대상 조회 여부 파라미터 추가 필요.
         */
        const onlyMember = !documentsService.isTBMDocumentType(document);
        if (
          findAttendanceForInitConfirmListDto instanceof
          FindContractorTongPlaceAttendanceForInitConfirmListDto
        ) {
          const { contractorAttendances, contractorAttendanceInfos } =
            await attendancesService.findContractorAttendanceForInitRiskAssessmentConfirmAndUnConfirmList(
              findAttendanceForInitConfirmListDto,
              onlyMember,
              documentsService.isTBMDocumentType(document),
              queryRunner,
            );
          const { riskAssessmentUnConfirmedList } =
            await documentsService.initRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistory(
              new InitConfirmListWithAttendanceHistoryDto({
                document: document,
                tongPlace: tongPlaceEntity,
                attendances: contractorAttendances,
                attendanceInfos: contractorAttendanceInfos,
              }),
              this,
              session,
            );
          return { riskAssessmentUnConfirmedList };
        } else if (
          findAttendanceForInitConfirmListDto instanceof
            FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto &&
          partnerCompanyUUID
        ) {
          const { partnerCompanyAttendances, partnerCompanyAttendanceInfos } =
            await attendancesService.findPartnerCompanyAttendanceForInitRiskAssessmentConfirmAndUnConfirmList(
              new FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto({
                partnerCompanyUUID: partnerCompanyUUID,
                tongPlaceEntity,
              }),
              queryRunner,
            );
          const { riskAssessmentUnConfirmedList } =
            await documentsService.initRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistory(
              new InitConfirmListWithAttendanceHistoryDto({
                document: document,
                tongPlace: tongPlaceEntity,
                attendances: partnerCompanyAttendances,
                attendanceInfos: partnerCompanyAttendanceInfos,
              }),
              this,
              session,
            );
          return { riskAssessmentUnConfirmedList };
        } else if (
          findAttendanceForInitConfirmListDto instanceof
          FindTongPlaceAttendanceForInitConfirmListDto
        ) {
          const { tongPlaceAttendances, tongPlaceAttendanceInfos } =
            await attendancesService.findTongPlaceAttendanceForInitRiskAssessmentConfirmAndUnConfirmList(
              new FindTongPlaceAttendanceForInitConfirmListDto({
                tongPlaceEntity,
              }),
              queryRunner,
            );
          const { riskAssessmentUnConfirmedList } =
            await documentsService.initRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistory(
              new InitConfirmListWithAttendanceHistoryDto({
                document: document,
                tongPlace: tongPlaceEntity,
                attendances: tongPlaceAttendances,
                attendanceInfos: tongPlaceAttendanceInfos,
              }),
              this,
              session,
            );

          return { riskAssessmentUnConfirmedList };
        }
        /**
         * 미지원 출근 파라미터 에러 처리할 곳
         */
        return;
      }
      /**
       * 미지원 위험성 평가 에러 처리할 곳
       */
      return;
    } else if (
      params instanceof
      CallInitSafetyEducationConfirmAndUnConfirmListWithAttendanceHistoryDto
    ) {
      /**
       * 안전교육 처리할 곳
       */
      const {
        findAttendanceForInitConfirmListDto,
        attendancesService,
        documentsService,
        document,
        tongPlaceEntity,
        partnerCompanyUUID,
      } = params;
      if (
        findAttendanceForInitConfirmListDto instanceof
        FindContractorTongPlaceAttendanceForInitConfirmListDto
      ) {
        const { contractorAttendances, contractorAttendanceInfos } =
          await attendancesService.findContractorAttendanceForInitRiskAssessmentConfirmAndUnConfirmList(
            findAttendanceForInitConfirmListDto,
            false,
            false,
            queryRunner,
          );
        const { riskAssessmentUnConfirmedList } =
          await documentsService.initRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistory(
            new InitConfirmListWithAttendanceHistoryDto({
              document: document,
              tongPlace: tongPlaceEntity,
              attendances: contractorAttendances,
              attendanceInfos: contractorAttendanceInfos,
            }),
            this,
            session,
          );
        return { riskAssessmentUnConfirmedList };
      } else if (
        findAttendanceForInitConfirmListDto instanceof
          FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto &&
        partnerCompanyUUID
      ) {
        const { partnerCompanyAttendances, partnerCompanyAttendanceInfos } =
          await attendancesService.findPartnerCompanyAttendanceForInitRiskAssessmentConfirmAndUnConfirmList(
            new FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto({
              partnerCompanyUUID: partnerCompanyUUID,
              tongPlaceEntity,
            }),
            queryRunner,
          );
        const { riskAssessmentUnConfirmedList } =
          await documentsService.initRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistory(
            new InitConfirmListWithAttendanceHistoryDto({
              document: document,
              tongPlace: tongPlaceEntity,
              attendances: partnerCompanyAttendances,
              attendanceInfos: partnerCompanyAttendanceInfos,
            }),
            this,
            session,
          );
        return { riskAssessmentUnConfirmedList };
      } else if (
        findAttendanceForInitConfirmListDto instanceof
        FindTongPlaceAttendanceForInitConfirmListDto
      ) {
        const { tongPlaceAttendances, tongPlaceAttendanceInfos } =
          await attendancesService.findTongPlaceAttendanceForInitRiskAssessmentConfirmAndUnConfirmList(
            new FindTongPlaceAttendanceForInitConfirmListDto({
              tongPlaceEntity,
            }),
            queryRunner,
          );
        const { riskAssessmentUnConfirmedList } =
          await documentsService.initRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistory(
            new InitConfirmListWithAttendanceHistoryDto({
              document: document,
              tongPlace: tongPlaceEntity,
              attendances: tongPlaceAttendances,
              attendanceInfos: tongPlaceAttendanceInfos,
            }),
            this,
            session,
          );

        return { riskAssessmentUnConfirmedList };
      } else if (
        this.isFindAttendancesForSafetyEducationInitConfirmListDto(
          findAttendanceForInitConfirmListDto,
        )
      ) {
        const findContractorAttendanceForInitConfirmListDto =
          new FindContractorTongPlaceAttendanceForInitConfirmListDto({
            ...(findAttendanceForInitConfirmListDto as FindAttendancesForSafetyEducationInitConfirmListDto),
          });
        const [
          { contractorAttendances, contractorAttendanceInfos },
          { partnerCompanyAttendances, partnerCompanyAttendanceInfos },
        ] = await Promise.all([
          attendancesService.findContractorAttendanceForInitRiskAssessmentConfirmAndUnConfirmList(
            findContractorAttendanceForInitConfirmListDto,
            false,
            false,
            queryRunner,
          ),
          attendancesService.findPartnerCompanyAttendanceForInitRiskAssessmentConfirmAndUnConfirmList(
            new FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto({
              partnerCompanyUUID: partnerCompanyUUID,
              tongPlaceEntity,
            }),
            queryRunner,
          ),
        ]);
        const { riskAssessmentUnConfirmedList } =
          await documentsService.initRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistory(
            new InitConfirmListWithAttendanceHistoryDto({
              document: document,
              tongPlace: tongPlaceEntity,
              attendances: [
                ...contractorAttendances,
                ...partnerCompanyAttendances,
              ],
              attendanceInfos: [
                ...contractorAttendanceInfos,
                ...partnerCompanyAttendanceInfos,
              ],
            }),
            this,
            session,
          );

        return { riskAssessmentUnConfirmedList };
      }
      return;
    }
    /**
     * 미지원 파라미터 에러 처리할 곳
     */
    return;
  }
  private isFindAttendancesForSafetyEducationInitConfirmListDto(
    instance: FindTongPlaceAttendanceForInitConfirmListDto,
  ): instance is FindAttendancesForSafetyEducationInitConfirmListDto {
    return (
      instance instanceof FindAttendancesForSafetyEducationInitConfirmListDto
    );
  }
}
