import { Inject, Injectable } from '@nestjs/common';
import {
  FCMSendTransactionDocument,
  FcmSendTransactionSchema,
} from './schemas/fcm-send-transaction.schema';
import {
  ClientSession,
  FilterQuery,
  Model,
  Types,
  UpdateQuery,
} from 'mongoose';
import {
  EmergencySirenSendTransactionDocument,
  EmergencySirenSendTransactionSchema,
} from './schemas/emergency-siren-send-transaction.schema';
import {
  EmergencySirenDocument,
  EmergencySirenSchema,
} from './schemas/emergency-siren.schema';
import {
  EscapeTargetDocument,
  EscapeTargetSchema,
} from './schemas/escape-target.schema';
import {
  AddLocationsToEscapeTargetUserDto,
  GetEscapeTargetUsersSpecificOrgDto,
  GetOneEscapeTargetUserDetailDto,
  UpdateEscapeStateToEscapeTargetUserDto,
} from './dto/target-user.dto';
import { PointDocument, PointSchema } from './schemas/point.schema';
import {
  EscapeTargetDocumentListPayloadDefaultFilter,
  EscapeTargetDocumentPayloadDefaultFilter,
  EscapeTargetDocumentPayloadIncludeLatestLocationFilter,
} from '../message-gate-way/constants/escape-target-document.filter';
import { GetTakeNo } from '../../utils/PageNationUtils';
import { EscapeTargetCursorFilterQueryGenerator } from './filter-query-generators/escape-target-cursor-filter-query-generator';

@Injectable()
export class EmergencySirenTargetUsersService {
  constructor(
    @Inject(FcmSendTransactionSchema.getModelInjectName())
    private readonly fcmSendTransactionDocumentModel: Model<FCMSendTransactionDocument>,
    @Inject(EmergencySirenSendTransactionSchema.getModelInjectName())
    private readonly emergencySirenSendTransactionDocumentModel: Model<EmergencySirenSendTransactionDocument>,
    @Inject(EmergencySirenSchema.getModelInjectName())
    private readonly emergencySirenDocumentModel: Model<EmergencySirenDocument>,
    @Inject(EscapeTargetSchema.getModelInjectName())
    private readonly escapeTargetDocumentModel: Model<EscapeTargetDocument>,
    @Inject(PointSchema.getModelInjectName())
    private readonly pointDocumentModel: Model<PointDocument>,
  ) {}
  async addLocationHistoryToUser(
    paramsDto: AddLocationsToEscapeTargetUserDto,
    session?: ClientSession,
  ) {
    return await this.escapeTargetDocumentModel
      .findOneAndUpdate(
        {
          userUUID: paramsDto.userUUID,
          emergencySiren: paramsDto.emergencySirenId,
        },
        {
          $push: {
            locationHistory: paramsDto.points.map(
              (point) =>
                new this.pointDocumentModel({
                  type: 'Point',
                  coordinates: [point.longitude, point.latitude],
                }),
            ),
          },
        },
        { session, new: true },
      )
      .exec();
  }

  async findEscapeTargetUsersSpecificOrg(
    params: GetEscapeTargetUsersSpecificOrgDto,
    session?: ClientSession,
  ) {
    const escapeTargetCursorFilterQueryGenerator =
      new EscapeTargetCursorFilterQueryGenerator();
    const findOptions = {
      session,
    };
    const curSorFilterQuery: FilterQuery<EscapeTargetDocument> =
      escapeTargetCursorFilterQueryGenerator.generateGetSpecificOrgEscapeTargetCursorFilterQuery(
        params,
      );
    const countFilterQuery: FilterQuery<EscapeTargetDocument> =
      escapeTargetCursorFilterQueryGenerator.setOrgUUIDToFilterQuery(
        {
          emergencySiren: params.emergencySirenId,
        },
        params,
      );
    const isEscapedUserFilterQuery: FilterQuery<EscapeTargetDocument> = {
      ...countFilterQuery,
      isEscape: true,
    };
    const isNotEscapedUserFilterQuery: FilterQuery<EscapeTargetDocument> = {
      ...countFilterQuery,
      isEscape: false,
    };
    const limit = GetTakeNo(params.count);
    return await Promise.all([
      this.escapeTargetDocumentModel
        .find(
          curSorFilterQuery,
          EscapeTargetDocumentPayloadIncludeLatestLocationFilter,
          findOptions,
        )
        .sort({
          updatedAt: 'descending',
          _id: 'descending',
        })
        .limit(limit)
        .exec(),
      this.escapeTargetDocumentModel
        .countDocuments(countFilterQuery, findOptions)
        .exec(),
      this.escapeTargetDocumentModel
        .countDocuments(isEscapedUserFilterQuery, findOptions)
        .exec(),
      this.escapeTargetDocumentModel
        .countDocuments(isNotEscapedUserFilterQuery, findOptions)
        .exec(),
    ]);
  }

  async findEscapeTargetUserByEmergencySirenId(
    emergencySirenId: Types.ObjectId | string,
    session?: ClientSession,
  ) {
    const filterQuery: FilterQuery<EscapeTargetDocument> = {
      emergencySiren: emergencySirenId,
    };
    return await this.escapeTargetDocumentModel
      .find(filterQuery, EscapeTargetDocumentListPayloadDefaultFilter, {
        session,
      })
      .sort({
        contractorUUID: 'descending',
        partnerCompanyUUID: 'descending',
        _id: 'descending',
      })
      .exec();
  }

  async getOneEscapeTargetUserForDetail(
    params: GetOneEscapeTargetUserDetailDto,
    includeAllHistory = false,
    session?: ClientSession,
  ) {
    const { emergencySirenId, userUUID, tongPlaceUUID } = params;
    const filterQuery: FilterQuery<EscapeTargetDocument> = {
      emergencySiren: emergencySirenId,
      tongPlaceUUID,
      userUUID,
    };
    return await this.escapeTargetDocumentModel
      .findOne(
        filterQuery,
        includeAllHistory
          ? EscapeTargetDocumentPayloadDefaultFilter
          : EscapeTargetDocumentPayloadIncludeLatestLocationFilter,
        {
          session,
        },
      )
      .exec();
  }

  async updateEscapeStateToUser(
    paramsDto: UpdateEscapeStateToEscapeTargetUserDto,
    session?: ClientSession,
  ) {
    const current = new Date();
    const update: UpdateQuery<EscapeTargetDocument> = paramsDto.isEscape
      ? {
          isEscape: paramsDto.isEscape,
          escapedAtUTC: current,
          escapedAtLocal: current,
        }
      : {
          $set: {
            isEscape: paramsDto.isEscape,
          },
          $unset: {
            escapedAtUTC: '',
            escapedAtLocal: '',
          },
        };
    return await this.escapeTargetDocumentModel
      .findOneAndUpdate(
        {
          userUUID: paramsDto.userUUID,
          emergencySiren: paramsDto.emergencySirenId,
        },
        update,
        { session, new: true },
      )
      .exec();
  }
}
