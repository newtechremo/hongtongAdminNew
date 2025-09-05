import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
} from '@nestjs/common';
import { FORBIDDEN_MESSAGE } from '@nestjs/core/guards';
import { instanceToPlain } from 'class-transformer';
import { isNumber } from 'class-validator';
import * as moment from 'moment-timezone';
import mongoose, {
  ClientSession,
  FilterQuery,
  Model,
  ProjectionType,
  Types,
  UpdateQuery,
} from 'mongoose';
import { QueryRunner, Repository } from 'typeorm';
import {
  HongTongAttendanceEntity,
  HongTongAttendanceInfoEntity,
  HongTongPermissionProfileEntity,
} from '../../base/hongTongBaseEntity';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT } from '../../constants/FileMimeConstants';
import {
  DOCUMENT_ATTACHMENT_MAX_LENGTH,
  SAFETY_EDUCATION_IMAGES_LIST_LENGTH,
  SAFETY_EDUCATION_TIME_MAX_LENGTH,
  SAFETY_EDUCATION_TIME_MIN_LENGTH,
} from '../../constants/MongoConstraintConstants';
import {
  SAFETY_EDUCATION_META_DATA_REPOSITORY,
  SAFETY_EDUCATION_META_DATA_TEMPLATES,
} from '../../constants/ProvideConstants';
import { arrayMinMaxLengthValidator } from '../../mongo-database/utils/validators/schema-property-validators';
import { GetPageNo, GetTakeNo } from '../../utils/PageNationUtils';
import { transformBadRequestExceptionMessageFromMongoValidatorError } from '../../utils/StringUtil';
import {
  ApprovalItem as ApprovalLineItemSchema,
  ApprovalItemDocument,
} from '../approval-items/schemas/approval-item.schema';
import { ApprovalLine } from '../approval-lines/entities/approval-line.entity';
import {
  ApprovalLine as ApprovalLineSchema,
  ApprovalLineDocument,
} from '../approval-lines/schemas/approval-line.schema';
import { UpdateTongPlaceAttendanceApproveDto } from '../attendances/dto/update-attendance-approve.dto';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { CheckDocumentsService } from '../documents/check-documents.service';
import { DocumentsService } from '../documents/documents.service';
import { ChangeConfirmStateDto } from '../documents/dto/change-confirm-state.dto';
import { CreateRiskAssessmentConfirmListDto } from '../documents/dto/create-risk-assessment-confirm-list.dto';
import { DeleteConfirmAndUnConfirmDto } from '../documents/dto/delete-confirm-and-un-confirm.dto';
import { FindRiskAssessmentConfirmListDto } from '../documents/dto/find-risk-assessment-confirm-list.dto';
import { UpdateTongPlaceApprovalItemDto } from '../documents/dto/update-approval-line.dto';
import {
  SimpleTextItemDocument,
  SimpleTextItemSchema,
} from '../documents/schemas/simple-text-item-schema';
import { generateJobTitleStringWithJobTitle } from '../documents/utils/generate-job-title-string';
import {
  DefaultFileDocument,
  DefaultFilePropsType,
  DefaultFileSchema,
} from '../files/schemas/default-file.schema';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { SAFETY_EDUCATION_DEFAULT_PROJECTION } from './constants/safety-education.default-projection';
import {
  AddSafetyEducationAttachmentByPartnerCompanyDto,
  AddSafetyEducationAttachmentDto,
  AddSafetyEducationImageByPartnerCompanyDto,
  AddSafetyEducationImageDto,
} from './dto/add-safety-education-image.dto';
import { AddNoteItemDto } from './dto/create-note.dto';
import { CreateSafetyEducationLatestConfirmUserDto } from './dto/create-safety-education-latest-confirm-user.dto';
import { CreateSafetyEducationLatestConfirmDto } from './dto/create-safety-education-latest-confirm.dto';
import {
  CreateSafetyEducationDto,
  CreateSafetyEducationEducationTimeItemDto,
  CreateSafetyEducationReviewDto,
} from './dto/create-safety-education.dto';
import { DeleteNoteItemDto } from './dto/delete-note.dto';
import {
  DeleteSafetyEducationAttachmentByPartnerCompanyDto,
  DeleteSafetyEducationAttachmentDto,
  DeleteSafetyEducationImageByPartnerCompanyDto,
  DeleteSafetyEducationImageDto,
} from './dto/delete-safety-education-image.dto';
import { GetOverMonthSafetyEducationLatestConfirmDto } from './dto/find-safety-education-latest-confirm.dto';
import {
  FindLatestOneSafetyEducationByEducationCategoryDto,
  FindLatestOneSafetyEducationByEducationCategoryForPartnerCompanyDto,
  GetAllSafetyEducationDto,
  GetOneDetailSafetyEducationDto,
} from './dto/find-safety-education.dto';
import {
  RemoveSafetyEducationByPartnerCompanyDto,
  RemoveSafetyEducationDto,
} from './dto/remove-safety-education.dto';
import { UpdateSafetyEducationAllPropertiesDto } from './dto/update-safety-education-all-properties.dto';
import { UpdateSafetyEducationLatestConfirmDto } from './dto/update-safety-education-latest-confirm';
import {
  UpdateSafetyEducationDayByPartnerCompanyDto,
  UpdateSafetyEducationDayDto,
  UpdateSafetyEducationTimeDto,
} from './dto/update-safety-education.dto';
import { SafetyEducationMetaData } from './entities/safetyEducationMetaData.entity';
import { SAFETY_EDUCATION_CATEGORY } from './enum/safety-education-category.enum';
import { SafetyEducationMetaDataProviderFactoryResultType } from './safety-education-meta-data-model.provider';
import {
  SafetyEducationLatestConfirmDocument,
  SafetyEducationLatestConfirmSchema,
} from './schemas/safety-education-latest-confirm.schema';
import {
  SafetyEducationLatestUserDocument,
  SafetyEducationLatestUserSchema,
} from './schemas/safety-education-latest-user.schema';
import {
  SafetyEducationMetaDataDocument,
  SafetyEducationMetaDataSchema,
} from './schemas/safety-education-meta-data.schema';
import {
  SafetyEducationTimeDocument,
  SafetyEducationTimeSchema,
} from './schemas/safety-education-time.schema';
import {
  SafetyEducationDocument,
  SafetyEducationSchema,
} from './schemas/safety-education.schema';

@Injectable()
export class SafetyEducationsService {
  constructor(
    @Inject(SAFETY_EDUCATION_META_DATA_TEMPLATES)
    private readonly safetyEducationMetaDataTemplates: SafetyEducationMetaDataProviderFactoryResultType,
    @Inject(SAFETY_EDUCATION_META_DATA_REPOSITORY)
    private readonly safetyEducationMetaDataRepository: Repository<SafetyEducationMetaData>,
    @Inject(SafetyEducationSchema.getModelInjectName())
    private readonly safetyEducationModel: Model<SafetyEducationDocument>,
    @Inject(SafetyEducationTimeSchema.getModelInjectName())
    private readonly safetyEducationTimeModel: Model<SafetyEducationTimeDocument>,
    @Inject(ApprovalLineSchema.getModelInjectName())
    private readonly approvalLineDocumentModel: Model<ApprovalLineDocument>,
    @Inject(ApprovalLineItemSchema.getModelInjectName())
    private readonly approvalItemDocumentModel: Model<ApprovalItemDocument>,
    @Inject(SafetyEducationLatestConfirmSchema.getModelInjectName())
    private readonly safetyEducationLatestConfirmModel: Model<SafetyEducationLatestConfirmDocument>,
    @Inject(SafetyEducationLatestUserSchema.getModelInjectName())
    private readonly safetyEducationLatestUserModel: Model<SafetyEducationLatestUserDocument>,
    @Inject(SimpleTextItemSchema.getModelInjectName())
    private readonly simpleTextItemDocumentModel: Model<SimpleTextItemDocument>,
    @Inject(SafetyEducationMetaDataSchema.getModelInjectName())
    private readonly safetyEducationMetaDataDocumentModel: Model<SafetyEducationMetaDataDocument>,
    @Inject(DefaultFileSchema.getModelInjectName())
    private readonly defaultFileModel: Model<DefaultFileDocument>,
    private readonly checkDocumentsService: CheckDocumentsService,
  ) {}

  getNormalSafetyEducationMetaDataList() {
    return this.safetyEducationMetaDataTemplates.get()
      .normalSafetyEducationMetaDataTemplates;
  }

  getSpecialSafetyEducationMetaData() {
    return this.safetyEducationMetaDataTemplates.get()
      .specialSafetyEducationMetaDataTemplate;
  }

  getSafetyEducationMetaDataListWithUUIDList(uuidList: string[]) {
    return []
      .concat(
        this.safetyEducationMetaDataTemplates.get()
          .normalSafetyEducationMetaDataTemplates,
        this.safetyEducationMetaDataTemplates.get()
          .specialSafetyEducationMetaDataTemplate,
      )
      .filter((item) => uuidList?.find((uuid) => item.uuid === uuid));
  }

  async createSafetyEducation(
    params: CreateSafetyEducationDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const conditionDate = moment
      .tz(new Date(Date.now()), params.tongPlaceEntity.timeZoneLocale)
      .endOf('day')
      .toDate();
    const condition = conditionDate.valueOf() >= params.educationDate.valueOf();
    const conditionDay = moment
      .tz(conditionDate, params.tongPlaceEntity.timeZoneLocale)
      .get('day');
    const paramDay = moment
      .tz(params.educationDate, params.tongPlaceEntity.timeZoneLocale)
      .get('day');
    if (condition) {
      if (conditionDay !== paramDay)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} Safety education past or current the education date cannot be create.`,
        });
    }
    const approvalLineDocument = this.createApprovalLineDocument(
      params.approvalLine,
    );
    const notesDocument = this.createNoteDocuments(params.notes);
    const educationTimeDocuments = this.createSafetyEducationTimeDocuments(
      params.educationTimes,
    );
    const safetyEducationMetaData = this.createSafetyEducationMetaDataDocuments(
      params.safetyEducationMetaData,
    );
    const attachments = this.createAttachmentDocuments(params.attachments);
    const safetyEducationDocument = new this.safetyEducationModel({
      ...params,
      safetyEducationMetaData,
      attachments,
      approvalLine: approvalLineDocument,
      notes: notesDocument,
      educationTimes: educationTimeDocuments,
    });
    await safetyEducationDocument.save({ session });
    return safetyEducationDocument;
  }

  async toggleApproveState(
    params: UpdateTongPlaceApprovalItemDto,
    session?: ClientSession,
  ) {
    const notFoundElemIndex = -1;
    const document = await this.safetyEducationModel
      .findOne(
        {
          _id: params.documentId,
          'tongPlace.uuid': params.tongPlaceUUID,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document`,
      });
    const existApprovalItemIndex =
      document.approvalLine.approvalItemList.findIndex(
        (approvalItem) => approvalItem._id.toString() === params.approvalItemId,
      );
    if (existApprovalItemIndex === notFoundElemIndex)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found approval item`,
      });
    if (
      document.approvalLine.approvalItemList[existApprovalItemIndex]
        .profileUUID !== params.profileUUID
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} can't approve other user's approval item`,
      });
    document.approvalLine.approvalItemList[
      existApprovalItemIndex
    ].approvalState =
      !document.approvalLine.approvalItemList[existApprovalItemIndex]
        .approvalState;
    const isApprovedCount = document.approvalLine.approvalItemList.reduce(
      (curr, acc) => {
        if (acc.approvalState) return curr + 1;
        return curr;
      },
      0,
    );
    const isApproved =
      isApprovedCount === document.approvalLine.approvalItemList.length;
    document.isApproved = isApproved;
    await this.safetyEducationModel
      .findOneAndUpdate(
        {
          _id: document._id,
        },
        {
          $set: {
            isApproved,
            'approvalLine.approvalItemList.$[elem].approvalState':
              document.approvalLine.approvalItemList[existApprovalItemIndex]
                .approvalState,
          },
        },
        {
          session,
          arrayFilters: [
            {
              'elem._id': {
                $eq: document.approvalLine.approvalItemList[
                  existApprovalItemIndex
                ]._id,
              },
            },
          ],
        },
      )
      .exec();
    return document.approvalLine.approvalItemList[existApprovalItemIndex];
  }

  async findSafetyEducations(
    paramsDto: GetAllSafetyEducationDto,
    tongPlace: TongPlace,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const copiedPlainParams = instanceToPlain(paramsDto);
    const {
      tongPlaceUUID,
      contractorUUID,
      partnerCompanyUUID,
      educationCategory,
      educationDate,
      page,
      count,
    } = copiedPlainParams;
    /**
     * 2025-06-30 안전교육 협력사도 작성 가능하도록 수정작업 함에 따라
     * 조회도 조직별로 가능해야 함.
     */
    const filter: FilterQuery<SafetyEducationDocument> = {};
    if (contractorUUID) {
      const contractorFilters = [
        {
          'contractor.uuid': contractorUUID,
          'tongPlace.uuid': tongPlaceUUID,
        },
        {
          'tongPlace.uuid': tongPlaceUUID,
        },
      ];
      filter['$or'] = contractorFilters;
    } else if (partnerCompanyUUID) {
      const partnerCompanyFilters = [
        {
          'partnerCompany.uuid': partnerCompanyUUID,
          'tongPlace.uuid': tongPlaceUUID,
        },
      ];
      filter['$or'] = partnerCompanyFilters;
    } else {
      const tongPlaceFilters = [
        {
          'tongPlace.uuid': tongPlaceUUID,
        },
      ];
      filter['$or'] = tongPlaceFilters;
    }
    if (!paramsDto.withDeleted) {
      filter['deletedAt'] = { $exists: false };
    }
    if (educationCategory)
      filter['educationCategory'] = paramsDto.educationCategory;
    if (educationDate) {
      filter['educationDate'] = {
        $lte: moment
          .tz(new Date(educationDate), tongPlace.timeZoneLocale)
          .endOf('month')
          .toDate(),
        $gte: moment
          .tz(new Date(educationDate), tongPlace.timeZoneLocale)
          .startOf('month')
          .toDate(),
      };
    }
    const pageNo = GetPageNo(page);
    const limit = GetTakeNo(count);
    const [documents, totalCount] = await Promise.all([
      this.safetyEducationModel
        .find(filter, SAFETY_EDUCATION_DEFAULT_PROJECTION, mongoFindOptions)
        .sort({ educationDate: 'desc', _id: 'desc' })
        .skip(pageNo * limit)
        .limit(limit)
        .exec(),
      this.safetyEducationModel.countDocuments(filter, mongoFindOptions).exec(),
    ]);
    return { documents, totalCount };
  }

  async findOneSafetyEducation(
    paramsDto: GetOneDetailSafetyEducationDto,
    tongPlace: TongPlace,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const document = await this.safetyEducationModel
      .findOne({ _id: paramsDto.documentId }, {}, { session })
      .exec();
    if (!document)
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} document not exists`,
      });
    const findRiskAssessmentConfirmListDto =
      new FindRiskAssessmentConfirmListDto({
        document: paramsDto.documentId,
        checkWorkingDate: moment
          .tz(document.educationDate, tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate(),
      });

    const [safetyEducationConfirmedList, safetyEducationUnConfirmedList] =
      await Promise.all([
        this.checkDocumentsService.findSafetyEducationConfirmedList(
          findRiskAssessmentConfirmListDto,
          tongPlace,
          session,
        ),
        this.checkDocumentsService.findSafetyEducationUnConfirmedList(
          findRiskAssessmentConfirmListDto,
          tongPlace,
          session,
        ),
      ]);
    return {
      document,
      safetyEducationConfirmedList,
      safetyEducationUnConfirmedList,
    };
  }
  async findLatestOneSafetyEducationByEducationCategory(
    paramsDto:
      | FindLatestOneSafetyEducationByEducationCategoryDto
      | FindLatestOneSafetyEducationByEducationCategoryForPartnerCompanyDto,
    tongPlace: TongPlace,
    session?: ClientSession,
  ) {
    const filterQuery: FilterQuery<SafetyEducationDocument> =
      paramsDto instanceof
      FindLatestOneSafetyEducationByEducationCategoryForPartnerCompanyDto
        ? {
            'tongPlace.uuid': paramsDto.tongPlaceUUID,
            'partnerCompany.uuid': paramsDto.partnerCompanyUUID,
            educationCategory: paramsDto.educationCategory,
          }
        : {
            'tongPlace.uuid': paramsDto.tongPlaceUUID,
            educationCategory: paramsDto.educationCategory,
          };
    const projection: ProjectionType<SafetyEducationDocument> = {};
    const document = await this.safetyEducationModel
      .findOne(filterQuery, projection, { session })
      .sort({
        educationDate: 'desc',
        _id: 'desc',
      })
      .exec();
    if (!document)
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} document not exists`,
      });
    const findRiskAssessmentConfirmListDto =
      new FindRiskAssessmentConfirmListDto({
        document: document._id.toString(),
        checkWorkingDate: moment
          .tz(document.educationDate, tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate(),
      });

    const [safetyEducationConfirmedList, safetyEducationUnConfirmedList] =
      await Promise.all([
        this.checkDocumentsService.findSafetyEducationConfirmedList(
          findRiskAssessmentConfirmListDto,
          tongPlace,
          session,
        ),
        this.checkDocumentsService.findSafetyEducationUnConfirmedList(
          findRiskAssessmentConfirmListDto,
          tongPlace,
          session,
        ),
      ]);
    return {
      document,
      safetyEducationConfirmedList,
      safetyEducationUnConfirmedList,
    };
  }

  async findOneInternalSafetyEducation(
    paramsDto: GetOneDetailSafetyEducationDto,
    session?: ClientSession,
  ) {
    const document = await this.safetyEducationModel
      .findOne({ _id: paramsDto.documentId }, {}, { session })
      .exec();
    if (!document)
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} document not exists`,
      });
    return {
      document,
    };
  }

  async findInternalSafetyEducations(
    paramsDto: GetAllSafetyEducationDto,
    tongPlace: TongPlace,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const filter: FilterQuery<SafetyEducationDocument> = {
      'tongPlace.uuid': paramsDto.tongPlaceUUID,
    };
    if (!paramsDto.withDeleted) {
      filter['deletedAt'] = { $exists: false };
    }
    if (paramsDto.contractorUUID) {
      filter['contractor.uuid'] = paramsDto.contractorUUID;
    }
    if (paramsDto.educationCategory)
      filter['educationCategory'] = paramsDto.educationCategory;
    if (paramsDto.educationDate) {
      filter['educationDate'] = {
        $lte: moment
          .tz(new Date(paramsDto.educationDate), tongPlace.timeZoneLocale)
          .endOf('month')
          .toDate(),
        $gte: moment
          .tz(new Date(paramsDto.educationDate), tongPlace.timeZoneLocale)
          .startOf('month')
          .toDate(),
      };
    }
    const page = GetPageNo(paramsDto.page);
    const limit = GetTakeNo(paramsDto.count);
    return await this.safetyEducationModel
      .find(filter, SAFETY_EDUCATION_DEFAULT_PROJECTION, mongoFindOptions)
      .sort({ educationDate: 'desc', _id: 'desc' })
      .skip(page * limit)
      .limit(limit)
      .exec();
  }
  async findInternalALLSafetyEducations(
    paramsDto: GetAllSafetyEducationDto,
    tongPlace: TongPlace,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const filter: FilterQuery<SafetyEducationDocument> = {
      'tongPlace.uuid': paramsDto.tongPlaceUUID,
    };
    if (!paramsDto.withDeleted) {
      filter['deletedAt'] = { $exists: false };
    }
    if (paramsDto.contractorUUID) {
      filter['contractor.uuid'] = paramsDto.contractorUUID;
    }
    if (paramsDto.educationCategory)
      filter['educationCategory'] = paramsDto.educationCategory;
    if (paramsDto.educationDate) {
      filter['educationDate'] = {
        $lte: moment
          .tz(new Date(paramsDto.educationDate), tongPlace.timeZoneLocale)
          .endOf('month')
          .toDate(),
        $gte: moment
          .tz(new Date(paramsDto.educationDate), tongPlace.timeZoneLocale)
          .startOf('month')
          .toDate(),
      };
    }
    return await this.safetyEducationModel
      .find(filter, SAFETY_EDUCATION_DEFAULT_PROJECTION, mongoFindOptions)
      .sort({ educationDate: 'desc', _id: 'desc' })
      .exec();
  }
  /**
   * 해당 현장의 운영기간중인 교육일인 안전교육 들에 대해서 목록 조회해서
   * 목록에 확인자 미확인자 제거.
   * @param body
   * @param tongPlace
   * @param updatedAttendanceResult
   * @param queryRunner
   * @param session
   */
  async removeSafetyEducationConfirmAndUnConfirmList(
    body: UpdateTongPlaceAttendanceApproveDto,
    tongPlace: TongPlace,
    updatedAttendanceResult: {
      updatedAttendanceInfo: Awaited<HongTongAttendanceInfoEntity>[];
      updatedAttendance: HongTongAttendanceEntity[];
    },
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const currDate = moment
      .tz(new Date(), tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const findOperationSafetyEducationParamsDto =
      new GetAllSafetyEducationDto();
    findOperationSafetyEducationParamsDto.tongPlaceUUID = body.tongPlaceUUID;
    findOperationSafetyEducationParamsDto.educationDate = currDate;
    const operatingSafetyEducationDocuments =
      await this.findInternalALLSafetyEducations(
        findOperationSafetyEducationParamsDto,
        tongPlace,
        queryRunner,
        session,
      );
    const { riskAssessmentConfirmedList, riskAssessmentUnConfirmedList } =
      await this.checkDocumentsService.findRiskAssessmentConfirmAndUnConfirmListByMultipleParams(
        operatingSafetyEducationDocuments.map(
          (document) =>
            new FindRiskAssessmentConfirmListDto({
              document: document._id.toHexString(),
              checkWorkingDate: currDate,
            }),
        ),
        'SafetyEducationDocument',
        session,
      );
    await Promise.all([
      ...riskAssessmentConfirmedList.map((confirmedList) =>
        this.checkDocumentsService.removeCheckUserInConfirm(
          confirmedList,
          updatedAttendanceResult.updatedAttendance,
          updatedAttendanceResult.updatedAttendanceInfo,
          session,
        ),
      ),
      ...riskAssessmentUnConfirmedList.map((unConfirmedList) =>
        this.checkDocumentsService.removeCheckUserInUnConfirmList(
          unConfirmedList,
          updatedAttendanceResult.updatedAttendance,
          updatedAttendanceResult.updatedAttendanceInfo,
          session,
        ),
      ),
    ]);
    return { operatingSafetyEducationDocuments };
  }
  /**
   * 해당 현장의 운영기간중인 교육일인 안전교육 들에 대해서 목록 없으면 만들고
   * 있으면 조회해서 목록에 출근자를 미확인자로 추가.
   * @param body
   * @param tongPlace
   * @param updatedAttendanceResult
   * @param queryRunner
   * @param session
   */
  async upsertSafetyEducationConfirmAndUnConfirmList(
    body: UpdateTongPlaceAttendanceApproveDto,
    tongPlace: TongPlace,
    updatedAttendanceResult: {
      updatedAttendanceInfo: Awaited<HongTongAttendanceInfoEntity>[];
      updatedAttendance: HongTongAttendanceEntity[];
    },
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const currDate = moment
      .tz(new Date(), tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const findOperationSafetyEducationParamsDto =
      new GetAllSafetyEducationDto();
    findOperationSafetyEducationParamsDto.tongPlaceUUID = body.tongPlaceUUID;
    findOperationSafetyEducationParamsDto.educationDate = currDate;
    const operatingSafetyEducationDocuments =
      await this.findInternalALLSafetyEducations(
        findOperationSafetyEducationParamsDto,
        tongPlace,
        queryRunner,
        session,
      );
    const upsertConfirmAndUnConfirmList = await Promise.all(
      operatingSafetyEducationDocuments.map((document) =>
        this.checkDocumentsService.createSafetyEducationConfirmAndUnConfirmList(
          new CreateRiskAssessmentConfirmListDto({
            document: document._id.toHexString(),
            checkWorkingDate: currDate,
          }),
          tongPlace,
          session,
        ),
      ),
    );
    await Promise.all(
      upsertConfirmAndUnConfirmList.map((data) => {
        const { safetyEducationUnConfirmedList } = data;
        return this.checkDocumentsService.addCheckUserInUnConfirmedListWithAttendance(
          safetyEducationUnConfirmedList,
          updatedAttendanceResult.updatedAttendance,
          updatedAttendanceResult.updatedAttendanceInfo,
          session,
        );
      }),
    );
    return { operatingSafetyEducationDocuments };
  }

  async addNote(params: AddNoteItemDto, session?: ClientSession) {
    const document = await this.safetyEducationModel
      .findOne(
        {
          _id: params.safetyEducationId,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`,
      });
    const noteDocument = new this.simpleTextItemDocumentModel({
      authorUUID: params.authorUUID,
      text: params.text,
    });
    if (document.notes) {
      document.notes.push(noteDocument);
    } else {
      document.notes = [noteDocument];
    }
    await document.save({ session });
    return document;
  }

  async deleteNote(
    paramsDto: DeleteNoteItemDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const safetyEducationDocument = await this.safetyEducationModel
      .findOne({ _id: paramsDto.safetyEducationId }, {}, { session })
      .exec();
    if (!safetyEducationDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by documentId`,
      });
    const note = safetyEducationDocument.notes.id(paramsDto.noteId);
    if (!note) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found note. may be already removed`,
      });
    }
    note.deleteOne({ session });
    safetyEducationDocument.markModified('notes');
    await safetyEducationDocument.save({ session });
    return note;
  }

  async modifyEducationTimes(
    paramsDto: UpdateSafetyEducationTimeDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const { safetyEducationId, tongPlace, educationTimesParams } = paramsDto;
    const safetyEducationDocument = await this.safetyEducationModel
      .findOne(
        {
          _id: safetyEducationId,
          'tongPlace.uuid': tongPlace.uuid,
        },
        {},
        { session },
      )
      .exec();
    if (!safetyEducationDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid safety education id and tongPlace uuid`,
      });
    const { insertEducationTimes, removeEducationTimes } = educationTimesParams;
    const insertTargetEducationTimeDocuments =
      this.createSafetyEducationTimeDocuments(insertEducationTimes);
    const removeTargetEducationTimeDocuments = removeEducationTimes
      .map((param) => {
        return safetyEducationDocument.educationTimes.id(param.educationTimeId);
      })
      .filter((item) => item !== null);
    removeTargetEducationTimeDocuments.forEach((item) => {
      item.deleteOne({ session });
    });
    insertTargetEducationTimeDocuments.forEach((item) => {
      safetyEducationDocument.educationTimes.push(item);
    });
    const educationTimesLengthValidator = arrayMinMaxLengthValidator(
      SAFETY_EDUCATION_TIME_MIN_LENGTH,
      SAFETY_EDUCATION_TIME_MAX_LENGTH,
    );
    if (
      !educationTimesLengthValidator.validator(
        safetyEducationDocument.educationTimes,
      )
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${educationTimesLengthValidator.message(
          { value: 'educationTimes' },
        )}`,
      });
    safetyEducationDocument.markModified('educationTimes');
    await safetyEducationDocument.save({ session });
    return safetyEducationDocument;
  }

  async modifyEducationDayByContractor(
    paramsDto: UpdateSafetyEducationDayDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const { safetyEducationId, tongPlace, educationDate } = paramsDto;
    const safetyEducationDocument = await this.safetyEducationModel
      .findOne(
        {
          _id: safetyEducationId,
          'tongPlace.uuid': tongPlace.uuid,
        },
        {},
        { session },
      )
      .exec();
    if (!safetyEducationDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid safety education id and tongPlace uuid`,
      });
    return await this.modifyEducationDay(
      paramsDto,
      safetyEducationDocument,
      queryRunner,
      session,
    );
  }
  async modifyEducationDay(
    paramsDto: UpdateSafetyEducationDayDto,
    safetyEducationDocument: SafetyEducationDocument,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const { tongPlace, educationDate } = paramsDto;
    await this.isEducationDateModifiable(
      tongPlace,
      safetyEducationDocument,
      educationDate,
    );
    safetyEducationDocument.educationDate = educationDate;
    await safetyEducationDocument.save({
      session,
    });
    return safetyEducationDocument;
  }
  async modifyEducationDayByPartnerCompany(
    paramsDto: UpdateSafetyEducationDayByPartnerCompanyDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const { safetyEducationId, tongPlace, educationDate, partnerCompanyUUID } =
      paramsDto;
    const safetyEducationDocument = await this.safetyEducationModel
      .findOne(
        {
          _id: safetyEducationId,
          'tongPlace.uuid': tongPlace.uuid,
          'partnerCompany.uuid': partnerCompanyUUID,
        },
        {},
        { session },
      )
      .exec();
    if (!safetyEducationDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid safety education id and partnerCompany, tongPlace uuid`,
      });
    return await this.modifyEducationDay(
      paramsDto,
      safetyEducationDocument,
      queryRunner,
      session,
    );
  }

  async changeSafeEducationConfirmState(
    paramsDto: ChangeConfirmStateDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    return await this.checkDocumentsService.changeSafetyEducationConfirmState(
      paramsDto,
      session,
    );
  }

  async setLatestParticipation(
    paramsDto: UpdateSafetyEducationLatestConfirmDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const safetyEducationLatestConfirm =
      await this.safetyEducationLatestConfirmModel
        .findOneAndUpdate(
          { _id: paramsDto.confirmId, userUUID: paramsDto.userUUID },
          {
            educationDate: paramsDto.safetyEducation.educationDate,
          },
          { session, new: true },
        )
        .exec();
    if (!safetyEducationLatestConfirm)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found safetyEducationLatestConfirm.`,
      });
    return safetyEducationLatestConfirm;
  }

  async upsertLatestSafetyEducationConfirm(
    paramsDto: CreateSafetyEducationLatestConfirmDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const createSafetyEducationLatestConfirmUserDto =
      new CreateSafetyEducationLatestConfirmUserDto({
        user: paramsDto.user,
        permissionProfile: paramsDto.permissionProfile,
      });
    const latestParticipant = this.createSafetyEducationLatestUserDocument(
      createSafetyEducationLatestConfirmUserDto,
    );
    const updateQuery: UpdateQuery<SafetyEducationLatestConfirmDocument> = {
      tongPlace: paramsDto.tongPlace,
      userUUID: paramsDto.user.uuid,
      user: latestParticipant,
      educationDate: paramsDto.safetyEducation.educationDate,
    };
    if (paramsDto.contractor) updateQuery.contractor = paramsDto.contractor;
    if (paramsDto.partnerCompany)
      updateQuery.partnerCompany = paramsDto.partnerCompany;
    if (!paramsDto.contractor) updateQuery.$unset = { contractor: '' };
    if (!paramsDto.partnerCompany) updateQuery.$unset = { partnerCompany: '' };
    const safetyEducationLatestConfirmDocument =
      await this.safetyEducationLatestConfirmModel.findOneAndUpdate(
        {
          userUUID: paramsDto.user.uuid,
        },
        updateQuery,
        { session, upsert: true, new: true, setDefaultsOnInsert: true },
      );
    return safetyEducationLatestConfirmDocument;
  }

  async getOverMonthSafetyEducationLatestConfirmList(
    paramsDto: GetOverMonthSafetyEducationLatestConfirmDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const confirmedAt = moment
      .tz(paramsDto.confirmedAt, paramsDto.tongPlace.timeZoneLocale)
      .subtract(paramsDto.monthCount, 'month')
      .startOf('day')
      .toDate();
    const page = GetPageNo(paramsDto.page);
    const limit = GetTakeNo(paramsDto.count);
    const mongoFindOptions = { session };
    const filterQuery: FilterQuery<SafetyEducationLatestConfirmDocument> = {
      'tongPlace.uuid': paramsDto.tongPlace.uuid,
      educationDate: {
        $lt: confirmedAt,
      },
    };
    const [safetyEducationLatestConfirm, totalCount] = await Promise.all([
      this.safetyEducationLatestConfirmModel
        .find(filterQuery, {}, mongoFindOptions)
        .sort({ educationDate: 'asc' })
        .skip(page * limit)
        .limit(limit)
        .exec(),
      this.safetyEducationLatestConfirmModel
        .countDocuments(filterQuery, mongoFindOptions)
        .exec(),
    ]);
    return { safetyEducationLatestConfirm, totalCount };
  }

  async addSafetyEducationImages(
    paramsDto:
      | AddSafetyEducationImageDto
      | AddSafetyEducationImageByPartnerCompanyDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const filterQuery: FilterQuery<SafetyEducationDocument> =
      paramsDto instanceof AddSafetyEducationImageByPartnerCompanyDto
        ? {
            _id: paramsDto.safetyEducationId,
            'tongPlace.uuid': paramsDto.tongPlaceUUID,
            'partnerCompany.uuid': paramsDto.partnerCompanyUUID,
          }
        : {
            _id: paramsDto.safetyEducationId,
            'tongPlace.uuid': paramsDto.tongPlaceUUID,
            'contractor.uuid': paramsDto.contractorUUID,
          };
    const safetyEducationDocument = await this.safetyEducationModel
      .findOne(
        filterQuery,
        {},
        {
          session,
        },
      )
      .exec();
    if (!safetyEducationDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found safety education`,
      });
    safetyEducationDocument.safetyEducationImages.push(
      ...paramsDto.safetyEducationImages,
    );
    try {
      await safetyEducationDocument.save({ session });
    } catch (e) {
      if (e instanceof mongoose.Error.ValidationError) {
        throw new BadRequestException({
          message:
            transformBadRequestExceptionMessageFromMongoValidatorError(e),
        });
      }
      throw e;
    }
    return safetyEducationDocument;
  }

  async addSafetyEducationAttachments(
    paramsDto:
      | AddSafetyEducationAttachmentDto
      | AddSafetyEducationAttachmentByPartnerCompanyDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const filterQuery: FilterQuery<SafetyEducationDocument> =
      paramsDto instanceof AddSafetyEducationAttachmentByPartnerCompanyDto
        ? {
            _id: paramsDto.safetyEducationId,
            'tongPlace.uuid': paramsDto.tongPlaceUUID,
            'partnerCompany.uuid': paramsDto.partnerCompanyUUID,
          }
        : {
            _id: paramsDto.safetyEducationId,
            'tongPlace.uuid': paramsDto.tongPlaceUUID,
            'contractor.uuid': paramsDto.contractorUUID,
          };
    const safetyEducationDocument = await this.safetyEducationModel
      .findOne(
        filterQuery,
        {},
        {
          session,
        },
      )
      .exec();
    if (!safetyEducationDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found safety education`,
      });
    safetyEducationDocument.attachments.push(
      ...paramsDto.attachments.map((attachment) => {
        attachment.initialize(this.defaultFileModel);
        return attachment.getDocument();
      }),
    );
    if (
      safetyEducationDocument.attachments.length >
      DOCUMENT_ATTACHMENT_MAX_LENGTH
    )
      throw new PayloadTooLargeException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} exceeded safety education attachments length limit`,
      });
    const attachmentsSize = safetyEducationDocument.attachments.reduce(
      (curr, attachment) => {
        return curr + attachment.sizeInBytes;
      },
      0,
    );
    if (attachmentsSize > ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT)
      throw new PayloadTooLargeException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} exceeded safety education attachments size limit.`,
      });
    try {
      await safetyEducationDocument.save({ session });
    } catch (e) {
      if (e instanceof mongoose.Error.ValidationError) {
        throw new BadRequestException({
          message:
            transformBadRequestExceptionMessageFromMongoValidatorError(e),
        });
      }
      throw e;
    }
    return safetyEducationDocument;
  }

  async deleteSafetyEducationImage(
    paramsDto:
      | DeleteSafetyEducationImageDto
      | DeleteSafetyEducationImageByPartnerCompanyDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const filterQuery: FilterQuery<SafetyEducationDocument> =
      paramsDto instanceof DeleteSafetyEducationImageByPartnerCompanyDto
        ? {
            _id: paramsDto.safetyEducationId,
            'tongPlace.uuid': paramsDto.tongPlaceUUID,
            'partnerCompany.uuid': paramsDto.partnerCompanyUUID,
          }
        : {
            _id: paramsDto.safetyEducationId,
            'tongPlace.uuid': paramsDto.tongPlaceUUID,
            'contractor.uuid': paramsDto.contractorUUID,
          };
    const updateQuery: UpdateQuery<SafetyEducationDocument> = {
      $pull: {
        safetyEducationImages: paramsDto.safetyEducationImageURL,
      },
    };
    const safetyEducationDocument = await this.safetyEducationModel
      .findOneAndUpdate(filterQuery, updateQuery, {
        session,
        new: true,
      })
      .exec();
    if (!safetyEducationDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found safety education`,
      });
    return safetyEducationDocument;
  }
  async deleteSafetyEducationAttachment(
    paramsDto:
      | DeleteSafetyEducationAttachmentDto
      | DeleteSafetyEducationAttachmentByPartnerCompanyDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const mongoOptions = { session };
    const filterQuery: FilterQuery<SafetyEducationDocument> =
      paramsDto instanceof DeleteSafetyEducationAttachmentByPartnerCompanyDto
        ? {
            _id: paramsDto.safetyEducationId,
            'tongPlace.uuid': paramsDto.tongPlaceUUID,
            'partnerCompany.uuid': paramsDto.partnerCompanyUUID,
          }
        : {
            _id: paramsDto.safetyEducationId,
            'tongPlace.uuid': paramsDto.tongPlaceUUID,
            'contractor.uuid': paramsDto.contractorUUID,
          };
    const safetyEducationDocument = await this.safetyEducationModel
      .findOne(filterQuery, {}, mongoOptions)
      .exec();
    if (!safetyEducationDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found safety education`,
      });

    const attachment = safetyEducationDocument.attachments.id(
      paramsDto.attachmentId,
    );
    if (!attachment) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found attachment. may be already removed`,
      });
    }
    attachment.deleteOne(mongoOptions);
    safetyEducationDocument.markModified('attachments');
    await safetyEducationDocument.save(mongoOptions);
    return { safetyEducationDocument, attachment };
  }
  async modifySafetyEducationAllProperties(
    safetyEducationId: string,
    tongPlace: TongPlace,
    paramsDto: UpdateSafetyEducationAllPropertiesDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const { educationDate } = paramsDto;

    const safetyEducationDocument = await this.safetyEducationModel
      .findOne(
        {
          _id: safetyEducationId,
          'tongPlace.uuid': tongPlace.uuid,
        },
        {},
        { session },
      )
      .exec();

    if (!safetyEducationDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid safety education id and tongPlace uuid`,
      });
    const isNeedRemoveMetaData = this.isNeedRemoveMetaData(
      safetyEducationDocument,
      paramsDto,
    );
    const isNeedRemoveEducationCategorySub =
      this.isNeedRemoveEducationCategorySub(safetyEducationDocument, paramsDto);
    if (educationDate) {
      if (this.isPastSafetyEducation(tongPlace, safetyEducationDocument)) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} Safety education past the education date cannot be modified.`,
        });
      }
      if (
        moment
          .tz(new Date(Date.now()), tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate()
          .valueOf() > educationDate.valueOf()
      )
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} educationDate must be after current day`,
        });
      const isInitialized = await this.isInitializedSafetyEducation(
        safetyEducationDocument,
        session,
      );
      if (isInitialized) {
        paramsDto.educationDate = safetyEducationDocument.educationDate;
      }
      /**
       * 교육일 수정 가능하므로 수정.
       */
      Object.entries(paramsDto).forEach(([key, value]) => {
        if (key === 'educationTimes') {
          safetyEducationDocument.educationTimes = paramsDto.educationTimes.map(
            (educationTimeItem) => {
              educationTimeItem.initialize(this.safetyEducationTimeModel);
              return educationTimeItem.getDocument();
            },
          ) as Types.DocumentArray<SafetyEducationTimeDocument>;
          return;
        } else if (key === 'notes') {
          safetyEducationDocument.notes = paramsDto.notes.map((noteItem) => {
            noteItem.initialize(this.simpleTextItemDocumentModel);
            return noteItem.getDocument();
          });
          return;
        } else if (key === 'safetyEducationMetaData' && !isNeedRemoveMetaData) {
          safetyEducationDocument.safetyEducationMetaData =
            paramsDto.safetyEducationMetaData.map((metaDataItem) => {
              metaDataItem.initialize(
                this.safetyEducationMetaDataDocumentModel,
              );
              return metaDataItem.getDocument();
            });
        } else if (key === 'attachments') {
          safetyEducationDocument.attachments = paramsDto.attachments.map(
            (attachmentItem) => {
              attachmentItem.initialize(this.defaultFileModel);
              return attachmentItem.getDocument();
            },
          );
        }
        safetyEducationDocument[key] = value;
      });
      if (isNeedRemoveMetaData)
        safetyEducationDocument.safetyEducationMetaData = [];

      if (isNeedRemoveEducationCategorySub)
        safetyEducationDocument.educationCategorySub = undefined;

      await safetyEducationDocument.save({ session });

      return safetyEducationDocument;
    }
    /**
     * 과거의 것은 수정 불가.
     */
    if (this.isPastSafetyEducation(tongPlace, safetyEducationDocument)) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Safety education past the education date cannot be modified.`,
      });
    }
    const isInitialized = await this.isInitializedSafetyEducation(
      safetyEducationDocument,
      session,
    );
    if (isInitialized)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not permitted modify to already initialized safety education`,
      });
    /**
     * 교육일 파라미터 없으므로 교육일 수정 안하며 체크할 필요 없음.
     */
    Object.entries(paramsDto).forEach(([key, value]) => {
      if (key === 'educationTimes') {
        safetyEducationDocument.educationTimes = paramsDto.educationTimes.map(
          (educationTimeItem) => {
            educationTimeItem.initialize(this.safetyEducationTimeModel);
            return educationTimeItem.getDocument();
          },
        ) as Types.DocumentArray<SafetyEducationTimeDocument>;
        return;
      } else if (key === 'notes') {
        safetyEducationDocument.notes = paramsDto.notes.map((noteItem) => {
          noteItem.initialize(this.simpleTextItemDocumentModel);
          return noteItem.getDocument();
        });
        return;
      } else if (key === 'safetyEducationMetaData' && !isNeedRemoveMetaData) {
        safetyEducationDocument.safetyEducationMetaData =
          paramsDto.safetyEducationMetaData.map((metaDataItem) => {
            metaDataItem.initialize(this.safetyEducationMetaDataDocumentModel);
            return metaDataItem.getDocument();
          });
      } else if (key === 'attachments') {
        safetyEducationDocument.attachments = paramsDto.attachments.map(
          (attachmentItem) => {
            attachmentItem.initialize(this.defaultFileModel);
            return attachmentItem.getDocument();
          },
        );
      }
      safetyEducationDocument[key] = value;
    });
    if (isNeedRemoveMetaData)
      safetyEducationDocument.safetyEducationMetaData = [];

    if (isNeedRemoveEducationCategorySub)
      safetyEducationDocument.educationCategorySub = undefined;

    await safetyEducationDocument.save({ session });

    return safetyEducationDocument;
  }

  /**
   * 안전교육 교육일 수정 가능여부 체크 함수.
   * @param tongPlace
   * @param safetyEducationDocument
   * @param educationDate
   * @param session
   */
  async isEducationDateModifiable(
    tongPlace: TongPlace,
    safetyEducationDocument: SafetyEducationDocument,
    educationDate: Date,
    session?: ClientSession,
  ) {
    if (this.isPastSafetyEducation(tongPlace, safetyEducationDocument)) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Safety education past the education date cannot be modified.`,
      });
    }
    if (
      moment
        .tz(new Date(Date.now()), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate()
        .valueOf() > educationDate.valueOf()
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} educationDate must be after current day`,
      });
    const isInitialized = await this.isInitializedSafetyEducation(
      safetyEducationDocument,
      session,
    );
    if (isInitialized)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not permitted modify to already initialized safety education`,
      });
    return true;
  }

  /**
   * 안전교육 교육일이 현재이거나 과거인지 확인하는 함수.
   * @param tongPlace
   * @param safetyEducationDocument
   */
  isPastSafetyEducation(
    tongPlace: TongPlace,
    safetyEducationDocument: SafetyEducationDocument,
  ) {
    return (
      moment
        .tz(new Date(Date.now()), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate()
        .valueOf() > safetyEducationDocument.educationDate.valueOf()
    );
  }

  /**
   * 안전교육 문서가 이전에 초기화(확인 리스트 생성 ) 및 확인자 추가 되었는지 여부 확인 함수.
   * @param safetyEducationDocument
   * @param session
   */
  async isInitializedSafetyEducation(
    safetyEducationDocument: SafetyEducationDocument,
    session?: ClientSession,
  ) {
    const existConfirmList =
      await this.checkDocumentsService.findUsingConfirmedListByDocumentId(
        safetyEducationDocument._id.toString(),
        session,
      );
    if (existConfirmList) return true;
    return false;
  }

  async removeSafetyEducationByContractor(
    paramsDto: RemoveSafetyEducationDto,
    documentsService: DocumentsService,
    session?: ClientSession,
  ) {
    const { contractorUUID, safetyEducationId, tongPlaceUUID } = paramsDto;
    const { document } = await this.findOneInternalSafetyEducation(
      new GetOneDetailSafetyEducationDto({
        documentId: safetyEducationId,
      }),
      session,
    );
    if (
      document.contractor.uuid !== contractorUUID ||
      document.tongPlace.uuid !== tongPlaceUUID
    )
      throw new ForbiddenException({
        message: `${FORBIDDEN_MESSAGE} Access to safety education from other organizations is not permitted`,
      });
    await Promise.all([
      this.checkDocumentsService.removeAllDocumentConfirmAndUnConfirmListByDocumentId(
        new DeleteConfirmAndUnConfirmDto({
          documentId: safetyEducationId,
          document,
          documentsService,
        }),
      ),
      this.safetyEducationModel
        .deleteOne({ _id: safetyEducationId }, { session })
        .exec(),
    ]);
    return document;
  }
  async removeSafetyEducationByPartnerCompany(
    paramsDto: RemoveSafetyEducationByPartnerCompanyDto,
    documentsService: DocumentsService,
    session?: ClientSession,
  ) {
    const { partnerCompanyUUID, safetyEducationId, tongPlaceUUID } = paramsDto;
    const { document } = await this.findOneInternalSafetyEducation(
      new GetOneDetailSafetyEducationDto({
        documentId: safetyEducationId,
      }),
      session,
    );
    if (
      document.partnerCompany.uuid !== partnerCompanyUUID ||
      document.tongPlace.uuid !== tongPlaceUUID
    )
      throw new ForbiddenException({
        message: `${FORBIDDEN_MESSAGE} Access to safety education from other organizations is not permitted`,
      });
    await Promise.all([
      this.checkDocumentsService.removeAllDocumentConfirmAndUnConfirmListByDocumentId(
        new DeleteConfirmAndUnConfirmDto({
          documentId: safetyEducationId,
          document,
          documentsService,
        }),
      ),
      this.safetyEducationModel
        .deleteOne({ _id: safetyEducationId }, { session })
        .exec(),
    ]);
    return document;
  }

  validateFileCountsAndSizesInModifyEducationAllProperties(
    files: {
      additionalSafetyEducationImages?: Express.Multer.File[];
      additionalAttachments?: Express.Multer.File[];
    },
    document: SafetyEducationDocument,
  ) {
    const existImagesLength = document.safetyEducationImages?.length ?? 0;
    const existAttachmentsLength = document.attachments?.length ?? 0;

    if (
      files &&
      files.additionalSafetyEducationImages &&
      files.additionalSafetyEducationImages.length + existImagesLength >
        SAFETY_EDUCATION_IMAGES_LIST_LENGTH
    )
      throw new PayloadTooLargeException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} exceeded safety education images length limit `,
      });

    if (
      files &&
      files.additionalAttachments &&
      files.additionalAttachments.length + existAttachmentsLength >
        DOCUMENT_ATTACHMENT_MAX_LENGTH
    )
      throw new PayloadTooLargeException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} exceeded safety education attachments length limit `,
      });

    if (files?.additionalAttachments) {
      const additionalAttachmentsSize = files.additionalAttachments.reduce(
        (curr: number, attachment: Express.Multer.File): number => {
          const attachmentSize = isNumber(attachment.size)
            ? attachment.size
            : 0;
          return curr + attachmentSize;
        },
        0,
      );
      const existAttachmentSize = document.attachments.reduce(
        (curr: number, attachment: DefaultFileDocument): number => {
          const attachmentSize = isNumber(attachment.sizeInBytes)
            ? attachment.sizeInBytes
            : 0;
          return curr + attachmentSize;
        },
        0,
      );
      if (
        additionalAttachmentsSize + existAttachmentSize >
        ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT
      ) {
        throw new PayloadTooLargeException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} exceeded safety education attachments size limit.`,
        });
      }
    }
  }

  private createApprovalLineDocument(approvalLine: ApprovalLine) {
    const plainApprovalLine = instanceToPlain(approvalLine);
    plainApprovalLine.tongPlaceUUID = approvalLine.tongPlace;
    delete plainApprovalLine.tongPlace;
    if (!plainApprovalLine.contractorUUID) {
      delete plainApprovalLine.contractorUUID;
    }
    if (!plainApprovalLine.partnerCompanyUUID) {
      delete plainApprovalLine.partnerCompanyUUID;
    }
    plainApprovalLine.approvalItemList = plainApprovalLine.approvalItemList.map(
      (approvalItem: any) =>
        new this.approvalItemDocumentModel(
          Object.assign(
            {
              name: approvalItem.profile.name,
              profileUUID: approvalItem.profile.uuid,
              ownerUUID: approvalItem.profile.owner.uuid,
              signImageURL: approvalItem.profile.signature,
            },
            approvalItem,
          ),
        ),
    );
    return new this.approvalLineDocumentModel(plainApprovalLine);
  }

  private createNoteDocuments(notes?: CreateSafetyEducationReviewDto[]) {
    if (!notes || notes.length === 0) return [];
    return notes.map(
      (item) =>
        new this.simpleTextItemDocumentModel({
          authorUUID: item.authorUUID,
          text: item.text,
        }),
    );
  }

  private createSafetyEducationTimeDocuments(
    educationTimes?: CreateSafetyEducationEducationTimeItemDto[],
  ) {
    if (!educationTimes || educationTimes.length === 0) return [];
    return educationTimes.map(
      (item) =>
        new this.safetyEducationTimeModel({
          startedAt: item.startedAt,
          endedAt: item.endedAt,
        }),
    );
  }

  private createSafetyEducationLatestUserDocument(
    paramsDto: CreateSafetyEducationLatestConfirmUserDto,
  ) {
    const permissionProfileName = this.getPermissionProfileCLSName(
      paramsDto.permissionProfile,
    );
    if (!permissionProfileName)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} permission profile is not exist or unsupported`,
      });
    return new this.safetyEducationLatestUserModel({
      uuid: paramsDto.user.uuid,
      phone: paramsDto.permissionProfile.phone,
      permissionProfileUUID: paramsDto.permissionProfile.uuid,
      profileType: permissionProfileName,
      name: paramsDto.permissionProfile.name,
      affiliatedCompany: paramsDto.permissionProfile.affiliation,
      jobTitle: generateJobTitleStringWithJobTitle(
        paramsDto.permissionProfile.jobTitle,
      ),
    });
  }

  private getPermissionProfileCLSName(
    permissionProfile: HongTongPermissionProfileEntity,
  ) {
    if (permissionProfile instanceof TongPlacePermissionProfile)
      return TongPlacePermissionProfile.name;
    else if (permissionProfile instanceof PartnerCompanyPermissionProfile)
      return PartnerCompanyPermissionProfile.name;
    else if (permissionProfile instanceof ContractorPermissionProfile)
      return ContractorPermissionProfile.name;
    else return;
  }

  private createSafetyEducationMetaDataDocuments(
    safetyEducationMetaData: SafetyEducationMetaData[],
  ) {
    if (!safetyEducationMetaData) return [];
    return safetyEducationMetaData.map(
      (metaData) =>
        new this.safetyEducationMetaDataDocumentModel({
          ...metaData,
        }),
    );
  }

  private createAttachmentDocuments(attachments: DefaultFilePropsType[]) {
    if (!attachments) return [];
    return attachments.map(
      (attachment) =>
        new this.defaultFileModel({
          ...attachment,
        }),
    );
  }

  private isNeedRemoveMetaData(
    safetyEducationDocument: SafetyEducationDocument,
    paramsDto: UpdateSafetyEducationAllPropertiesDto,
  ) {
    return (
      safetyEducationDocument.educationCategory ===
        SAFETY_EDUCATION_CATEGORY.SPECIAL_EDUCATION &&
      paramsDto.educationCategory !==
        SAFETY_EDUCATION_CATEGORY.SPECIAL_EDUCATION
    );
  }

  private isNeedRemoveEducationCategorySub(
    safetyEducationDocument: SafetyEducationDocument,
    paramsDto: UpdateSafetyEducationAllPropertiesDto,
  ) {
    if (this.isNeedRemoveMetaData(safetyEducationDocument, paramsDto))
      return true;
    return (
      safetyEducationDocument.educationCategory ===
        SAFETY_EDUCATION_CATEGORY.ETC &&
      paramsDto.educationCategory !== SAFETY_EDUCATION_CATEGORY.ETC
    );
  }
}
