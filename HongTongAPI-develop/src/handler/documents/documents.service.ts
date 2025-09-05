import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { isArray, isNumber, validate } from 'class-validator';
import { isAfter } from 'date-fns';
import * as moment from 'moment-timezone';
import {
  ClientSession,
  FilterQuery,
  Model,
  PipelineStage,
  ProjectionType,
  QueryOptions,
  Types,
  UpdateQuery,
} from 'mongoose';
import { In, QueryRunner, Repository } from 'typeorm';
import {
  HongTongAttendanceEntity,
  HongTongAttendanceInfoEntity,
} from '../../base/hongTongBaseEntity';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
  CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH,
  DOCUMENT_ATTACHMENT_MAX_LENGTH,
  RISK_ASSESSMENT_MEETING_RECORD_FILES_MAX_LENGTH,
  TBM_IMAGES_LIST_LENGTH,
} from '../../constants/MongoConstraintConstants';
import {
  DOCUMENTS_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { isAfterOrEqual } from '../../utils/DateUtil';
import { GetPageNo, GetTakeNo } from '../../utils/PageNationUtils';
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
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import {
  DefaultFileDocument,
  DefaultFileSchema,
} from '../files/schemas/default-file.schema';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import {
  FirstAssessmentRiskFactorCategoryItemDocument,
  FirstAssessmentRiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/first-assessment-risk-factor-category-item.schema';
import {
  FirstSubRiskCategoryItemDocument,
  FirstSubRiskCategoryItemSchema,
} from '../risk-categories/schemas/first-sub-risk-category-item.schema';
import {
  MajorRiskCategoryItemDocument,
  MajorRiskCategoryItemSchema,
} from '../risk-categories/schemas/major-risk-category-item.schema';
import {
  OccasionalAssessmentFrequencyRiskFactorCategoryItemDocument,
  OccasionalAssessmentFrequencyRiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/occasional-assessment-frequency-risk-factor-category-item.schema';
import {
  OccasionalAssessmentLevelRiskFactorCategoryItemDocument,
  OccasionalAssessmentLevelRiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/occasional-assessment-level-risk-factor-category-item.schema';
import {
  OccasionalSubRiskCategoryItemDocument,
  OccasionalSubRiskCategoryItemSchema,
} from '../risk-categories/schemas/occasional-sub-risk-category-item.schema';
import { RiskCategoryItemDocument } from '../risk-categories/schemas/risk-category-item.schema';
import {
  RiskCounterMeasureCategoryItemDocument,
  RiskCounterMeasureCategoryItemSchema,
} from '../risk-categories/schemas/risk-counter-measure-category-item.schema';
import {
  RiskFactorCategoryItemDocument,
  RiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/risk-factor-category-item.schema';
import {
  SubRiskCategoryItemDocument,
  SubRiskCategoryItemSchema,
} from '../risk-categories/schemas/sub-risk-category-item.schema';
import { TakeActionRiskCategoryItemSchema } from '../risk-categories/schemas/take-action-risk-category-item.schema';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { CheckDocumentsService } from './check-documents.service';
import {
  RiskAssessmentDocumentDefaultFilter,
  RiskAssessmentDocumentInternalFilter,
  RiskAssessmentMeetingRecordDocumentDefaultFilter,
  TBMDocumentDefaultFilter,
  TBMDocumentInternalFilter,
  WorkPlanDocumentDefaultFilter,
} from './constants/risk-assessment-document.filter';
import { ChangeConfirmStateDto } from './dto/change-confirm-state.dto';
import { AddAdditionalRiskFactorDto } from './dto/create-additional-risk-factor.dto';
import { CreateDefaultFileDto } from './dto/create-default-file.dto';
import {
  CreateContractorFirstRiskAssessmentDocumentDto,
  CreateRiskAssessmentConstructionTypeItemPropertyDto,
  CreateRiskAssessmentDocumentDto,
  CreateRiskAssessmentMeetingRecordDocumentDto,
  CreateTBMDocumentDto,
} from './dto/create-document.dto';
import {
  CreateContractorOccasionalRiskFrequencyAssessmentDocumentDto,
  CreateOccasionalRiskFrequencyAssessmentMajorCategoryItemDto,
  CreateOccasionalRiskFrequencyAssessmentRiskFactorCategoryItemDto,
  CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto,
} from './dto/create-occasional-risk-frequency-assessment.dto';
import {
  CreateContractorOccasionalRiskLevelAssessmentDocumentDto,
  CreateOccasionalRiskAssessmentReviewItemDto,
  CreateOccasionalRiskAssessmentRiskFactorCategoryItemDto,
  CreateOccasionalRiskAssessmentSubCategoryItemDto,
  CreateOccasionalRiskLevelAssessmentMajorCategoryItemDto,
  CreateOccasionalRiskLevelAssessmentRiskFactorCategoryItemDto,
  CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto,
} from './dto/create-occasional-risk-level-assessment.dto';
import {
  AddAChaAccidentItemDto,
  AddCircuitAcceptablePointItemDto,
  CreateNoteItemMongoDto,
  CreateOptionalInformationBodyDto,
} from './dto/create-optional-information.dto';
import { CreatePreliminaryResearchDto } from './dto/create-preliminary-research.dto';
import { CreateReviewItemDto } from './dto/create-review-item.dto';
import { CreateRiskAssessmentConfirmListDto } from './dto/create-risk-assessment-confirm-list.dto';
import { AddTakeActionResultItemDto } from './dto/create-take-action-result.dto';
import { CreateTbmAChaAccidentDto } from './dto/create-tbm-acha-accident.dto';
import { AddTBMImageDto } from './dto/create-tbm-image.dto';
import { CreateTbmNoteDto } from './dto/create-tbm-note.dto';
import { CreateWorkPlanActorDto } from './dto/create-work-plan-actor.dto';
import { CreateWorkPlanForVehicleOperationDocumentDto } from './dto/create-work-plan-document.dto';
import { CreateWorkSafetyCheckItemDto } from './dto/create-work-safety-check-item.dto';
import { CreateWorkSafetyCheckListDto } from './dto/create-work-safety-check-list.dto';
import { DeleteAdditionalRiskFactorItemDto } from './dto/delete-additional-risk-factor.dto';
import {
  DeleteAChaAccidentItemDto,
  DeleteCircuitAcceptablePointItemDto,
} from './dto/delete-optional-information.dto';
import { DeleteReviewItemBaseDto } from './dto/delete-review-item.dto';
import { DeleteRiskAssessmentItemDto } from './dto/delete-risk-assessment.dto';
import { DeleteTakeActionResultItemDto } from './dto/delete-take-action-result.dto';
import { DeleteTbmAChaAccidentDto } from './dto/delete-tbm-acha-accident.dto';
import { DeleteTBMImageDto } from './dto/delete-tbm-image.dto';
import { DeleteTbmNoteDto } from './dto/delete-tbm-note.dto';
import { FindRiskAssessmentConfirmListDto } from './dto/find-risk-assessment-confirm-list.dto';
import {
  CountDocumentsDto,
  FindConfirmAndUnConfirmListFromDocumentWithRangeParamsDto,
  FindConfirmAndUnConfirmListRangeParamsDto,
  GetAllDocumentDto,
  GetAllDocumentForConfirmUnConfirmListDto,
  GetOneDetailRiskAssessmentDocumentDto,
} from './dto/get-document.dto';
import { InitConfirmListWithAttendanceHistoryDto } from './dto/init-confirm-list-with-attendance-history.dto';
import { ModifyAdditionalRiskFactorItemDto } from './dto/update-additional-risk-factor.dto';
import {
  UpdateApprovalItemParamsDto,
  UpdateContractorApprovalItemDto,
  UpdatePartnerCompanyApprovalItemDto,
  UpdateTongPlaceApprovalItemDto,
} from './dto/update-approval-line.dto';
import {
  ModifyRiskAssessmentDocumentBodyBaseDto,
  UpdateDocumentDurationDto,
} from './dto/update-document.dto';
import {
  ModifyOccasionalFrequencyRiskAssessmentRiskFactorCategoryItemDto,
  ModifyOccasionalLevelRiskAssessmentRiskFactorCategoryItemDto,
  ModifyOccasionalRiskAssessmentDocumentBodyBaseDto,
} from './dto/update-occasional-document.dto';
import {
  AddFileToRiskAssessmentRecordMeetingDocumentDto,
  AddNoteToRiskAssessmentRecordMeetingDocumentDto,
  RemoveNoteToRiskAssessmentRecordMeetingDocumentDto,
  RemoveRiskAssessmentRecordMeetingDocumentFileDto,
} from './dto/update-risk-assessment-record-meeting-document.dto';
import { ModifyTakeActionResultItemDto } from './dto/update-take-action-result.dto';
import { UpdateTBMDocumentDto } from './dto/update-tbm-document.dto';
import { UpdateWorkPlanActorSettledDto } from './dto/update-work-plan-document.dto';
import { Document } from './entities/document.entity';
import {
  AcceptTargetItemDocument,
  AcceptTargetItemSchema,
} from './schemas/accept-target-item.schema';
import {
  AdditionalRiskFactorItemDocument,
  AdditionalRiskFactorItemSchema,
} from './schemas/additional-risk-factor-item.schema';
import {
  ConstructionFrequencyTypeItemDocument,
  ConstructionFrequencyTypeItemSchema,
} from './schemas/construction-frequency-type-item.schema';
import {
  ConstructionTypeItemDocument,
  ConstructionTypeItemSchema,
} from './schemas/construction-type-item.schema';
import {
  FirstConstructionRiskLevelTypeItemDocument,
  FirstConstructionRiskLevelTypeItemSchema,
} from './schemas/first-construction-risk-level-type-item.schema';
import {
  AssessmentResultOffset,
  FirstRiskAssessmentDocument,
  FirstRiskAssessmentDocumentDocument,
  IFirstRiskAssessmentDocument,
  RiskFrequency,
  RiskGrade,
  RiskLevelMode,
  RiskPriority,
  TBMRiskLevelMode,
} from './schemas/first-risk-assessment-document.schema';
import {
  OccasionalRiskLevelConstructionTypeItemDocument,
  OccasionalRiskLevelConstructionTypeItemSchema,
} from './schemas/occasioanl-risk-level-construction-type-item.schema';
import {
  IOccasionalRiskAssessmentDocument,
  OccasionalRiskAssessmentDocument,
  OccasionalRiskAssessmentDocumentDocument,
} from './schemas/occasional-risk-assessment-document.schema';
import {
  OptionalInformationItemDocument,
  OptionalInformationItemSchema,
} from './schemas/optional-information-item.schema';
import {
  PreliminaryResearchItemDocument,
  PreliminaryResearchItemSchema,
} from './schemas/preliminary-research-item.schema';
import {
  IRegularRiskAssessmentDocument,
  RegularRiskAssessmentDocument,
  RegularRiskAssessmentDocumentDocument,
} from './schemas/regular-risk-assessment-document.schema';
import {
  ReviewItemDocument,
  ReviewItemSchema,
} from './schemas/review-item.schema';
import {
  IRiskAssessmentDocument,
  RiskAssessmentDocument,
  RiskAssessmentDocumentDocument,
} from './schemas/risk-assessment-document.schema';
import {
  IRiskAssessmentMeetingRecordDocument,
  RiskAssessmentMeetingRecordDocument,
  RiskAssessmentMeetingRecordDocumentSchema,
} from './schemas/risk-assessment-meeting-record.schema';
import {
  RiskFrequencyDataDocument,
  RiskFrequencyDataSchema,
} from './schemas/risk-frequency-data.schema';
import {
  SimpleTextItemDocument,
  SimpleTextItemSchema,
} from './schemas/simple-text-item-schema';
import {
  TakeActionResultItemDocument,
  TakeActionResultItemSchema,
} from './schemas/take-action-result-item.schema';
import {
  TakeActorDocument,
  TakeActorSchema,
} from './schemas/take-actor.schema';
import {
  ITBMDocument,
  TBMDocument,
  TBMDocumentSchema,
} from './schemas/tbm-document.schema';
import {
  WorkPlanActorDocument,
  WorkPlanActorSchema,
} from './schemas/work-plan-actor.schema';
import {
  IWorkPlanForVehicleOperationsDocument,
  WorkPlanForVehicleOperationsDocument,
  WorkPlanForVehicleOperationsDocumentSchema,
} from './schemas/work-plan-for-vehicle-operation-document.schema';
import {
  WorkSafetyCheckItemDocument,
  WorkSafetyCheckItemSchema,
} from './schemas/work-safety-check-item.schema';
import {
  WorkSafetyCheckListDocument,
  WorkSafetyCheckListSchema,
} from './schemas/work-safety-check-list.schema';
import {
  getCompletionWorkPlanForVehicleOperationInputFilePrefixKey,
  WorkPlanForVehicleOperationInputFilePrefixKey,
} from './utils/input-file-prefix-string';

@Injectable()
export class DocumentsService {
  private readonly ONLY_RISK_ASSESSMENT_KIND = {
    $nin: [
      TBMDocumentSchema.getCollectionName(),
      WorkPlanForVehicleOperationsDocumentSchema.getCollectionName(),
      RiskAssessmentMeetingRecordDocumentSchema.getCollectionName(),
    ],
  };
  private readonly ONLY_WORK_PLAN_ASSESSMENT_KIND = {
    $in: [WorkPlanForVehicleOperationsDocumentSchema.getCollectionName()],
  };
  constructor(
    @Inject(DOCUMENTS_REPOSITORY)
    private readonly documentsRepository: Repository<Document>,
    @Inject(RiskAssessmentDocument.getModelInjectName())
    private readonly riskAssessmentModel: Model<RiskAssessmentDocument>,
    @Inject(FirstRiskAssessmentDocument.getModelInjectName())
    private readonly firstRiskAssessmentModel: Model<FirstRiskAssessmentDocumentDocument>,
    @Inject(FirstConstructionRiskLevelTypeItemSchema.getModelInjectName())
    private readonly firstConstructionRiskLevelTypeItemModel: Model<FirstConstructionRiskLevelTypeItemDocument>,
    @Inject(RegularRiskAssessmentDocument.getModelInjectName())
    private readonly regularRiskAssessmentDocumentModel: Model<RegularRiskAssessmentDocumentDocument>,
    @Inject(RiskAssessmentMeetingRecordDocumentSchema.getModelInjectName())
    private readonly riskAssessmentMeetingRecordDocumentModel: Model<RiskAssessmentMeetingRecordDocument>,
    @Inject(TBMDocumentSchema.getModelInjectName())
    private readonly tbmDocumentModel: Model<TBMDocument>,
    @Inject(WorkPlanForVehicleOperationsDocumentSchema.getModelInjectName())
    private readonly workPlanForVehicleOperationsDocumentModel: Model<WorkPlanForVehicleOperationsDocument>,
    @Inject(ConstructionFrequencyTypeItemSchema.getModelInjectName())
    private readonly constructionFrequencyTypeItemModel: Model<ConstructionFrequencyTypeItemDocument>,
    @Inject(ConstructionFrequencyTypeItemSchema.getModelInjectName())
    private readonly riskCategoryItemModel: Model<RiskCategoryItemDocument>,
    @Inject(MajorRiskCategoryItemSchema.getModelInjectName())
    private readonly majorRiskCategoryItemModel: Model<MajorRiskCategoryItemDocument>,
    @Inject(SubRiskCategoryItemSchema.getModelInjectName())
    private readonly subRiskCategoryItemModel: Model<SubRiskCategoryItemDocument>,
    @Inject(OccasionalSubRiskCategoryItemSchema.getModelInjectName())
    private readonly occasionalSubRiskCategoryItemModel: Model<OccasionalSubRiskCategoryItemDocument>,
    @Inject(FirstSubRiskCategoryItemSchema.getModelInjectName())
    private readonly firstSubRiskCategoryItemModel: Model<FirstSubRiskCategoryItemDocument>,
    @Inject(RiskFactorCategoryItemSchema.getModelInjectName())
    private readonly riskFactorCategoryItemModel: Model<RiskFactorCategoryItemDocument>,
    @Inject(FirstAssessmentRiskFactorCategoryItemSchema.getModelInjectName())
    private readonly firstAssessmentRiskFactorCategoryItemModel: Model<FirstAssessmentRiskFactorCategoryItemDocument>,
    @Inject(
      OccasionalAssessmentFrequencyRiskFactorCategoryItemSchema.getModelInjectName(),
    )
    private readonly occasionalAssessmentFrequencyRiskFactorCategoryItemModel: Model<OccasionalAssessmentFrequencyRiskFactorCategoryItemDocument>,
    @Inject(
      OccasionalAssessmentLevelRiskFactorCategoryItemSchema.getModelInjectName(),
    )
    private readonly occasionalAssessmentLevelRiskFactorCategoryItemModel: Model<OccasionalAssessmentLevelRiskFactorCategoryItemDocument>,
    @Inject(RiskCounterMeasureCategoryItemSchema.getModelInjectName())
    private readonly riskCounterMeasureCategoryItemModel: Model<RiskCounterMeasureCategoryItemDocument>,
    @Inject(RiskFrequencyDataSchema.getModelInjectName())
    private readonly riskFrequencyDataModel: Model<RiskFrequencyDataDocument>,
    @Inject(ContractorSchema.getModelInjectName())
    private readonly contractorDocumentModel: Model<ContractorDocument>,
    @Inject(PartnerCompanySchema.getModelInjectName())
    private readonly partnerCompanyDocumentModel: Model<PartnerCompanyDocument>,
    @Inject(TongPlaceSchema.getModelInjectName())
    private readonly tongPlaceDocumentModel: Model<TongPlaceDocument>,
    @Inject(ApprovalLineSchema.getModelInjectName())
    private readonly approvalLineDocumentModel: Model<ApprovalLineDocument>,
    @Inject(ApprovalLineItemSchema.getModelInjectName())
    private readonly approvalItemDocumentModel: Model<ApprovalItemDocument>,
    @Inject(ConstructionTypeItemSchema.getModelInjectName())
    private readonly constructionTypeItemModel: Model<ConstructionTypeItemDocument>,
    @Inject(OccasionalRiskAssessmentDocument.getModelInjectName())
    private readonly occasionalRiskAssessmentDocumentModel: Model<OccasionalRiskAssessmentDocumentDocument>,
    @Inject(OccasionalRiskLevelConstructionTypeItemSchema.getModelInjectName())
    private readonly occasionalConstructionTypeItemModel: Model<OccasionalRiskLevelConstructionTypeItemDocument>,
    @Inject(ReviewItemSchema.getModelInjectName())
    private readonly reviewItemDocumentModel: Model<ReviewItemDocument>,
    @Inject(TakeActorSchema.getModelInjectName())
    private readonly takeActorDocumentModel: Model<TakeActorDocument>,
    @Inject(AcceptTargetItemSchema.getModelInjectName())
    private readonly acceptTargetItemDocumentModel: Model<AcceptTargetItemDocument>,
    @Inject(SimpleTextItemSchema.getModelInjectName())
    private readonly simpleTextItemDocumentModel: Model<SimpleTextItemDocument>,
    @Inject(OptionalInformationItemSchema.getModelInjectName())
    private readonly optionalInformationItemDocumentModel: Model<OptionalInformationItemDocument>,
    @Inject(AdditionalRiskFactorItemSchema.getModelInjectName())
    private readonly additionalRiskFactorItemDocumentModel: Model<AdditionalRiskFactorItemDocument>,
    @Inject(TakeActionResultItemSchema.getModelInjectName())
    private readonly takeActionResultItemDocumentModel: Model<TakeActionResultItemDocument>,
    @Inject(TakeActionRiskCategoryItemSchema.getModelInjectName())
    private readonly takeActionRiskCategoryItemDocumentModel: Model<TakeActionRiskCategoryItemSchema>,

    @Inject(WorkSafetyCheckItemSchema.getModelInjectName())
    private readonly workSafetyCheckItemDocumentModel: Model<WorkSafetyCheckItemDocument>,
    @Inject(WorkSafetyCheckListSchema.getModelInjectName())
    private readonly workSafetyCheckListDocumentModel: Model<WorkSafetyCheckListDocument>,
    @Inject(WorkPlanActorSchema.getModelInjectName())
    private readonly workPlanActorDocumentModel: Model<WorkPlanActorDocument>,
    @Inject(DefaultFileSchema.getModelInjectName())
    private readonly defaultFileDocumentModel: Model<DefaultFileDocument>,
    @Inject(PreliminaryResearchItemSchema.getModelInjectName())
    private readonly preliminaryResearchItemDocumentModel: Model<PreliminaryResearchItemDocument>,

    @Inject(PARTNER_COMPANIES_REPOSITORY)
    private readonly partnerCompaniesRepository: Repository<PartnerCompany>,
  ) {}

  async getRiskAssessmentMeetingRecordDocumentWhenIsSameKind(
    documentId: string,
    withDeleted = false,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const document = await this.riskAssessmentMeetingRecordDocumentModel
      .findOne(
        {
          _id: documentId,
          deletedAt: { $exists: withDeleted },
        },
        {
          _id: 1,
          kind: 1,
          meetingDay: 1,
        },
        mongoFindOptions,
      )
      .exec();
    return document;
  }
  async createFirstRiskAssessmentDocument(
    paramsDto: CreateContractorFirstRiskAssessmentDocumentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const {
      contractor,
      partnerCompany,
      tongPlace,
      approvalLine,
      constructionTypes,
    } = paramsDto;
    const approvalLineDocument = this.createApprovalLineDocument(approvalLine);
    const constructionTypeDocuments = constructionTypes.map(
      (constructionType) => {
        return new this.firstConstructionRiskLevelTypeItemModel({
          majorCategory: new this.majorRiskCategoryItemModel({
            uuid: constructionType.majorCategory.uuid,
            text: constructionType.majorCategory.text,
            subRiskCategories: constructionType.majorCategory.subCategories.map(
              (subCategory) =>
                new this.firstSubRiskCategoryItemModel({
                  uuid: subCategory.uuid,
                  text: subCategory.text,
                  riskFactorCategories: subCategory.riskFactorCategories.map(
                    (riskFactor) => {
                      return new this.firstAssessmentRiskFactorCategoryItemModel(
                        {
                          uuid: riskFactor.uuid,
                          text: riskFactor.text,
                          riskLevel: riskFactor.riskLevel,
                          constructionStartDate:
                            riskFactor.constructionStartDate,
                          constructionEndDate: riskFactor.constructionEndDate,
                          counterMeasureCategory:
                            new this.riskCounterMeasureCategoryItemModel({
                              uuid: riskFactor.riskCounterMeasureCategory.uuid,
                              text: riskFactor.riskCounterMeasureCategory.text,
                            }),
                        },
                      );
                    },
                  ),
                }),
            ),
          }),
        });
      },
    );
    const firstRiskAssessmentDocument = new this.firstRiskAssessmentModel({
      contractor,
      partnerCompany,
      tongPlace,
      authorName: paramsDto.authorName,
      kind: FirstRiskAssessmentDocument.getCollectionName(),
      approvalLine: approvalLineDocument,
      riskLevelMode: RiskLevelMode.RiskLevel,
      constructionTypes: constructionTypeDocuments,
      isSingleTongPlaceDocument: paramsDto.isSingleTongPlaceDocument
        ? paramsDto.isSingleTongPlaceDocument
        : false,
      startedAt: paramsDto.startedAt,
      endedAt: paramsDto.endedAt,
    });
    await firstRiskAssessmentDocument.save({ session });
    return firstRiskAssessmentDocument;
  }

  async createRegularRiskAssessmentDocument(
    paramsDto: CreateContractorFirstRiskAssessmentDocumentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const {
      contractor,
      partnerCompany,
      tongPlace,
      approvalLine,
      constructionTypes,
    } = paramsDto;
    const approvalLineDocument = this.createApprovalLineDocument(approvalLine);
    const constructionTypeDocuments = constructionTypes.map(
      (constructionType) => {
        return new this.firstConstructionRiskLevelTypeItemModel({
          majorCategory: new this.majorRiskCategoryItemModel({
            uuid: constructionType.majorCategory.uuid,
            text: constructionType.majorCategory.text,
            subRiskCategories: constructionType.majorCategory.subCategories.map(
              (subCategory) =>
                new this.firstSubRiskCategoryItemModel({
                  uuid: subCategory.uuid,
                  text: subCategory.text,
                  riskFactorCategories: subCategory.riskFactorCategories.map(
                    (riskFactor) => {
                      return new this.firstAssessmentRiskFactorCategoryItemModel(
                        {
                          uuid: riskFactor.uuid,
                          text: riskFactor.text,
                          riskLevel: riskFactor.riskLevel,
                          constructionStartDate:
                            riskFactor.constructionStartDate,
                          constructionEndDate: riskFactor.constructionEndDate,
                          counterMeasureCategory:
                            new this.riskCounterMeasureCategoryItemModel({
                              uuid: riskFactor.riskCounterMeasureCategory.uuid,
                              text: riskFactor.riskCounterMeasureCategory.text,
                            }),
                        },
                      );
                    },
                  ),
                }),
            ),
          }),
        });
      },
    );
    const regularRiskAssessmentDocument =
      new this.regularRiskAssessmentDocumentModel({
        contractor,
        partnerCompany,
        tongPlace,
        authorName: paramsDto.authorName,
        kind: RegularRiskAssessmentDocument.getCollectionName(),
        approvalLine: approvalLineDocument,
        riskLevelMode: RiskLevelMode.RiskLevel,
        constructionTypes: constructionTypeDocuments,
        isSingleTongPlaceDocument: paramsDto.isSingleTongPlaceDocument
          ? paramsDto.isSingleTongPlaceDocument
          : false,
        startedAt: paramsDto.startedAt,
        endedAt: paramsDto.endedAt,
      });
    await regularRiskAssessmentDocument.save({ session });
    return regularRiskAssessmentDocument;
  }

  async createOccasionalRiskAssessmentDocument(
    paramsDto: CreateRiskAssessmentDocumentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    if (
      paramsDto instanceof
      CreateContractorOccasionalRiskLevelAssessmentDocumentDto
    ) {
      const {
        contractor,
        partnerCompany,
        tongPlace,
        approvalLine,
        constructionTypes,
        isUseOptionalInformationInput,
        optionalInformation,
      } = paramsDto;
      const approvalLineDocument =
        this.createApprovalLineDocument(approvalLine);
      const constructionTypeDocuments = constructionTypes.map(
        this.createOccasionalRiskLevelConstructionTypeDocument,
        this,
      );
      const occasionalRiskAssessmentDocument =
        new this.occasionalRiskAssessmentDocumentModel({
          contractor,
          partnerCompany,
          tongPlace,
          authorName: paramsDto.authorName,
          kind: OccasionalRiskAssessmentDocument.getCollectionName(),
          approvalLine: approvalLineDocument,
          riskLevelMode: RiskLevelMode.RiskLevel,
          constructionTypes: constructionTypeDocuments,
          isSingleTongPlaceDocument: paramsDto.isSingleTongPlaceDocument
            ? paramsDto.isSingleTongPlaceDocument
            : false,
          startedAt: paramsDto.startedAt,
          endedAt: paramsDto.endedAt,
        });
      if (isUseOptionalInformationInput) {
        if (!optionalInformation)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} must be a provide optionalInformation for use optional information`,
          });
        occasionalRiskAssessmentDocument.optionalInformation =
          this.createOptionalInformation(optionalInformation);
      }
      await occasionalRiskAssessmentDocument.save({ session });
      return occasionalRiskAssessmentDocument;
    } else if (
      paramsDto instanceof
      CreateContractorOccasionalRiskFrequencyAssessmentDocumentDto
    ) {
      const {
        contractor,
        partnerCompany,
        tongPlace,
        approvalLine,
        constructionTypes,
        isUseOptionalInformationInput,
        optionalInformation,
      } = paramsDto;
      const approvalLineDocument =
        this.createApprovalLineDocument(approvalLine);
      const constructionTypeDocuments = constructionTypes.map(
        this.createOccasionalRiskFrequencyConstructionTypeDocument,
        this,
      );
      const occasionalRiskAssessmentDocument =
        new this.occasionalRiskAssessmentDocumentModel({
          contractor,
          partnerCompany,
          tongPlace,
          authorName: paramsDto.authorName,
          kind: OccasionalRiskAssessmentDocument.getCollectionName(),
          approvalLine: approvalLineDocument,
          riskLevelMode: RiskLevelMode.Frequency,
          constructionTypes: constructionTypeDocuments,
          isSingleTongPlaceDocument: paramsDto.isSingleTongPlaceDocument
            ? paramsDto.isSingleTongPlaceDocument
            : false,
          startedAt: paramsDto.startedAt,
          endedAt: paramsDto.endedAt,
        });
      if (isUseOptionalInformationInput) {
        if (!optionalInformation)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} must be a provide optionalInformation for use optional information`,
          });
        occasionalRiskAssessmentDocument.optionalInformation =
          this.createOptionalInformation(optionalInformation);
      }
      await occasionalRiskAssessmentDocument.save({ session });
      return occasionalRiskAssessmentDocument;
    } else {
      throw new InternalServerErrorException({
        message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} not supported occasional risk assessment document type`,
      });
    }
  }

  async createTBMDocument(
    paramsDto: CreateTBMDocumentDto,
    tongPlace: TongPlace,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    if (paramsDto.riskAssessmentDocumentId) {
      /**
       * 위험성 평가 불러오기로 만들기
       */
      return await this.createTBMDocumentFromRiskAssessmentDocument(
        paramsDto,
        tongPlace,
        queryRunner,
        session,
      );
    }
    if (paramsDto.riskLevelMode === TBMRiskLevelMode.Default) {
      return await this.createDefaultTBMDocument(
        paramsDto,
        tongPlace,
        queryRunner,
        session,
      );
    } else if (
      paramsDto.riskLevelMode === TBMRiskLevelMode.RiskAssessmentRegister
    ) {
      return;
    }
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} unsupported tbm document riskLevelMode`,
    });
  }
  async createRiskAssessmentMeetingRecordDocument(
    paramsDto: CreateRiskAssessmentMeetingRecordDocumentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const mongoOptions = { session };
    const transformedDto =
      await this.transformToRiskAssessmentMeetingRecordDocument(
        paramsDto,
        false,
      );
    const riskAssessmentMeetingRecordDocument =
      new this.riskAssessmentMeetingRecordDocumentModel(transformedDto);
    await riskAssessmentMeetingRecordDocument.save(mongoOptions);
    return riskAssessmentMeetingRecordDocument;
  }

  async createWorkPlanForVehicleOperationsDocument(
    paramsDto: CreateWorkPlanForVehicleOperationDocumentDto,
    uploadFileMap: Map<string, { url: string; name: string }[]>,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const transformedDto =
      await this.transformToWorkPlanForVehicleOperationsDocument(
        paramsDto,
        uploadFileMap,
      );
    const workPlanDocument = new this.workPlanForVehicleOperationsDocumentModel(
      transformedDto,
    );
    await workPlanDocument.save({ session });
    return workPlanDocument;
  }
  async updateWorkPlanForVehicleOperationsDocument(
    paramsDto: CreateWorkPlanForVehicleOperationDocumentDto,
    uploadFileMap: Map<string, { url: string; name: string }[]>,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const transformedDto =
      await this.transformToWorkPlanForVehicleOperationsDocument(
        paramsDto,
        uploadFileMap,
      );
    const workPlanDocument =
      await this.workPlanForVehicleOperationsDocumentModel
        .findOneAndUpdate(
          {
            _id: paramsDto._id,
            kind: WorkPlanForVehicleOperationsDocumentSchema.getCollectionName(),
          },
          transformedDto,
          { new: true, session },
        )
        .exec();
    if (!workPlanDocument)
      throw new BadRequestException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} invalid workPlanDocumentId`,
      });
    return workPlanDocument;
  }
  async findOneWorkPlanForVehicleOperationsDocument(
    paramsDto: { _id: string },
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const filterQuery: FilterQuery<WorkPlanForVehicleOperationsDocument> = {
      _id: paramsDto._id,
      kind: WorkPlanForVehicleOperationsDocumentSchema.getCollectionName(),
    };
    const workPlanDocument =
      await this.workPlanForVehicleOperationsDocumentModel.findOne(
        filterQuery,
        {},
        { session },
      );
    return workPlanDocument;
  }

  async findDocuments(
    paramsDto: GetAllDocumentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const filter = {
      'tongPlace.uuid': paramsDto.tongPlaceUUID,
    };
    if (!paramsDto.withDeleted) {
      filter['deletedAt'] = { $exists: false };
    }
    if (paramsDto.contractorUUID) {
      filter['contractor.uuid'] = paramsDto.contractorUUID;
      filter['partnerCompany'] = undefined;
    } else if (paramsDto.partnerCompanyUUID) {
      filter['partnerCompany.uuid'] = paramsDto.partnerCompanyUUID;
    }
    if (paramsDto.kind) {
      if (
        !(paramsDto.kind === TBMDocumentSchema.getCollectionName()) &&
        !(
          paramsDto.kind ===
          WorkPlanForVehicleOperationsDocumentSchema.getCollectionName()
        ) &&
        !(
          paramsDto.kind ===
          RiskAssessmentMeetingRecordDocumentSchema.getCollectionName()
        )
      )
        filter['kind'] = paramsDto.kind;
      else filter['kind'] = this.ONLY_RISK_ASSESSMENT_KIND;
    } else {
      filter['kind'] = this.ONLY_RISK_ASSESSMENT_KIND;
    }
    if (paramsDto.checkWorkingDate) {
      filter['startedAt'] = { $lte: paramsDto.checkWorkingDate };
      filter['endedAt'] = { $gte: paramsDto.checkWorkingDate };
    }
    const page = GetPageNo(paramsDto.page);
    const limit = GetTakeNo(paramsDto.count);
    const [documents, totalCount] = await Promise.all([
      this.riskAssessmentModel
        .find(filter, RiskAssessmentDocumentDefaultFilter, mongoFindOptions)
        .sort({ updatedAt: 'desc' })
        .skip(page * limit)
        .limit(limit)
        .exec(),
      this.riskAssessmentModel.countDocuments(filter, mongoFindOptions).exec(),
    ]);
    return {
      documents: documents.map((document) => {
        if (
          this.isFirstAssessmentDocumentType(document) ||
          this.isRegularAssessmentDocumentType(document) ||
          this.isOccasionalAssessmentDocumentType(document) ||
          this.isTBMDocumentType(document)
        )
          document.constructionTypes = document.constructionTypes.slice(0, 1);
        return document;
      }),
      totalCount,
    };
  }

  async findTBMDocuments(
    paramsDto: GetAllDocumentDto,
    tongPlacesService: TongPlacesService,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const tongPlace = await tongPlacesService.findOneTongPlaceByTongPlaceUUID(
      paramsDto.tongPlaceUUID,
      {},
      queryRunner,
    );
    const filter = {
      'tongPlace.uuid': paramsDto.tongPlaceUUID,
    };
    if (!paramsDto.withDeleted) {
      filter['deletedAt'] = { $exists: false };
    }
    if (paramsDto.contractorUUID) {
      filter['contractor.uuid'] = paramsDto.contractorUUID;
      filter['partnerCompany'] = undefined;
    } else if (paramsDto.partnerCompanyUUID) {
      filter['partnerCompany.uuid'] = paramsDto.partnerCompanyUUID;
    }
    filter['kind'] = TBMDocumentSchema.getCollectionName();
    if (paramsDto.workingDay) {
      filter['workingDay'] = {
        $lte: moment
          .tz(new Date(paramsDto.workingDay), tongPlace.timeZoneLocale)
          .endOf('month')
          .toDate(),
        $gte: moment
          .tz(new Date(paramsDto.workingDay), tongPlace.timeZoneLocale)
          .startOf('month')
          .toDate(),
      };
    }
    const sortParam = {};
    if (paramsDto.sortKey) sortParam[paramsDto.sortKey] = 'desc';
    else sortParam['workingDay'] = 'desc';
    const page = GetPageNo(paramsDto.page);
    const limit = GetTakeNo(paramsDto.count);
    const [documents, totalCount] = await Promise.all([
      this.riskAssessmentModel
        .find(filter, TBMDocumentDefaultFilter, mongoFindOptions)
        .sort(sortParam)
        .skip(page * limit)
        .limit(limit)
        .exec(),
      this.riskAssessmentModel.countDocuments(filter, mongoFindOptions).exec(),
    ]);
    return {
      documents: documents.map((document) => {
        if (
          this.isFirstAssessmentDocumentType(document) ||
          this.isRegularAssessmentDocumentType(document) ||
          this.isOccasionalAssessmentDocumentType(document) ||
          this.isTBMDocumentType(document)
        )
          document.constructionTypes = document.constructionTypes.slice(0, 1);
        return document;
      }),
      totalCount,
    };
  }

  async findRiskAssessmentMeetingRecordDocuments(
    paramsDto: GetAllDocumentDto,
    tongPlacesService: TongPlacesService,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const tongPlace = await tongPlacesService.findOneTongPlaceByTongPlaceUUID(
      paramsDto.tongPlaceUUID,
      {},
      queryRunner,
    );
    const filter = {
      'tongPlace.uuid': paramsDto.tongPlaceUUID,
    };
    if (!paramsDto.withDeleted) {
      filter['deletedAt'] = { $exists: false };
    }
    if (paramsDto.contractorUUID) {
      filter['contractor.uuid'] = paramsDto.contractorUUID;
      filter['partnerCompany'] = undefined;
    } else if (paramsDto.partnerCompanyUUID) {
      filter['partnerCompany.uuid'] = paramsDto.partnerCompanyUUID;
    }
    filter['kind'] =
      RiskAssessmentMeetingRecordDocumentSchema.getCollectionName();
    if (paramsDto.workingDay) {
      filter['meetingDay'] = {
        $lte: moment
          .tz(new Date(paramsDto.workingDay), tongPlace.timeZoneLocale)
          .endOf('month')
          .toDate(),
        $gte: moment
          .tz(new Date(paramsDto.workingDay), tongPlace.timeZoneLocale)
          .startOf('month')
          .toDate(),
      };
    }
    const sortParam = {};
    if (paramsDto.sortKey) sortParam[paramsDto.sortKey] = 'desc';
    else sortParam['meetingDay'] = 'desc';
    const page = GetPageNo(paramsDto.page);
    const limit = GetTakeNo(paramsDto.count);
    const [documents, totalCount] = await Promise.all([
      this.riskAssessmentModel
        .find(
          filter,
          RiskAssessmentMeetingRecordDocumentDefaultFilter,
          mongoFindOptions,
        )
        .sort(sortParam)
        .skip(page * limit)
        .limit(limit)
        .exec(),
      this.riskAssessmentModel.countDocuments(filter, mongoFindOptions).exec(),
    ]);
    return {
      documents: documents.map((document) => {
        if (
          this.isFirstAssessmentDocumentType(document) ||
          this.isRegularAssessmentDocumentType(document) ||
          this.isOccasionalAssessmentDocumentType(document) ||
          this.isTBMDocumentType(document)
        )
          document.constructionTypes = document.constructionTypes.slice(0, 1);
        return document;
      }),
      totalCount,
    };
  }

  async findDocumentsForInternal(
    paramsDto: GetAllDocumentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const filter = {
      'tongPlace.uuid': paramsDto.tongPlaceUUID,
    };
    if (!paramsDto.withDeleted) {
      filter['deletedAt'] = { $exists: false };
    }
    if (paramsDto.contractorUUID) {
      filter['contractor.uuid'] = paramsDto.contractorUUID;
    } else if (paramsDto.partnerCompanyUUID) {
      filter['partnerCompany.uuid'] = paramsDto.partnerCompanyUUID;
    }
    if (paramsDto.kind) filter['kind'] = paramsDto.kind;
    if (paramsDto.checkWorkingDate) {
      filter['startedAt'] = { $lte: paramsDto.checkWorkingDate };
      filter['endedAt'] = { $gte: paramsDto.checkWorkingDate };
    }
    const documents = await this.riskAssessmentModel
      .find(filter, RiskAssessmentDocumentInternalFilter, mongoFindOptions)
      .sort({ updatedAt: 'desc' })
      .exec();
    return documents.map((document) => {
      if (
        this.isFirstAssessmentDocumentType(document) ||
        this.isRegularAssessmentDocumentType(document) ||
        this.isOccasionalAssessmentDocumentType(document) ||
        this.isTBMDocumentType(document)
      )
        document.constructionTypes = document.constructionTypes.slice(0, 1);
      return document;
    });
  }
  async findDocumentsForInternalUpsertConfirmAndUnConfirmList(
    paramsDto: GetAllDocumentForConfirmUnConfirmListDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const filter = {
      'tongPlace.uuid': paramsDto.tongPlaceUUID,
    };
    if (!paramsDto.withDeleted) {
      filter['deletedAt'] = { $exists: false };
    }
    if (paramsDto.contractorUUID) {
      filter['contractor.uuid'] = paramsDto.contractorUUID;
    } else if (paramsDto.partnerCompanyUUIDList) {
      filter['partnerCompany.uuid'] = { $in: paramsDto.partnerCompanyUUIDList };
    }
    if (paramsDto.kind) filter['kind'] = paramsDto.kind;
    if (paramsDto.checkWorkingDate) {
      filter['startedAt'] = { $lte: paramsDto.checkWorkingDate };
      filter['endedAt'] = { $gte: paramsDto.checkWorkingDate };
    }
    const documents = await this.riskAssessmentModel
      .find(filter, RiskAssessmentDocumentInternalFilter, mongoFindOptions)
      .sort({ updatedAt: 'desc' })
      .exec();
    return documents.map((document) => {
      if (
        this.isFirstAssessmentDocumentType(document) ||
        this.isRegularAssessmentDocumentType(document) ||
        this.isOccasionalAssessmentDocumentType(document) ||
        this.isTBMDocumentType(document)
      )
        document.constructionTypes = document.constructionTypes.slice(0, 1);
      return document;
    });
  }

  async findTBMDocumentsForInternal(
    paramsDto: GetAllDocumentDto,
    tongPlace: TongPlace,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const filter = {
      'tongPlace.uuid': paramsDto.tongPlaceUUID,
    };
    if (!paramsDto.withDeleted) {
      filter['deletedAt'] = { $exists: false };
    }
    if (paramsDto.contractorUUID) {
      filter['contractor.uuid'] = paramsDto.contractorUUID;
    } else if (paramsDto.partnerCompanyUUID) {
      filter['partnerCompany.uuid'] = paramsDto.partnerCompanyUUID;
    }
    if (paramsDto.kind) filter['kind'] = paramsDto.kind;
    if (paramsDto.workingDay) {
      filter['workingDay'] = {
        $lte: moment
          .tz(new Date(paramsDto.workingDay), tongPlace.timeZoneLocale)
          .endOf('day')
          .toDate(),
        $gte: moment
          .tz(new Date(paramsDto.workingDay), tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate(),
      };
    }
    const documents = await this.riskAssessmentModel
      .find(filter, TBMDocumentInternalFilter, mongoFindOptions)
      .sort({ workingDay: 'desc' })
      .exec();
    return documents.map((document) => {
      if (
        this.isFirstAssessmentDocumentType(document) ||
        this.isRegularAssessmentDocumentType(document) ||
        this.isOccasionalAssessmentDocumentType(document) ||
        this.isTBMDocumentType(document)
      )
        document.constructionTypes = document.constructionTypes.slice(0, 1);
      return document;
    });
  }

  async findTBMDocumentsForInternalUpsertConfirmAndUnConfirmList(
    paramsDto: GetAllDocumentForConfirmUnConfirmListDto,
    tongPlace: TongPlace,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const filter = {
      'tongPlace.uuid': paramsDto.tongPlaceUUID,
    };
    if (!paramsDto.withDeleted) {
      filter['deletedAt'] = { $exists: false };
    }
    if (paramsDto.contractorUUID) {
      filter['contractor.uuid'] = paramsDto.contractorUUID;
    } else if (paramsDto.partnerCompanyUUIDList) {
      filter['partnerCompany.uuid'] = { $in: paramsDto.partnerCompanyUUIDList };
    }
    if (paramsDto.kind) filter['kind'] = paramsDto.kind;
    if (paramsDto.workingDay) {
      filter['workingDay'] = {
        $lte: moment
          .tz(new Date(paramsDto.workingDay), tongPlace.timeZoneLocale)
          .endOf('day')
          .toDate(),
        $gte: moment
          .tz(new Date(paramsDto.workingDay), tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate(),
      };
    }
    const documents = await this.riskAssessmentModel
      .find(filter, TBMDocumentInternalFilter, mongoFindOptions)
      .sort({ workingDay: 'desc' })
      .exec();
    return documents.map((document) => {
      if (
        this.isFirstAssessmentDocumentType(document) ||
        this.isRegularAssessmentDocumentType(document) ||
        this.isOccasionalAssessmentDocumentType(document) ||
        this.isTBMDocumentType(document)
      )
        document.constructionTypes = document.constructionTypes.slice(0, 1);
      return document;
    });
  }
  async findWorkPlanDocuments(
    paramsDto: GetAllDocumentDto,
    tongPlacesService: TongPlacesService,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const mongoFindOptions = { session };
    const filter = {
      'tongPlace.uuid': paramsDto.tongPlaceUUID,
    };
    if (!paramsDto.withDeleted) {
      filter['deletedAt'] = { $exists: false };
    }
    if (paramsDto.contractorUUID) {
      filter['contractor.uuid'] = paramsDto.contractorUUID;
      filter['partnerCompany'] = undefined;
    } else if (paramsDto.partnerCompanyUUID) {
      filter['partnerCompany.uuid'] = paramsDto.partnerCompanyUUID;
    }
    filter['kind'] =
      WorkPlanForVehicleOperationsDocumentSchema.getCollectionName();
    if (paramsDto.checkWorkingDate) {
      filter['startedAt'] = { $lte: paramsDto.checkWorkingDate };
      filter['endedAt'] = { $gte: paramsDto.checkWorkingDate };
    }
    const page = GetPageNo(paramsDto.page);
    const limit = GetTakeNo(paramsDto.count);
    const [documents, totalCount] = await Promise.all([
      this.riskAssessmentModel
        .find<WorkPlanForVehicleOperationsDocument>(
          filter,
          WorkPlanDocumentDefaultFilter,
          mongoFindOptions,
        )
        .sort({
          operatingState: 'desc',
          _id: 'desc',
        })
        .skip(page * limit)
        .limit(limit)
        .exec(),
      this.riskAssessmentModel.countDocuments(filter, mongoFindOptions).exec(),
    ]);
    return {
      documents: documents.map((document) => {
        return document;
      }),
      totalCount,
    };
  }

  async findOneDetailDocument(
    paramsDto: GetOneDetailRiskAssessmentDocumentDto,
    checkDocumentsService: CheckDocumentsService,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const findRiskAssessmentConfirmListDto =
      new FindRiskAssessmentConfirmListDto({
        document: paramsDto.documentId,
        checkWorkingDate: moment
          .tz(new Date(), paramsDto.tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate(),
      });
    const document = await this.riskAssessmentModel
      .findOne({ _id: paramsDto.documentId }, {}, { session })
      .exec();
    if (!document)
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} document not exists`,
      });
    if (this.isRiskAssessmentMeetingRecordDocumentType(document))
      findRiskAssessmentConfirmListDto.checkWorkingDate = document.meetingDay;
    const [riskAssessmentConfirmedList, riskAssessmentUnConfirmedList] =
      await Promise.all([
        checkDocumentsService.findRiskAssessmentConfirmedList(
          findRiskAssessmentConfirmListDto,
          paramsDto.tongPlace,
          session,
        ),
        checkDocumentsService.findRiskAssessmentUnConfirmedList(
          findRiskAssessmentConfirmListDto,
          paramsDto.tongPlace,
          session,
        ),
      ]);
    return {
      document,
      riskAssessmentConfirmedList,
      riskAssessmentUnConfirmedList,
    };
  }
  async findConfirmAndUnConfirmListFromEndedDocumentWithRangeParams(
    paramsDto: GetOneDetailRiskAssessmentDocumentDto,
    rangeParamsDto: FindConfirmAndUnConfirmListFromDocumentWithRangeParamsDto,
    checkDocumentsService: CheckDocumentsService,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const currentWorkingDate = moment
      .tz(new Date(), paramsDto.tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const document = await this.riskAssessmentModel
      .findOne(
        {
          _id: paramsDto.documentId,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} document not exists`,
      });
    if (!isAfterOrEqual(currentWorkingDate, document.endedAt))
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} document working date not ended`,
      });
    const rangeParams = new FindConfirmAndUnConfirmListRangeParamsDto();
    rangeParams.document = document._id;
    if (rangeParamsDto.cursor) rangeParams.cursor = rangeParamsDto.cursor;
    rangeParams.startedAt = rangeParamsDto.startedAt
      ? rangeParamsDto.startedAt
      : document.startedAt;
    rangeParams.endedAt = rangeParamsDto.endedAt
      ? rangeParamsDto.endedAt
      : document.endedAt;
    if (!isAfterOrEqual(rangeParams.endedAt, rangeParams.startedAt))
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} document's endedAt must be after or equal startedAt`,
      });
    const [riskAssessmentConfirmedList, riskAssessmentUnConfirmedList] =
      await Promise.all([
        checkDocumentsService.findRiskAssessmentConfirmedListWithRange(
          rangeParams,
          session,
        ),
        checkDocumentsService.findRiskAssessmentUnConfirmedListWithRange(
          rangeParams,
          session,
        ),
      ]);
    return {
      document,
      riskAssessmentConfirmedList,
      riskAssessmentUnConfirmedList,
    };
  }

  async findOneTBMDetailDocument(
    paramsDto: GetOneDetailRiskAssessmentDocumentDto,
    checkDocumentsService: CheckDocumentsService,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const findRiskAssessmentConfirmListDto =
      new FindRiskAssessmentConfirmListDto({
        document: paramsDto.documentId,
        checkWorkingDate: moment
          .tz(new Date(), paramsDto.tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate(),
      });
    const document = await this.tbmDocumentModel
      .findOne(
        {
          _id: paramsDto.documentId,
          kind: TBMDocumentSchema.getCollectionName(),
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} document not exists`,
      });
    findRiskAssessmentConfirmListDto.checkWorkingDate = document.workingDay;
    const [riskAssessmentConfirmedList, riskAssessmentUnConfirmedList] =
      await Promise.all([
        checkDocumentsService.findRiskAssessmentConfirmedList(
          findRiskAssessmentConfirmListDto,
          paramsDto.tongPlace,
          session,
        ),
        checkDocumentsService.findRiskAssessmentUnConfirmedList(
          findRiskAssessmentConfirmListDto,
          paramsDto.tongPlace,
          session,
        ),
      ]);
    return {
      document,
      riskAssessmentConfirmedList,
      riskAssessmentUnConfirmedList,
    };
  }

  async findAggregatedDocuments(
    paramsDto: GetAllDocumentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    if (
      paramsDto.kind === TBMDocumentSchema.getCollectionName() ||
      paramsDto.kind ===
        WorkPlanForVehicleOperationsDocumentSchema.getCollectionName() ||
      paramsDto.kind ===
        RiskAssessmentMeetingRecordDocumentSchema.getCollectionName()
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not support tbm or workPlan document aggregation.`,
      });
    const now = new Date();
    const mongoFindOptions = { session };
    const contractorCountPipeline: PipelineStage[] = [
      {
        $match: paramsDto.kind
          ? {
              'contractor.uuid': paramsDto.contractorUUID,
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              kind: paramsDto.kind,
              partnerCompany: undefined,
              deletedAt: { $exists: false },
              $or: [
                {
                  startedAt: { $gt: now, $ne: undefined }, // Matches documents with startedAt > now
                },
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined }, // Matches documents with startedAt <= now and endedAt >= now
                },
                {
                  endedAt: { $lt: now, $ne: undefined }, // Matches documents with endedAt < now
                },
              ],
            }
          : {
              'contractor.uuid': paramsDto.contractorUUID,
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              partnerCompany: undefined,
              kind: this.ONLY_RISK_ASSESSMENT_KIND,
              deletedAt: { $exists: false },
              $or: [
                {
                  startedAt: { $gt: now, $ne: undefined }, // Matches documents with startedAt > now
                },
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined }, // Matches documents with startedAt <= now and endedAt >= now
                },
                {
                  endedAt: { $lt: now, $ne: undefined }, // Matches documents with endedAt < now
                },
              ],
            },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$contractor.uuid',
          name: { $first: '$contractor.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          waitingCount: {
            $sum: { $cond: [{ $gt: ['$startedAt', now] }, 1, 0] }, // Count waiting documents
          },
          operatingCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $lte: ['$startedAt', now] },
                    { $gte: ['$endedAt', now] },
                  ],
                },
                1,
                0,
              ],
            }, // Count operating documents
          },
          operatingEndCount: {
            $sum: { $cond: [{ $lt: ['$endedAt', now] }, 1, 0] }, // Count documents with endedAt < now
          },
        },
      },
    ];
    const partnerCompanyCountPipeline: PipelineStage[] = [
      {
        $match: paramsDto.kind
          ? {
              'partnerCompany.uuid': paramsDto.partnerCompanyUUID,
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              kind: paramsDto.kind,
              deletedAt: { $exists: false },
              $or: [
                {
                  startedAt: { $gt: now, $ne: undefined }, // Matches documents with startedAt > now
                },
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined }, // Matches documents with startedAt <= now and endedAt >= now
                },
                {
                  endedAt: { $lt: now, $ne: undefined }, // Matches documents with endedAt < now
                },
              ],
            }
          : {
              'partnerCompany.uuid': paramsDto.partnerCompanyUUID,
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              kind: this.ONLY_RISK_ASSESSMENT_KIND,
              deletedAt: { $exists: false },
              $or: [
                {
                  startedAt: { $gt: now, $ne: undefined }, // Matches documents with startedAt > now
                },
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined }, // Matches documents with startedAt <= now and endedAt >= now
                },
                {
                  endedAt: { $lt: now, $ne: undefined }, // Matches documents with endedAt < now
                },
              ],
            },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$partnerCompany.uuid',
          name: { $first: '$partnerCompany.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          waitingCount: {
            $sum: { $cond: [{ $gt: ['$startedAt', now] }, 1, 0] }, // Count waiting documents
          },
          operatingCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $lte: ['$startedAt', now] },
                    { $gte: ['$endedAt', now] },
                  ],
                },
                1,
                0,
              ],
            }, // Count operating documents
          },
          operatingEndCount: {
            $sum: { $cond: [{ $lt: ['$endedAt', now] }, 1, 0] }, // Count documents with endedAt < now
          },
        },
      },
    ];
    const tongPlaceCountPipeline: PipelineStage[] = [
      {
        $match: paramsDto.kind
          ? {
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              contractor: undefined,
              partnerCompany: undefined,
              deletedAt: { $exists: false },
              kind: paramsDto.kind,
              $or: [
                {
                  startedAt: { $gt: now, $ne: undefined }, // Matches documents with startedAt > now
                },
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined }, // Matches documents with startedAt <= now and endedAt >= now
                },
                {
                  endedAt: { $lt: now, $ne: undefined }, // Matches documents with endedAt < now
                },
              ],
            }
          : {
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              contractor: undefined,
              partnerCompany: undefined,
              kind: this.ONLY_RISK_ASSESSMENT_KIND,
              deletedAt: { $exists: false },
              $or: [
                {
                  startedAt: { $gt: now, $ne: undefined }, // Matches documents with startedAt > now
                },
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined }, // Matches documents with startedAt <= now and endedAt >= now
                },
                {
                  endedAt: { $lt: now, $ne: undefined }, // Matches documents with endedAt < now
                },
              ],
            },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$tongPlace.uuid',
          name: { $first: '$tongPlace.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          waitingCount: {
            $sum: { $cond: [{ $gt: ['$startedAt', now] }, 1, 0] }, // Count waiting documents
          },
          operatingCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $lte: ['$startedAt', now] },
                    { $gte: ['$endedAt', now] },
                  ],
                },
                1,
                0,
              ],
            }, // Count operating documents
          },
          operatingEndCount: {
            $sum: { $cond: [{ $lt: ['$endedAt', now] }, 1, 0] }, // Count documents with endedAt < now
          },
        },
      },
    ];
    const partnerCompanyListCountPipeline: PipelineStage[] = [
      {
        $match: paramsDto.kind
          ? {
              'partnerCompany.uuid': {
                $in: paramsDto.joinedPartnerCompanyUUIDList,
              },
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              kind: paramsDto.kind,
              deletedAt: { $exists: false },
              $or: [
                { startedAt: { $gt: now, $ne: undefined } }, // Matches documents with startedAt > now
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined },
                }, // Matches documents with startedAt <= now and endedAt >= now
                { endedAt: { $lt: now, $ne: undefined } }, // Matches documents with endedAt < now
              ],
            }
          : {
              'partnerCompany.uuid': {
                $in: paramsDto.joinedPartnerCompanyUUIDList,
              },
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              kind: this.ONLY_RISK_ASSESSMENT_KIND,
              deletedAt: { $exists: false },
              $or: [
                { startedAt: { $gt: now, $ne: undefined } }, // Matches documents with startedAt > now
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined },
                }, // Matches documents with startedAt <= now and endedAt >= now
                { endedAt: { $lt: now, $ne: undefined } }, // Matches documents with endedAt < now
              ],
            },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$partnerCompany.uuid', // Group by partnerCompany.uuid field
          name: { $first: '$partnerCompany.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          waitingCount: {
            $sum: { $cond: [{ $gt: ['$startedAt', now] }, 1, 0] }, // Count waiting documents
          },
          operatingCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $lte: ['$startedAt', now] },
                    { $gte: ['$endedAt', now] },
                  ],
                },
                1,
                0,
              ],
            }, // Count operating documents
          },
          operatingEndCount: {
            $sum: { $cond: [{ $lt: ['$endedAt', now] }, 1, 0] }, // Count documents with endedAt < now
          },
        },
      },
    ];
    if (paramsDto.contractorUUID) {
      /**
       * 시공사 조회
       */
      const [contractor, [count], partnerCompanyCountList] = await Promise.all([
        this.contractorDocumentModel
          .findOne(
            {
              uuid: paramsDto.contractorUUID,
            },
            {},
            mongoFindOptions,
          )
          .exec(),
        this.riskAssessmentModel
          .aggregate(contractorCountPipeline, mongoFindOptions)
          .exec(),
        this.riskAssessmentModel
          .aggregate(partnerCompanyListCountPipeline, mongoFindOptions)
          .exec(),
      ]);
      if (!contractor)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found contractor`,
        });
      if (
        partnerCompanyCountList.length !==
        paramsDto.joinedPartnerCompanyUUIDList.length
      ) {
        const notFoundDataUUIDList =
          paramsDto.joinedPartnerCompanyUUIDList.filter((uuid) => {
            return !partnerCompanyCountList.find(
              (countItem) => countItem._id === uuid,
            );
          });
        if (queryRunner) {
          const partnerCompanyList = await queryRunner.manager.find(
            PartnerCompany,
            {
              where: { uuid: In(notFoundDataUUIDList) },
              withDeleted: true,
            },
          );
          partnerCompanyList.forEach((partnerCompany) => {
            partnerCompanyCountList.push({
              _id: partnerCompany.uuid,
              name: partnerCompany.name,
              notApprovedCount: 0,
              waitingCount: 0,
              operatingCount: 0,
              operatingEndCount: 0,
            });
          });
        } else {
          const partnerCompanyList = await this.partnerCompaniesRepository.find(
            {
              where: { uuid: In(notFoundDataUUIDList) },
              withDeleted: true,
            },
          );
          partnerCompanyList.forEach((partnerCompany) => {
            partnerCompanyCountList.push({
              _id: partnerCompany.uuid,
              name: partnerCompany.name,
              notApprovedCount: 0,
              waitingCount: 0,
              operatingCount: 0,
              operatingEndCount: 0,
            });
          });
        }
      }
      if (!count) {
        return {
          count: {
            _id: paramsDto.contractorUUID,
            name: contractor.name,
            notApprovedCount: 0,
            waitingCount: 0,
            operatingCount: 0,
            operatingEndCount: 0,
          },
          partnerCompanyCountList,
          partnerCompanyTotalCount:
            paramsDto.joinedPartnerCompanyUUIDListTotalCount,
        };
      }
      return {
        count,
        partnerCompanyCountList,
        partnerCompanyTotalCount:
          paramsDto.joinedPartnerCompanyUUIDListTotalCount,
      };
    } else if (paramsDto.partnerCompanyUUID) {
      /**
       * 협력사 조회.
       */
      const [partnerCompany, [count]] = await Promise.all([
        this.partnerCompanyDocumentModel.findOne(
          { uuid: paramsDto.partnerCompanyUUID },
          {},
          mongoFindOptions,
        ),
        this.riskAssessmentModel
          .aggregate(partnerCompanyCountPipeline, mongoFindOptions)
          .exec(),
      ]);
      if (!partnerCompany)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found partnerCompany`,
        });
      if (!count) {
        return {
          count: {
            _id: paramsDto.partnerCompanyUUID,
            name: partnerCompany.name,
            notApprovedCount: 0,
            waitingCount: 0,
            operatingCount: 0,
            operatingEndCount: 0,
          },
        };
      }
      return {
        count,
      };
    }
    /**
     * 단독현장 조회
     */
    const [tongPlace, [count]] = await Promise.all([
      this.tongPlaceDocumentModel.findOne(
        { uuid: paramsDto.tongPlaceUUID },
        {},
        mongoFindOptions,
      ),
      this.riskAssessmentModel
        .aggregate(tongPlaceCountPipeline, mongoFindOptions)
        .exec(),
    ]);
    if (!tongPlace)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found tongPlace`,
      });
    if (!count) {
      return {
        count: {
          _id: paramsDto.tongPlaceUUID,
          name: tongPlace.name,
          notApprovedCount: 0,
          waitingCount: 0,
          operatingCount: 0,
          operatingEndCount: 0,
        },
      };
    }
    return {
      count,
    };
  }

  async findAggregatedWorkPlanDocuments(
    paramsDto: GetAllDocumentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    paramsDto.kind =
      WorkPlanForVehicleOperationsDocumentSchema.getCollectionName();
    const now = new Date();
    const mongoFindOptions = { session };
    const contractorCountPipeline: PipelineStage[] = [
      {
        $match: paramsDto.kind
          ? {
              'contractor.uuid': paramsDto.contractorUUID,
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              kind: paramsDto.kind,
              partnerCompany: undefined,
              deletedAt: { $exists: false },
              $or: [
                {
                  startedAt: { $gt: now, $ne: undefined }, // Matches documents with startedAt > now
                },
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined }, // Matches documents with startedAt <= now and endedAt >= now
                },
                {
                  endedAt: { $lt: now, $ne: undefined }, // Matches documents with endedAt < now
                },
              ],
            }
          : {
              'contractor.uuid': paramsDto.contractorUUID,
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              partnerCompany: undefined,
              kind: this.ONLY_WORK_PLAN_ASSESSMENT_KIND,
              deletedAt: { $exists: false },
              $or: [
                {
                  startedAt: { $gt: now, $ne: undefined }, // Matches documents with startedAt > now
                },
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined }, // Matches documents with startedAt <= now and endedAt >= now
                },
                {
                  endedAt: { $lt: now, $ne: undefined }, // Matches documents with endedAt < now
                },
              ],
            },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$contractor.uuid',
          name: { $first: '$contractor.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          waitingCount: {
            $sum: { $cond: [{ $gt: ['$startedAt', now] }, 1, 0] }, // Count waiting documents
          },
          operatingCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $lte: ['$startedAt', now] },
                    { $gte: ['$endedAt', now] },
                  ],
                },
                1,
                0,
              ],
            }, // Count operating documents
          },
          operatingEndCount: {
            $sum: { $cond: [{ $lt: ['$endedAt', now] }, 1, 0] }, // Count documents with endedAt < now
          },
        },
      },
    ];
    const partnerCompanyCountPipeline: PipelineStage[] = [
      {
        $match: paramsDto.kind
          ? {
              'partnerCompany.uuid': paramsDto.partnerCompanyUUID,
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              kind: paramsDto.kind,
              deletedAt: { $exists: false },
              $or: [
                {
                  startedAt: { $gt: now, $ne: undefined }, // Matches documents with startedAt > now
                },
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined }, // Matches documents with startedAt <= now and endedAt >= now
                },
                {
                  endedAt: { $lt: now, $ne: undefined }, // Matches documents with endedAt < now
                },
              ],
            }
          : {
              'partnerCompany.uuid': paramsDto.partnerCompanyUUID,
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              kind: this.ONLY_WORK_PLAN_ASSESSMENT_KIND,
              deletedAt: { $exists: false },
              $or: [
                {
                  startedAt: { $gt: now, $ne: undefined }, // Matches documents with startedAt > now
                },
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined }, // Matches documents with startedAt <= now and endedAt >= now
                },
                {
                  endedAt: { $lt: now, $ne: undefined }, // Matches documents with endedAt < now
                },
              ],
            },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$partnerCompany.uuid',
          name: { $first: '$partnerCompany.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          waitingCount: {
            $sum: { $cond: [{ $gt: ['$startedAt', now] }, 1, 0] }, // Count waiting documents
          },
          operatingCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $lte: ['$startedAt', now] },
                    { $gte: ['$endedAt', now] },
                  ],
                },
                1,
                0,
              ],
            }, // Count operating documents
          },
          operatingEndCount: {
            $sum: { $cond: [{ $lt: ['$endedAt', now] }, 1, 0] }, // Count documents with endedAt < now
          },
        },
      },
    ];
    const tongPlaceCountPipeline: PipelineStage[] = [
      {
        $match: paramsDto.kind
          ? {
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              contractor: undefined,
              partnerCompany: undefined,
              deletedAt: { $exists: false },
              kind: paramsDto.kind,
              $or: [
                {
                  startedAt: { $gt: now, $ne: undefined }, // Matches documents with startedAt > now
                },
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined }, // Matches documents with startedAt <= now and endedAt >= now
                },
                {
                  endedAt: { $lt: now, $ne: undefined }, // Matches documents with endedAt < now
                },
              ],
            }
          : {
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              contractor: undefined,
              partnerCompany: undefined,
              kind: this.ONLY_WORK_PLAN_ASSESSMENT_KIND,
              deletedAt: { $exists: false },
              $or: [
                {
                  startedAt: { $gt: now, $ne: undefined }, // Matches documents with startedAt > now
                },
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined }, // Matches documents with startedAt <= now and endedAt >= now
                },
                {
                  endedAt: { $lt: now, $ne: undefined }, // Matches documents with endedAt < now
                },
              ],
            },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$tongPlace.uuid',
          name: { $first: '$tongPlace.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          waitingCount: {
            $sum: { $cond: [{ $gt: ['$startedAt', now] }, 1, 0] }, // Count waiting documents
          },
          operatingCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $lte: ['$startedAt', now] },
                    { $gte: ['$endedAt', now] },
                  ],
                },
                1,
                0,
              ],
            }, // Count operating documents
          },
          operatingEndCount: {
            $sum: { $cond: [{ $lt: ['$endedAt', now] }, 1, 0] }, // Count documents with endedAt < now
          },
        },
      },
    ];
    const partnerCompanyListCountPipeline: PipelineStage[] = [
      {
        $match: paramsDto.kind
          ? {
              'partnerCompany.uuid': {
                $in: paramsDto.joinedPartnerCompanyUUIDList,
              },
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              kind: paramsDto.kind,
              deletedAt: { $exists: false },
              $or: [
                { startedAt: { $gt: now, $ne: undefined } }, // Matches documents with startedAt > now
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined },
                }, // Matches documents with startedAt <= now and endedAt >= now
                { endedAt: { $lt: now, $ne: undefined } }, // Matches documents with endedAt < now
              ],
            }
          : {
              'partnerCompany.uuid': {
                $in: paramsDto.joinedPartnerCompanyUUIDList,
              },
              'tongPlace.uuid': paramsDto.tongPlaceUUID,
              kind: this.ONLY_WORK_PLAN_ASSESSMENT_KIND,
              deletedAt: { $exists: false },
              $or: [
                { startedAt: { $gt: now, $ne: undefined } }, // Matches documents with startedAt > now
                {
                  startedAt: { $lte: now, $ne: undefined },
                  endedAt: { $gte: now, $ne: undefined },
                }, // Matches documents with startedAt <= now and endedAt >= now
                { endedAt: { $lt: now, $ne: undefined } }, // Matches documents with endedAt < now
              ],
            },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$partnerCompany.uuid', // Group by partnerCompany.uuid field
          name: { $first: '$partnerCompany.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          waitingCount: {
            $sum: { $cond: [{ $gt: ['$startedAt', now] }, 1, 0] }, // Count waiting documents
          },
          operatingCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $lte: ['$startedAt', now] },
                    { $gte: ['$endedAt', now] },
                  ],
                },
                1,
                0,
              ],
            }, // Count operating documents
          },
          operatingEndCount: {
            $sum: { $cond: [{ $lt: ['$endedAt', now] }, 1, 0] }, // Count documents with endedAt < now
          },
        },
      },
    ];
    if (paramsDto.contractorUUID) {
      /**
       * 시공사 조회
       */
      const [contractor, [count], partnerCompanyCountList] = await Promise.all([
        this.contractorDocumentModel
          .findOne(
            {
              uuid: paramsDto.contractorUUID,
            },
            {},
            mongoFindOptions,
          )
          .exec(),
        this.riskAssessmentModel
          .aggregate(contractorCountPipeline, mongoFindOptions)
          .exec(),
        this.riskAssessmentModel
          .aggregate(partnerCompanyListCountPipeline, mongoFindOptions)
          .exec(),
      ]);
      if (!contractor)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found contractor`,
        });
      if (
        partnerCompanyCountList.length !==
        paramsDto.joinedPartnerCompanyUUIDList.length
      ) {
        const notFoundDataUUIDList =
          paramsDto.joinedPartnerCompanyUUIDList.filter((uuid) => {
            return !partnerCompanyCountList.find(
              (countItem) => countItem._id === uuid,
            );
          });
        if (queryRunner) {
          const partnerCompanyList = await queryRunner.manager.find(
            PartnerCompany,
            {
              where: { uuid: In(notFoundDataUUIDList) },
              withDeleted: true,
            },
          );
          partnerCompanyList.forEach((partnerCompany) => {
            partnerCompanyCountList.push({
              _id: partnerCompany.uuid,
              name: partnerCompany.name,
              notApprovedCount: 0,
              waitingCount: 0,
              operatingCount: 0,
              operatingEndCount: 0,
            });
          });
        } else {
          const partnerCompanyList = await this.partnerCompaniesRepository.find(
            {
              where: { uuid: In(notFoundDataUUIDList) },
              withDeleted: true,
            },
          );
          partnerCompanyList.forEach((partnerCompany) => {
            partnerCompanyCountList.push({
              _id: partnerCompany.uuid,
              name: partnerCompany.name,
              notApprovedCount: 0,
              waitingCount: 0,
              operatingCount: 0,
              operatingEndCount: 0,
            });
          });
        }
      }
      if (!count) {
        return {
          count: {
            _id: paramsDto.contractorUUID,
            name: contractor.name,
            notApprovedCount: 0,
            waitingCount: 0,
            operatingCount: 0,
            operatingEndCount: 0,
          },
          partnerCompanyCountList,
          partnerCompanyTotalCount:
            paramsDto.joinedPartnerCompanyUUIDListTotalCount,
        };
      }
      return {
        count,
        partnerCompanyCountList,
        partnerCompanyTotalCount:
          paramsDto.joinedPartnerCompanyUUIDListTotalCount,
      };
    } else if (paramsDto.partnerCompanyUUID) {
      /**
       * 협력사 조회.
       */
      const [partnerCompany, [count]] = await Promise.all([
        this.partnerCompanyDocumentModel.findOne(
          { uuid: paramsDto.partnerCompanyUUID },
          {},
          mongoFindOptions,
        ),
        this.riskAssessmentModel
          .aggregate(partnerCompanyCountPipeline, mongoFindOptions)
          .exec(),
      ]);
      if (!partnerCompany)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found partnerCompany`,
        });
      if (!count) {
        return {
          count: {
            _id: paramsDto.partnerCompanyUUID,
            name: partnerCompany.name,
            notApprovedCount: 0,
            waitingCount: 0,
            operatingCount: 0,
            operatingEndCount: 0,
          },
        };
      }
      return {
        count,
      };
    }
    /**
     * 단독현장 조회
     */
    const [tongPlace, [count]] = await Promise.all([
      this.tongPlaceDocumentModel.findOne(
        { uuid: paramsDto.tongPlaceUUID },
        {},
        mongoFindOptions,
      ),
      this.riskAssessmentModel
        .aggregate(tongPlaceCountPipeline, mongoFindOptions)
        .exec(),
    ]);
    if (!tongPlace)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found tongPlace`,
      });
    if (!count) {
      return {
        count: {
          _id: paramsDto.tongPlaceUUID,
          name: tongPlace.name,
          notApprovedCount: 0,
          waitingCount: 0,
          operatingCount: 0,
          operatingEndCount: 0,
        },
      };
    }
    return {
      count,
    };
  }

  async findAggregatedTBMDocuments(
    paramsDto: GetAllDocumentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    if (paramsDto.kind === TBMDocumentSchema.getCollectionName())
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not support tbm document aggregation.`,
      });
    const mongoFindOptions = { session };
    const contractorCountPipeline: PipelineStage[] = [
      {
        $match: {
          'contractor.uuid': paramsDto.contractorUUID,
          'tongPlace.uuid': paramsDto.tongPlaceUUID,
          partnerCompany: undefined,
          kind: TBMDocumentSchema.getCollectionName(),
          deletedAt: { $exists: false },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$contractor.uuid',
          name: { $first: '$contractor.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          totalCount: {
            $sum: 1, // Count total documents
          },
        },
      },
    ];
    const partnerCompanyCountPipeline: PipelineStage[] = [
      {
        $match: {
          'partnerCompany.uuid': paramsDto.partnerCompanyUUID,
          'tongPlace.uuid': paramsDto.tongPlaceUUID,
          kind: TBMDocumentSchema.getCollectionName(),
          deletedAt: { $exists: false },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$partnerCompany.uuid',
          name: { $first: '$partnerCompany.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          totalCount: {
            $sum: 1, // Count total documents
          },
        },
      },
    ];
    const tongPlaceCountPipeline: PipelineStage[] = [
      {
        $match: {
          'tongPlace.uuid': paramsDto.tongPlaceUUID,
          contractor: undefined,
          partnerCompany: undefined,
          kind: TBMDocumentSchema.getCollectionName(),
          deletedAt: { $exists: false },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$tongPlace.uuid',
          name: { $first: '$tongPlace.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          totalCount: {
            $sum: 1, // Count total documents
          },
        },
      },
    ];
    const partnerCompanyListCountPipeline: PipelineStage[] = [
      {
        $match: {
          'partnerCompany.uuid': {
            $in: paramsDto.joinedPartnerCompanyUUIDList,
          },
          'tongPlace.uuid': paramsDto.tongPlaceUUID,
          kind: TBMDocumentSchema.getCollectionName(),
          deletedAt: { $exists: false },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$partnerCompany.uuid', // Group by partnerCompany.uuid field
          name: { $first: '$partnerCompany.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          totalCount: {
            $sum: 1, // Count total documents
          },
        },
      },
    ];
    if (paramsDto.contractorUUID) {
      /**
       * 시공사 조회
       */
      const [contractor, [count], partnerCompanyCountList] = await Promise.all([
        this.contractorDocumentModel
          .findOne(
            {
              uuid: paramsDto.contractorUUID,
            },
            {},
            mongoFindOptions,
          )
          .exec(),
        this.riskAssessmentModel
          .aggregate(contractorCountPipeline, mongoFindOptions)
          .exec(),
        this.riskAssessmentModel
          .aggregate(partnerCompanyListCountPipeline, mongoFindOptions)
          .exec(),
      ]);
      if (!contractor)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found contractor`,
        });
      if (
        partnerCompanyCountList.length !==
        paramsDto.joinedPartnerCompanyUUIDList.length
      ) {
        const notFoundDataUUIDList =
          paramsDto.joinedPartnerCompanyUUIDList.filter((uuid) => {
            return !partnerCompanyCountList.find(
              (countItem) => countItem._id === uuid,
            );
          });
        if (queryRunner) {
          const partnerCompanyList = await queryRunner.manager.find(
            PartnerCompany,
            {
              where: { uuid: In(notFoundDataUUIDList) },
              withDeleted: true,
            },
          );
          partnerCompanyList.forEach((partnerCompany) => {
            partnerCompanyCountList.push({
              _id: partnerCompany.uuid,
              name: partnerCompany.name,
              notApprovedCount: 0,
              totalCount: 0,
            });
          });
        } else {
          const partnerCompanyList = await this.partnerCompaniesRepository.find(
            {
              where: { uuid: In(notFoundDataUUIDList) },
              withDeleted: true,
            },
          );
          partnerCompanyList.forEach((partnerCompany) => {
            partnerCompanyCountList.push({
              _id: partnerCompany.uuid,
              name: partnerCompany.name,
              notApprovedCount: 0,
              totalCount: 0,
            });
          });
        }
      }
      if (!count) {
        return {
          count: {
            _id: paramsDto.contractorUUID,
            name: contractor.name,
            notApprovedCount: 0,
            totalCount: 0,
          },
          partnerCompanyCountList,
          partnerCompanyTotalCount:
            paramsDto.joinedPartnerCompanyUUIDListTotalCount,
        };
      }
      return {
        count,
        partnerCompanyCountList,
        partnerCompanyTotalCount:
          paramsDto.joinedPartnerCompanyUUIDListTotalCount,
      };
    } else if (paramsDto.partnerCompanyUUID) {
      /**
       * 협력사 조회.
       */
      const [partnerCompany, [count]] = await Promise.all([
        this.partnerCompanyDocumentModel.findOne(
          { uuid: paramsDto.partnerCompanyUUID },
          {},
          mongoFindOptions,
        ),
        this.riskAssessmentModel
          .aggregate(partnerCompanyCountPipeline, mongoFindOptions)
          .exec(),
      ]);
      if (!partnerCompany)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found partnerCompany`,
        });
      if (!count) {
        return {
          count: {
            _id: paramsDto.partnerCompanyUUID,
            name: partnerCompany.name,
            notApprovedCount: 0,
            totalCount: 0,
          },
        };
      }
      return {
        count,
      };
    }
    /**
     * 단독현장 조회
     */
    const [tongPlace, [count]] = await Promise.all([
      this.tongPlaceDocumentModel.findOne(
        { uuid: paramsDto.tongPlaceUUID },
        {},
        mongoFindOptions,
      ),
      this.riskAssessmentModel
        .aggregate(tongPlaceCountPipeline, mongoFindOptions)
        .exec(),
    ]);
    if (!tongPlace)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found tongPlace`,
      });
    if (!count) {
      return {
        count: {
          _id: paramsDto.tongPlaceUUID,
          name: tongPlace.name,
          notApprovedCount: 0,
          totalCount: 0,
        },
      };
    }
    return {
      count,
    };
  }

  async findAggregatedRiskAssessmentMeetingRecordDocuments(
    paramsDto: GetAllDocumentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    if (paramsDto.kind === TBMDocumentSchema.getCollectionName())
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not support tbm document aggregation.`,
      });
    const mongoFindOptions = { session };
    const contractorCountPipeline: PipelineStage[] = [
      {
        $match: {
          'contractor.uuid': paramsDto.contractorUUID,
          'tongPlace.uuid': paramsDto.tongPlaceUUID,
          partnerCompany: undefined,
          kind: RiskAssessmentMeetingRecordDocumentSchema.getCollectionName(),
          deletedAt: { $exists: false },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$contractor.uuid',
          name: { $first: '$contractor.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          totalCount: {
            $sum: 1, // Count total documents
          },
        },
      },
    ];
    const partnerCompanyCountPipeline: PipelineStage[] = [
      {
        $match: {
          'partnerCompany.uuid': paramsDto.partnerCompanyUUID,
          'tongPlace.uuid': paramsDto.tongPlaceUUID,
          kind: RiskAssessmentMeetingRecordDocumentSchema.getCollectionName(),
          deletedAt: { $exists: false },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$partnerCompany.uuid',
          name: { $first: '$partnerCompany.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          totalCount: {
            $sum: 1, // Count total documents
          },
        },
      },
    ];
    const tongPlaceCountPipeline: PipelineStage[] = [
      {
        $match: {
          'tongPlace.uuid': paramsDto.tongPlaceUUID,
          contractor: undefined,
          partnerCompany: undefined,
          kind: RiskAssessmentMeetingRecordDocumentSchema.getCollectionName(),
          deletedAt: { $exists: false },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$tongPlace.uuid',
          name: { $first: '$tongPlace.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          totalCount: {
            $sum: 1, // Count total documents
          },
        },
      },
    ];
    const partnerCompanyListCountPipeline: PipelineStage[] = [
      {
        $match: {
          'partnerCompany.uuid': {
            $in: paramsDto.joinedPartnerCompanyUUIDList,
          },
          'tongPlace.uuid': paramsDto.tongPlaceUUID,
          kind: RiskAssessmentMeetingRecordDocumentSchema.getCollectionName(),
          deletedAt: { $exists: false },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$partnerCompany.uuid', // Group by partnerCompany.uuid field
          name: { $first: '$partnerCompany.name' },
          notApprovedCount: {
            $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] },
          },
          totalCount: {
            $sum: 1, // Count total documents
          },
        },
      },
    ];
    if (paramsDto.contractorUUID) {
      /**
       * 시공사 조회
       */
      const [contractor, [count], partnerCompanyCountList] = await Promise.all([
        this.contractorDocumentModel
          .findOne(
            {
              uuid: paramsDto.contractorUUID,
            },
            {},
            mongoFindOptions,
          )
          .exec(),
        this.riskAssessmentModel
          .aggregate(contractorCountPipeline, mongoFindOptions)
          .exec(),
        this.riskAssessmentModel
          .aggregate(partnerCompanyListCountPipeline, mongoFindOptions)
          .exec(),
      ]);
      if (!contractor)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found contractor`,
        });
      if (
        partnerCompanyCountList.length !==
        paramsDto.joinedPartnerCompanyUUIDList.length
      ) {
        const notFoundDataUUIDList =
          paramsDto.joinedPartnerCompanyUUIDList.filter((uuid) => {
            return !partnerCompanyCountList.find(
              (countItem) => countItem._id === uuid,
            );
          });
        if (queryRunner) {
          const partnerCompanyList = await queryRunner.manager.find(
            PartnerCompany,
            {
              where: { uuid: In(notFoundDataUUIDList) },
              withDeleted: true,
            },
          );
          partnerCompanyList.forEach((partnerCompany) => {
            partnerCompanyCountList.push({
              _id: partnerCompany.uuid,
              name: partnerCompany.name,
              notApprovedCount: 0,
              totalCount: 0,
            });
          });
        } else {
          const partnerCompanyList = await this.partnerCompaniesRepository.find(
            {
              where: { uuid: In(notFoundDataUUIDList) },
              withDeleted: true,
            },
          );
          partnerCompanyList.forEach((partnerCompany) => {
            partnerCompanyCountList.push({
              _id: partnerCompany.uuid,
              name: partnerCompany.name,
              notApprovedCount: 0,
              totalCount: 0,
            });
          });
        }
      }
      if (!count) {
        return {
          count: {
            _id: paramsDto.contractorUUID,
            name: contractor.name,
            notApprovedCount: 0,
            totalCount: 0,
          },
          partnerCompanyCountList,
          partnerCompanyTotalCount:
            paramsDto.joinedPartnerCompanyUUIDListTotalCount,
        };
      }
      return {
        count,
        partnerCompanyCountList,
        partnerCompanyTotalCount:
          paramsDto.joinedPartnerCompanyUUIDListTotalCount,
      };
    } else if (paramsDto.partnerCompanyUUID) {
      /**
       * 협력사 조회.
       */
      const [partnerCompany, [count]] = await Promise.all([
        this.partnerCompanyDocumentModel.findOne(
          { uuid: paramsDto.partnerCompanyUUID },
          {},
          mongoFindOptions,
        ),
        this.riskAssessmentModel
          .aggregate(partnerCompanyCountPipeline, mongoFindOptions)
          .exec(),
      ]);
      if (!partnerCompany)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found partnerCompany`,
        });
      if (!count) {
        return {
          count: {
            _id: paramsDto.partnerCompanyUUID,
            name: partnerCompany.name,
            notApprovedCount: 0,
            totalCount: 0,
          },
        };
      }
      return {
        count,
      };
    }
    /**
     * 단독현장 조회
     */
    const [tongPlace, [count]] = await Promise.all([
      this.tongPlaceDocumentModel.findOne(
        { uuid: paramsDto.tongPlaceUUID },
        {},
        mongoFindOptions,
      ),
      this.riskAssessmentModel
        .aggregate(tongPlaceCountPipeline, mongoFindOptions)
        .exec(),
    ]);
    if (!tongPlace)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found tongPlace`,
      });
    if (!count) {
      return {
        count: {
          _id: paramsDto.tongPlaceUUID,
          name: tongPlace.name,
          notApprovedCount: 0,
          totalCount: 0,
        },
      };
    }
    return {
      count,
    };
  }

  async toggleApproveState(
    params: UpdateApprovalItemParamsDto,
    session?: ClientSession,
  ) {
    const notFoundElemIndex = -1;
    let document: RiskAssessmentDocumentDocument;
    if (params instanceof UpdateContractorApprovalItemDto) {
      document = await this.riskAssessmentModel.findOne(
        {
          _id: params.documentId,
          'contractor.uuid': params.contractorUUID,
        },
        {},
        { session },
      );
    } else if (params instanceof UpdatePartnerCompanyApprovalItemDto) {
      document = await this.riskAssessmentModel.findOne(
        {
          _id: params.documentId,
          'partnerCompany.uuid': params.partnerCompanyUUID,
        },
        {},
        { session },
      );
    } else if (params instanceof UpdateTongPlaceApprovalItemDto) {
      document = await this.riskAssessmentModel.findOne(
        {
          _id: params.documentId,
          'tongPlace.uuid': params.tongPlaceUUID,
        },
        {},
        { session },
      );
    } else
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} unsupported parameter type for toggleApproveState`,
      });
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document`,
      });
    if (
      this.isFirstAssessmentDocumentType(document) ||
      this.isRegularAssessmentDocumentType(document) ||
      this.isOccasionalAssessmentDocumentType(document) ||
      this.isTBMDocumentType(document) ||
      this.isWorkPlanForVehicleOperationDocument(document) ||
      this.isRiskAssessmentMeetingRecordDocumentType(document)
    ) {
      const existApprovalItemIndex =
        document.approvalLine.approvalItemList.findIndex(
          (approvalItem) =>
            approvalItem._id.toString() === params.approvalItemId,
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
      await this.riskAssessmentModel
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
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} invalid type document.`,
    });
  }

  async addReviewItem(params: CreateReviewItemDto, session?: ClientSession) {
    const document = await this.riskAssessmentModel
      .findOne(
        {
          _id: params.riskAssessmentId,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`,
      });
    if (
      this.isFirstAssessmentDocumentType(document) ||
      this.isRegularAssessmentDocumentType(document) ||
      this.isTBMDocumentType(document)
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported review item.`,
      });
    if (this.isOccasionalAssessmentDocumentType(document)) {
      const reviewItem = new this.reviewItemDocumentModel({
        uuid: params.uuid,
        name: params.name,
        permissionProfileUUID: params.permissionProfileUUID,
        profileType: params.profileType,
        affiliatedCompany: params.affiliatedCompany,
        text: params.text,
        contractorName: params.contractorName,
        jobTitle: params.jobTitle,
      });
      const constructionTypeIndex = document.constructionTypes.findIndex(
        (item) =>
          item._id.toHexString() === params.constructionTypeId.toString(),
      );
      if (constructionTypeIndex === -1) {
        return document;
      }
      const subCategoryIndex = document.constructionTypes[
        constructionTypeIndex
      ].majorCategory.subRiskCategories.findIndex(
        (item) => item._id.toHexString() === params.subCategoryId.toString(),
      );
      if (subCategoryIndex === -1) {
        return document;
      }
      if (
        this.isOccasionalRiskSubCategoryType(
          document.constructionTypes[constructionTypeIndex].majorCategory
            .subRiskCategories[subCategoryIndex],
        )
      ) {
        (
          document.constructionTypes[constructionTypeIndex].majorCategory
            .subRiskCategories[
            subCategoryIndex
          ] as OccasionalSubRiskCategoryItemDocument
        ).reviewItems.push(reviewItem);
      }
      await document.save({ session });
      return document;
    }
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported review item.`,
    });
  }

  async addCircuitAcceptablePoint(
    params: AddCircuitAcceptablePointItemDto,
    session?: ClientSession,
  ) {
    const document = await this.riskAssessmentModel
      .findOne(
        {
          _id: params.riskAssessmentId,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`,
      });
    if (
      this.isFirstAssessmentDocumentType(document) ||
      this.isRegularAssessmentDocumentType(document) ||
      this.isTBMDocumentType(document)
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported circuitAcceptablePoint item.`,
      });
    if (this.isOccasionalAssessmentDocumentType(document)) {
      const circuitAcceptablePoint = new this.simpleTextItemDocumentModel({
        authorUUID: params.authorUUID,
        text: params.text,
      });
      if (document.optionalInformation) {
        document.optionalInformation.circuitAcceptablePoints.push(
          circuitAcceptablePoint,
        );
      } else {
        document.optionalInformation =
          new this.optionalInformationItemDocumentModel({
            circuitAcceptablePoints: [circuitAcceptablePoint],
          });
      }
      await document.save({ session });
      return document;
    }
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported circuitAcceptablePoint item.`,
    });
  }

  async addAChaAccident(
    params: AddAChaAccidentItemDto,
    session?: ClientSession,
  ) {
    const document = await this.riskAssessmentModel
      .findOne(
        {
          _id: params.riskAssessmentId,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`,
      });
    if (
      this.isFirstAssessmentDocumentType(document) ||
      this.isRegularAssessmentDocumentType(document)
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported aChaAccident item.`,
      });
    if (this.isTBMDocumentType(document))
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is not support this method. please use other add aChaAccident method`,
      });
    if (this.isOccasionalAssessmentDocumentType(document)) {
      const aChaAccident = new this.simpleTextItemDocumentModel({
        authorUUID: params.authorUUID,
        text: params.text,
      });
      if (document.optionalInformation) {
        document.optionalInformation.aChaAccidents.push(aChaAccident);
      } else {
        document.optionalInformation =
          new this.optionalInformationItemDocumentModel({
            aChaAccidents: [aChaAccident],
          });
      }
      await document.save({ session });
      return document;
    }
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported aChaAccident item.`,
    });
  }

  async addAdditionalRiskFactor(
    params: AddAdditionalRiskFactorDto,
    session?: ClientSession,
  ) {
    const document = await this.riskAssessmentModel
      .findOne(
        {
          _id: params.riskAssessmentId,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`,
      });
    if (
      this.isFirstAssessmentDocumentType(document) ||
      this.isRegularAssessmentDocumentType(document) ||
      this.isTBMDocumentType(document)
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported additionalRiskFactor item.`,
      });
    if (this.isOccasionalAssessmentDocumentType(document)) {
      const additionalRiskFactor =
        new this.additionalRiskFactorItemDocumentModel({
          uuid: params.authorUUID,
          permissionProfileUUID: params.permissionProfileUUID,
          profileType: params.profileType,
          name: params.name,
          contractorName: params.contractorName,
          affiliatedCompany: params.affiliatedCompany,
          jobTitle: params.jobTitle,
          text: params.text,
          imgURL: params.imgURL,
        });
      if (document.additionalRiskFactors) {
        document.additionalRiskFactors.push(additionalRiskFactor);
      } else {
        document.additionalRiskFactors = [additionalRiskFactor];
      }
      await document.save({ session });
      return document;
    }
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported additionalRiskFactor item.`,
    });
  }

  async addTakeActionResultItem(
    params: AddTakeActionResultItemDto,
    session?: ClientSession,
  ) {
    const document = await this.riskAssessmentModel
      .findOne(
        {
          _id: params.riskAssessmentId,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`,
      });
    if (
      this.isFirstAssessmentDocumentType(document) ||
      this.isRegularAssessmentDocumentType(document) ||
      this.isTBMDocumentType(document)
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported takeActionResult item.`,
      });
    if (this.isOccasionalAssessmentDocumentType(document)) {
      const takeActionResultItem = new this.takeActionResultItemDocumentModel({
        uuid: params.authorUUID,
        permissionProfileUUID: params.permissionProfileUUID,
        profileType: params.profileType,
        name: params.name,
        contractorName: params.contractorName,
        affiliatedCompany: params.affiliatedCompany,
        jobTitle: params.jobTitle,
        text: params.text,
        imgURL: params.imgURL,
        majorCategory: new this.takeActionRiskCategoryItemDocumentModel({
          categoryId: params.majorCategory.id,
          text: params.majorCategory.text,
        }),
        subCategory: new this.takeActionRiskCategoryItemDocumentModel({
          categoryId: params.subCategory.id,
          text: params.subCategory.text,
        }),
        riskFactorCategory: new this.takeActionRiskCategoryItemDocumentModel({
          categoryId: params.riskFactorCategory.id,
          text: params.riskFactorCategory.text,
        }),
        counterMeasureCategory:
          new this.takeActionRiskCategoryItemDocumentModel({
            categoryId: params.counterMeasureCategory.id,
            text: params.counterMeasureCategory.text,
          }),
      });
      if (document.takeActionResultItems) {
        document.takeActionResultItems.push(takeActionResultItem);
      } else {
        document.takeActionResultItems = [takeActionResultItem];
      }
      await document.save({ session });
      return document;
    }
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported takeActionResult item.`,
    });
  }

  async modifyOperatingDuration(
    params: UpdateDocumentDurationDto,
    session?: ClientSession,
  ) {
    const document = await this.riskAssessmentModel.findOne(
      {
        _id: params.documentId,
      },
      {},
      { session },
    );
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document id`,
      });
    if (params.startedAt) {
      if (!params.endedAt) {
        if (document.endedAt < params.startedAt)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} startedAt must be less than endedAt`,
          });
        document.startedAt = params.startedAt;
      }
      if (params.startedAt > params.endedAt)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} startedAt must be less than endedAt`,
        });
      document.startedAt = params.startedAt;
    }
    if (params.endedAt) {
      if (!params.startedAt) {
        if (document.startedAt > params.endedAt)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} endedAt must be greater than startedAt`,
          });
        document.startedAt = params.startedAt;
      }
      if (params.endedAt < params.startedAt)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} endedAt must be greater than startedAt`,
        });
      document.endedAt = params.endedAt;
    }
    await document.save({ session });
    return document;
  }

  async modifyAdditionalRiskFactor(
    params: ModifyAdditionalRiskFactorItemDto,
    session?: ClientSession,
  ) {
    const document = await this.riskAssessmentModel
      .findOne(
        {
          _id: params.riskAssessmentId,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`,
      });
    if (
      this.isFirstAssessmentDocumentType(document) ||
      this.isRegularAssessmentDocumentType(document) ||
      this.isTBMDocumentType(document)
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported additionalRiskFactor item.`,
      });
    if (this.isOccasionalAssessmentDocumentType(document)) {
      const additionalRiskFactor = (document.additionalRiskFactors as any).id(
        params.additionalRiskFactorId,
      );
      if (!additionalRiskFactor)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found additionalRiskFactor by additionalRiskFactor _id`,
        });
      if (params.text) additionalRiskFactor.text = params.text;
      if (params.imgURL) additionalRiskFactor.imgURL = params.imgURL;
      document.markModified('additionalRiskFactors');
      await document.save({ session });
      return document;
    }
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported additionalRiskFactor item.`,
    });
  }

  async modifyTakeActionResult(
    params: ModifyTakeActionResultItemDto,
    session?: ClientSession,
  ) {
    const document = await this.riskAssessmentModel
      .findOne(
        {
          _id: params.riskAssessmentId,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`,
      });
    if (
      this.isFirstAssessmentDocumentType(document) ||
      this.isRegularAssessmentDocumentType(document) ||
      this.isTBMDocumentType(document)
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported takeActionResult item.`,
      });
    if (this.isOccasionalAssessmentDocumentType(document)) {
      const takeActionResult = (document.takeActionResultItems as any).id(
        params.takeActionResultId,
      );
      if (!takeActionResult)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found takeActionResult by takeActionResult _id`,
        });
      if (params.text) takeActionResult.text = params.text;
      if (params.imgURL) takeActionResult.imgURL = params.imgURL;
      document.markModified('takeActionResultItems');
      await document.save({ session });
      return document;
    }
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported takeActionResult item.`,
    });
  }

  async deleteReviewItem(
    params: DeleteReviewItemBaseDto,
    session?: ClientSession,
  ) {
    const document = await this.riskAssessmentModel
      .findOne(
        {
          _id: params.riskAssessmentId,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`,
      });
    if (
      this.isFirstAssessmentDocumentType(document) ||
      this.isRegularAssessmentDocumentType(document) ||
      this.isTBMDocumentType(document)
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported review item.`,
      });
    if (this.isOccasionalAssessmentDocumentType(document)) {
      const existConstructionType = document.constructionTypes.find(
        (item) =>
          item.majorCategory._id.toString('hex') === params.majorCategoryId,
      );
      if (!existConstructionType)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found majorCategory by majorCategory _id`,
        });
      const existMajorCategory = existConstructionType.majorCategory;
      const existSubCategory = existMajorCategory.subRiskCategories.find(
        (subCategory) =>
          subCategory._id.toString('hex') === params.subCategoryId,
      );
      if (!existSubCategory)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found subCategory by subCategory _id`,
        });
      if (this.isOccasionalRiskSubCategoryType(existSubCategory)) {
        const index = existSubCategory.reviewItems.findIndex(
          (reviewItem) => reviewItem._id.toString('hex') === params.reviewId,
        );
        if (index !== -1) {
          existSubCategory.reviewItems.splice(index, 1);
        }
      }
    }
    await document.save({ session });
    return document;
  }

  async deleteCircuitAcceptablePoint(
    params: DeleteCircuitAcceptablePointItemDto,
    session?: ClientSession,
  ) {
    const document = await this.riskAssessmentModel
      .findOne(
        {
          _id: params.riskAssessmentId,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`,
      });
    if (
      this.isFirstAssessmentDocumentType(document) ||
      this.isRegularAssessmentDocumentType(document) ||
      this.isTBMDocumentType(document)
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported review item.`,
      });
    if (this.isOccasionalAssessmentDocumentType(document)) {
      if (!document.optionalInformation) return document;
      const circuitAcceptablePoint = (
        document.optionalInformation.circuitAcceptablePoints as any
      ).id(params.circuitAcceptablePointId);
      circuitAcceptablePoint.deleteOne({ session });
      await document.save({ session });
      return document;
    }
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported review item.`,
    });
  }

  async deleteAChaAccident(
    params: DeleteAChaAccidentItemDto,
    session?: ClientSession,
  ) {
    const document = await this.riskAssessmentModel
      .findOne(
        {
          _id: params.riskAssessmentId,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`,
      });
    if (
      this.isFirstAssessmentDocumentType(document) ||
      this.isRegularAssessmentDocumentType(document)
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported aCha accident item.`,
      });
    if (this.isTBMDocumentType(document))
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is not support this method. please use other delete aChaAccident method`,
      });
    if (this.isOccasionalAssessmentDocumentType(document)) {
      if (!document.optionalInformation) return document;
      const aChaAccident = (
        document.optionalInformation.aChaAccidents as any
      ).id(params.aChaAccidentId);
      aChaAccident.deleteOne({ session });
      await document.save({ session });
      return document;
    }
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported aCha accident item.`,
    });
  }

  async deleteAdditionalRiskFactor(
    params: DeleteAdditionalRiskFactorItemDto,
    session?: ClientSession,
  ) {
    const document = await this.riskAssessmentModel
      .findOne(
        {
          _id: params.riskAssessmentId,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`,
      });
    if (
      this.isFirstAssessmentDocumentType(document) ||
      this.isRegularAssessmentDocumentType(document) ||
      this.isTBMDocumentType(document)
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported additionalRiskFactor item.`,
      });
    if (this.isOccasionalAssessmentDocumentType(document)) {
      if (!document.additionalRiskFactors) return document;
      const additionalRiskFactor = (document.additionalRiskFactors as any).id(
        params.additionalRiskFactorId,
      );
      if (!additionalRiskFactor)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found additionalRiskFactor by additionalRiskFactor _id`,
        });
      additionalRiskFactor.deleteOne({ session });
      await document.save({ session });
      return document;
    } else {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported additionalRiskFactor item.`,
      });
    }
  }

  async deleteTakeActionResultItem(
    params: DeleteTakeActionResultItemDto,
    session?: ClientSession,
  ) {
    const document = await this.riskAssessmentModel
      .findOne(
        {
          _id: params.riskAssessmentId,
        },
        {},
        { session },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`,
      });
    if (
      this.isFirstAssessmentDocumentType(document) ||
      this.isRegularAssessmentDocumentType(document) ||
      this.isTBMDocumentType(document)
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported takeActionResult item.`,
      });
    if (this.isOccasionalAssessmentDocumentType(document)) {
      if (!document.takeActionResultItems) return document;
      const takeActionResult = (document.takeActionResultItems as any).id(
        params.takeActionResultId,
      );
      if (!takeActionResult)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found takeActionResult by takeActionResult _id`,
        });
      takeActionResult.deleteOne({ session });
      await document.save({ session });
      return document;
    } else {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} this document is unsupported takeActionResult item.`,
      });
    }
  }

  async softRemoveRiskAssessmentDocument(
    params: DeleteRiskAssessmentItemDto,
    session?: ClientSession,
  ) {
    const document = await this.riskAssessmentModel
      .findOneAndUpdate(
        {
          _id: params.riskAssessmentId,
          deletedAt: {
            $exists: false,
          },
        },
        {
          $set: {
            deletedAt: new Date(),
          },
        },
        { session, new: true },
      )
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`,
      });
    return document;
  }

  async modifyTBMDocument(
    paramsDto: UpdateTBMDocumentDto,
    tongPlaceEntity: TongPlace,
    session?: ClientSession,
  ) {
    const tbmDocument = await this.tbmDocumentModel
      .findOne(
        {
          _id: paramsDto.documentId,
        },
        {},
        { session },
      )
      .exec();
    if (!tbmDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} tbm was operating ended`,
      });
    if (
      moment
        .tz(new Date(), tongPlaceEntity.timeZoneLocale)
        .isSame(new Date(tbmDocument.workingDay), 'day')
    ) {
      if (paramsDto.taskDescription) {
        tbmDocument.taskDescription = paramsDto.taskDescription;
      }
      if (paramsDto.riskFactor) {
        tbmDocument.riskFactor = paramsDto.riskFactor;
      }
      if (paramsDto.safetyMeasure) {
        tbmDocument.safetyMeasure = paramsDto.safetyMeasure;
      }
      if (paramsDto.etcDescription) {
        tbmDocument.etcDescription = paramsDto.etcDescription;
      }
      await tbmDocument.save({ session });
      return tbmDocument;
    } else if (
      !isAfter(
        new Date(tbmDocument.workingDay),
        moment
          .tz(new Date(), tongPlaceEntity.timeZoneLocale)
          .startOf('day')
          .toDate(),
      )
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} tbmDocument already using`,
      });
    if (paramsDto.workingDay) {
      if (
        !isAfter(
          new Date(paramsDto.workingDay),
          moment
            .tz(new Date(), tongPlaceEntity.timeZoneLocale)
            .startOf('day')
            .toDate(),
        )
      )
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} working day parameter must be greater than now`,
        });
      tbmDocument.workingDay = moment
        .tz(new Date(paramsDto.workingDay), tongPlaceEntity.timeZoneLocale)
        .startOf('day')
        .toDate();
    }
    if (paramsDto.taskDescription) {
      tbmDocument.taskDescription = paramsDto.taskDescription;
    }
    if (paramsDto.riskFactor) {
      tbmDocument.riskFactor = paramsDto.riskFactor;
    }
    if (paramsDto.safetyMeasure) {
      tbmDocument.safetyMeasure = paramsDto.safetyMeasure;
    }
    if (paramsDto.etcDescription) {
      tbmDocument.etcDescription = paramsDto.etcDescription;
    }
    await tbmDocument.save({ session });
    return tbmDocument;
  }

  async addTBMImage(
    paramsDto: AddTBMImageDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const tbmDocument = await this.tbmDocumentModel
      .findOne(
        {
          _id: paramsDto.documentId,
        },
        {},
        { session },
      )
      .exec();
    if (!tbmDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} tbm was operating ended`,
      });
    if (tbmDocument.tbmImages.length === TBM_IMAGES_LIST_LENGTH)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} document's tbmImages is full filled`,
      });
    tbmDocument.tbmImages.push(paramsDto.tbmImage);
    tbmDocument.markModified('tbmImages');
    await tbmDocument.save({ session });
    return tbmDocument;
  }

  async removeTBMImage(
    paramsDto: DeleteTBMImageDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const tbmDocument = await this.tbmDocumentModel
      .findOne(
        {
          _id: paramsDto.documentId,
        },
        {},
        { session },
      )
      .exec();
    if (!tbmDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} tbm was operating ended`,
      });
    const existIndex = tbmDocument.tbmImages.findIndex(
      (item) => item === paramsDto.tbmImage,
    );
    if (existIndex === -1) return tbmDocument;
    tbmDocument.tbmImages.splice(existIndex, 1);
    tbmDocument.markModified('tbmImages');
    await tbmDocument.save({ session });
    return tbmDocument;
  }
  async addFilesToRiskAssessmentRecordMeetingDocument(
    paramsDto: AddFileToRiskAssessmentRecordMeetingDocumentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const riskAssessmentMeetingRecordDocument =
      await this.riskAssessmentMeetingRecordDocumentModel
        .findOne(
          {
            _id: paramsDto.riskAssessmentRecordMeetingDocumentId,
          },
          {},
          { session },
        )
        .exec();
    if (!riskAssessmentMeetingRecordDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} riskAssessmentMeetingRecordDocument not exist`,
      });
    if (
      riskAssessmentMeetingRecordDocument.files.length ===
      RISK_ASSESSMENT_MEETING_RECORD_FILES_MAX_LENGTH
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} document's files is full filled`,
      });
    const createDefaultFileDto = new CreateDefaultFileDto(
      paramsDto.filePropsType,
    );
    createDefaultFileDto.initialize(this.defaultFileDocumentModel);
    riskAssessmentMeetingRecordDocument.files.push(
      createDefaultFileDto.getDocument(),
    );
    riskAssessmentMeetingRecordDocument.markModified('files');
    await riskAssessmentMeetingRecordDocument.save({ session });
    return riskAssessmentMeetingRecordDocument;
  }
  async addAttachmentToRiskAssessmentRecordMeetingDocument(
    paramsDto: AddFileToRiskAssessmentRecordMeetingDocumentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const riskAssessmentMeetingRecordDocument =
      await this.riskAssessmentMeetingRecordDocumentModel
        .findOne(
          {
            _id: paramsDto.riskAssessmentRecordMeetingDocumentId,
          },
          {},
          { session },
        )
        .exec();
    if (!riskAssessmentMeetingRecordDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} riskAssessmentMeetingRecordDocument not exist`,
      });
    if (
      riskAssessmentMeetingRecordDocument.attachments.length ===
      DOCUMENT_ATTACHMENT_MAX_LENGTH
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} document's files is full filled`,
      });
    const createDefaultFileDto = new CreateDefaultFileDto(
      paramsDto.filePropsType,
    );
    createDefaultFileDto.initialize(this.defaultFileDocumentModel);
    riskAssessmentMeetingRecordDocument.attachments.push(
      createDefaultFileDto.getDocument(),
    );
    riskAssessmentMeetingRecordDocument.markModified('attachments');
    await riskAssessmentMeetingRecordDocument.save({ session });
    return riskAssessmentMeetingRecordDocument;
  }
  async addNoteToRiskAssessmentRecordMeetingDocument(
    paramsDto: AddNoteToRiskAssessmentRecordMeetingDocumentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const riskAssessmentMeetingRecordDocument =
      await this.riskAssessmentMeetingRecordDocumentModel
        .findOne(
          {
            _id: paramsDto.riskAssessmentRecordMeetingDocumentId,
          },
          {},
          { session },
        )
        .exec();
    if (!riskAssessmentMeetingRecordDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} riskAssessmentMeetingRecordDocument not exist`,
      });
    if (
      riskAssessmentMeetingRecordDocument.notes.length ===
      A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} document's notes is full filled`,
      });
    paramsDto.note.initialize(this.simpleTextItemDocumentModel);
    riskAssessmentMeetingRecordDocument.notes.push(
      paramsDto.note.getDocument(),
    );
    riskAssessmentMeetingRecordDocument.markModified('notes');
    await riskAssessmentMeetingRecordDocument.save({ session });
    return riskAssessmentMeetingRecordDocument;
  }
  async removeRiskAssessmentRecordMeetingDocumentFile(
    paramsDto: RemoveRiskAssessmentRecordMeetingDocumentFileDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const riskAssessmentMeetingRecordDocument =
      await this.riskAssessmentMeetingRecordDocumentModel
        .findOne(
          {
            _id: paramsDto.riskAssessmentRecordMeetingDocumentId,
          },
          {},
          { session },
        )
        .exec();
    if (!riskAssessmentMeetingRecordDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} riskAssessmentMeetingRecordDocument not exist`,
      });
    const existIndex = riskAssessmentMeetingRecordDocument.files.findIndex(
      (item) => item._id.equals(paramsDto.fileId),
    );
    if (existIndex === -1) return riskAssessmentMeetingRecordDocument;
    riskAssessmentMeetingRecordDocument.files.splice(existIndex, 1);
    riskAssessmentMeetingRecordDocument.markModified('files');
    await riskAssessmentMeetingRecordDocument.save({ session });
    return riskAssessmentMeetingRecordDocument;
  }
  async removeRiskAssessmentRecordMeetingDocumentAttachment(
    paramsDto: RemoveRiskAssessmentRecordMeetingDocumentFileDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const riskAssessmentMeetingRecordDocument =
      await this.riskAssessmentMeetingRecordDocumentModel
        .findOne(
          {
            _id: paramsDto.riskAssessmentRecordMeetingDocumentId,
          },
          {},
          { session },
        )
        .exec();
    if (!riskAssessmentMeetingRecordDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} riskAssessmentMeetingRecordDocument not exist`,
      });
    const existIndex =
      riskAssessmentMeetingRecordDocument.attachments.findIndex((item) =>
        item._id.equals(paramsDto.fileId),
      );
    if (existIndex === -1) return riskAssessmentMeetingRecordDocument;
    riskAssessmentMeetingRecordDocument.attachments.splice(existIndex, 1);
    riskAssessmentMeetingRecordDocument.markModified('attachments');
    await riskAssessmentMeetingRecordDocument.save({ session });
    return riskAssessmentMeetingRecordDocument;
  }

  async removeRiskAssessmentRecordMeetingDocumentNote(
    paramsDto: RemoveNoteToRiskAssessmentRecordMeetingDocumentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const riskAssessmentMeetingRecordDocument =
      await this.riskAssessmentMeetingRecordDocumentModel
        .findOne(
          {
            _id: paramsDto.riskAssessmentRecordMeetingDocumentId,
          },
          {},
          { session },
        )
        .exec();
    if (!riskAssessmentMeetingRecordDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} riskAssessmentMeetingRecordDocument not exist`,
      });
    const existIndex = riskAssessmentMeetingRecordDocument.notes.findIndex(
      (item) => item._id.equals(paramsDto.noteId),
    );
    if (existIndex === -1) return riskAssessmentMeetingRecordDocument;
    riskAssessmentMeetingRecordDocument.notes.splice(existIndex, 1);
    riskAssessmentMeetingRecordDocument.markModified('notes');
    await riskAssessmentMeetingRecordDocument.save({ session });
    return riskAssessmentMeetingRecordDocument;
  }

  isRiskAssessmentDocumentType(
    document: any,
  ): document is RiskAssessmentDocumentDocument {
    return (
      this.isFirstAssessmentDocumentType(document) ||
      this.isRegularAssessmentDocumentType(document) ||
      this.isOccasionalAssessmentDocumentType(document) ||
      this.isTBMDocumentType(document)
    );
  }
  isFirstAssessmentDocumentType(
    document: IRiskAssessmentDocument,
  ): document is IFirstRiskAssessmentDocument {
    return document.kind === FirstRiskAssessmentDocument.getCollectionName();
  }

  isRegularAssessmentDocumentType(
    document: IRiskAssessmentDocument,
  ): document is IRegularRiskAssessmentDocument {
    return document.kind === RegularRiskAssessmentDocument.getCollectionName();
  }

  isOccasionalAssessmentDocumentType(
    document: IRiskAssessmentDocument,
  ): document is IOccasionalRiskAssessmentDocument {
    return (
      document.kind === OccasionalRiskAssessmentDocument.getCollectionName()
    );
  }
  isRiskAssessmentMeetingRecordDocumentType(
    document: IRiskAssessmentDocument,
  ): document is IRiskAssessmentMeetingRecordDocument {
    return (
      document.kind ===
      RiskAssessmentMeetingRecordDocumentSchema.getCollectionName()
    );
  }

  isTBMDocumentType(
    document: IRiskAssessmentDocument,
  ): document is ITBMDocument {
    return document.kind === TBMDocumentSchema.getCollectionName();
  }
  isWorkPlanForVehicleOperationDocument(
    document: IRiskAssessmentDocument,
  ): document is IWorkPlanForVehicleOperationsDocument {
    return (
      document.kind ===
      WorkPlanForVehicleOperationsDocumentSchema.getCollectionName()
    );
  }
  isOccasionalRiskSubCategoryType(
    subCategory: SubRiskCategoryItemDocument,
  ): subCategory is OccasionalSubRiskCategoryItemDocument {
    return (
      subCategory.kind ===
      OccasionalSubRiskCategoryItemSchema.getCollectionName()
    );
  }

  isOccasionalConstructionType(
    constructionType: ConstructionTypeItemDocument,
  ): constructionType is OccasionalRiskLevelConstructionTypeItemDocument {
    return (
      constructionType.kind ===
      OccasionalRiskLevelConstructionTypeItemSchema.getCollectionName()
    );
  }

  calculateRiskLevelGrade(
    priority: RiskPriority,
    frequency: RiskFrequency,
  ): RiskGrade {
    const multipleValue = priority * frequency;
    if (multipleValue <= AssessmentResultOffset.LOW) return RiskGrade.LOW;
    else if (multipleValue <= AssessmentResultOffset.MIDDLE)
      return RiskGrade.MIDDLE;
    return RiskGrade.HIGH;
  }
  /**
   * 해당 현장의 운영기간중인 위험성평가와 작업일인 TBM 들에 대해서 목록 조회해서
   * 있으면 목록에 출근 거부된자를 확인자,미확인자 리스트에서 제거.
   * @param body
   * @param tongPlace
   * @param updatedAttendanceResult
   * @param checkDocumentsService
   * @param queryRunner
   * @param session
   */
  async rejectRiskAssessmentConfirmAndUnConfirmList(
    body: UpdateTongPlaceAttendanceApproveDto,
    tongPlace: TongPlace,
    updatedAttendanceResult: {
      updatedAttendanceInfo: Awaited<HongTongAttendanceInfoEntity>[];
      updatedAttendance: HongTongAttendanceEntity[];
    },
    checkDocumentsService: CheckDocumentsService,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const currDate = moment
      .tz(new Date(), tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();

    if (!updatedAttendanceResult.updatedAttendance.length)
      return { operatingOccasionalDocuments: [], operatingTBMDocuments: [] };
    if (
      updatedAttendanceResult.updatedAttendance[0] instanceof
      TongPlaceAttendance
    ) {
      /**
       * 문서 대상자로 처리하는 것은 문서가 어떤 조직에 의해 작성되었냐(현장은 제외)에 따라
       * 처리되어야 하므로 현장 출근 데이터에 대한 처리는 없도록 빈 Array 얼리 리턴하도록 한다.
       */
      return { operatingOccasionalDocuments: [], operatingTBMDocuments: [] };
    }
    if (
      updatedAttendanceResult.updatedAttendance[0] instanceof
      ContractorAttendance
    ) {
      /**
       * 시공사 출근에 대해서는 시공사는 한곳만 들어오므로 첫 아이템으로 처리.
       */
      const findOperationDocumentParamsDto = new GetAllDocumentDto();
      findOperationDocumentParamsDto.contractorUUID =
        updatedAttendanceResult.updatedAttendance[0].contractor instanceof
        Contractor
          ? updatedAttendanceResult.updatedAttendance[0].contractor.uuid
          : updatedAttendanceResult.updatedAttendance[0].contractor.toString();
      findOperationDocumentParamsDto.tongPlaceUUID = body.tongPlaceUUID;
      findOperationDocumentParamsDto.kind =
        OccasionalRiskAssessmentDocument.getCollectionName();
      findOperationDocumentParamsDto.checkWorkingDate = currDate;
      const findOperationTBMDocumentParamsDto = new GetAllDocumentDto();
      findOperationTBMDocumentParamsDto.contractorUUID =
        updatedAttendanceResult.updatedAttendance[0].contractor instanceof
        Contractor
          ? updatedAttendanceResult.updatedAttendance[0].contractor.uuid
          : updatedAttendanceResult.updatedAttendance[0].contractor.toString();
      findOperationTBMDocumentParamsDto.tongPlaceUUID = body.tongPlaceUUID;
      findOperationTBMDocumentParamsDto.kind =
        TBMDocumentSchema.getCollectionName();
      findOperationTBMDocumentParamsDto.workingDay = currDate;
      const [operatingOccasionalDocuments, operatingTBMDocuments] =
        await Promise.all([
          this.findDocumentsForInternal(
            findOperationDocumentParamsDto,
            queryRunner,
            session,
          ),
          this.findTBMDocumentsForInternal(
            findOperationTBMDocumentParamsDto,
            tongPlace,
            queryRunner,
            session,
          ),
        ]);
      const { riskAssessmentConfirmedList, riskAssessmentUnConfirmedList } =
        await checkDocumentsService.findRiskAssessmentConfirmAndUnConfirmListByMultipleParams(
          operatingOccasionalDocuments.concat(operatingTBMDocuments).map(
            (document) =>
              new FindRiskAssessmentConfirmListDto({
                document: document._id.toHexString(),
                checkWorkingDate: currDate,
              }),
          ),
          'RiskAssessmentDocument',
          session,
        );
      await Promise.all([
        ...riskAssessmentConfirmedList.map((confirmedList) =>
          checkDocumentsService.removeCheckUserInConfirm(
            confirmedList,
            updatedAttendanceResult.updatedAttendance,
            updatedAttendanceResult.updatedAttendanceInfo,
            session,
          ),
        ),
        ...riskAssessmentUnConfirmedList.map((unConfirmedList) =>
          checkDocumentsService.removeCheckUserInUnConfirmList(
            unConfirmedList,
            updatedAttendanceResult.updatedAttendance,
            updatedAttendanceResult.updatedAttendanceInfo,
            session,
          ),
        ),
      ]);
      return { operatingOccasionalDocuments, operatingTBMDocuments };
    }
    /**
     * 협력사 출근만 처리.
     * 협력사의 경우는 여러 협력사 출근 데이터가 한꺼번에 들어오므로 새로운 맵 만들어서 처리한다.
     */
    const partnerCompanyAttendanceMap = new Map<
      string,
      {
        updatedAttendanceInfo: Awaited<HongTongAttendanceInfoEntity>[];
        updatedAttendance: HongTongAttendanceEntity[];
      }
    >();
    updatedAttendanceResult.updatedAttendance.forEach(
      (attendance: PartnerCompanyAttendance, index) => {
        const partnerCompanyUUID =
          attendance.partnerCompany instanceof PartnerCompany
            ? attendance.partnerCompany.uuid
            : attendance.partnerCompany.toString();
        if (!partnerCompanyAttendanceMap.has(partnerCompanyUUID)) {
          partnerCompanyAttendanceMap.set(partnerCompanyUUID, {
            updatedAttendance: [attendance],
            updatedAttendanceInfo: [
              updatedAttendanceResult.updatedAttendanceInfo[index],
            ],
          });
          return;
        }
        const data = partnerCompanyAttendanceMap.get(partnerCompanyUUID);
        data.updatedAttendance.push(attendance);
        data.updatedAttendanceInfo.push(
          updatedAttendanceResult.updatedAttendanceInfo[index],
        );
        partnerCompanyAttendanceMap.set(partnerCompanyUUID, data);
      },
    );
    const partnerCompanyUUIDList = Array.from(
      partnerCompanyAttendanceMap.keys(),
    );
    const findOperationDocumentParamsDto =
      new GetAllDocumentForConfirmUnConfirmListDto();
    findOperationDocumentParamsDto.partnerCompanyUUIDList =
      partnerCompanyUUIDList;
    findOperationDocumentParamsDto.tongPlaceUUID = body.tongPlaceUUID;
    findOperationDocumentParamsDto.kind =
      OccasionalRiskAssessmentDocument.getCollectionName();
    findOperationDocumentParamsDto.checkWorkingDate = currDate;
    const findOperationTBMDocumentParamsDto =
      new GetAllDocumentForConfirmUnConfirmListDto();
    findOperationTBMDocumentParamsDto.partnerCompanyUUIDList =
      partnerCompanyUUIDList;
    findOperationTBMDocumentParamsDto.tongPlaceUUID = body.tongPlaceUUID;
    findOperationTBMDocumentParamsDto.kind =
      TBMDocumentSchema.getCollectionName();
    findOperationTBMDocumentParamsDto.workingDay = currDate;

    const [operatingOccasionalDocuments, operatingTBMDocuments] =
      await Promise.all([
        this.findDocumentsForInternalUpsertConfirmAndUnConfirmList(
          findOperationDocumentParamsDto,
          queryRunner,
          session,
        ),
        this.findTBMDocumentsForInternalUpsertConfirmAndUnConfirmList(
          findOperationTBMDocumentParamsDto,
          tongPlace,
          queryRunner,
          session,
        ),
      ]);
    /**
     * 필요한 맵 partnerCompanyUUID <- document Id -> 컨펌리스트
     */
    const targetDocuments = operatingOccasionalDocuments.concat(
      operatingTBMDocuments,
    );
    const { riskAssessmentConfirmedList, riskAssessmentUnConfirmedList } =
      await checkDocumentsService.findRiskAssessmentConfirmAndUnConfirmListByMultipleParams(
        targetDocuments.map(
          (document) =>
            new FindRiskAssessmentConfirmListDto({
              document: document._id.toHexString(),
              checkWorkingDate: currDate,
            }),
        ),
        'RiskAssessmentDocument',
        session,
      );
    await Promise.all(
      targetDocuments.map((document) => {
        if (!document.partnerCompany || !document.partnerCompany.uuid) return;
        if (!partnerCompanyAttendanceMap.has(document.partnerCompany.uuid))
          return;
        const confirmedList = riskAssessmentConfirmedList.find(
          (confirmedList) => confirmedList.document.equals(document._id),
        );
        const unConfirmedList = riskAssessmentUnConfirmedList.find(
          (unConfirmedList) => unConfirmedList.document.equals(document._id),
        );
        return checkDocumentsService.removeCheckUserConfirmAndUnConfirm(
          { confirmedList, unConfirmedList },
          partnerCompanyAttendanceMap.get(document.partnerCompany.uuid)
            .updatedAttendance,
          partnerCompanyAttendanceMap.get(document.partnerCompany.uuid)
            .updatedAttendanceInfo,
          session,
        );
      }),
    );
    return {
      operatingOccasionalDocuments,
      operatingTBMDocuments,
      partnerCompanyAttendanceMap,
    };
  }
  /**
   * 해당 현장의 운영기간중인 위험성평가와 작업일인 TBM 들에 대해서 목록 없으면 만들고
   * 있으면 조회해서 목록에 출근자를 미확인자로 추가.
   * @param body
   * @param tongPlace
   * @param updatedAttendanceResult
   * @param checkDocumentsService
   * @param queryRunner
   * @param session
   */
  async upsertRiskAssessmentConfirmAndUnConfirmList(
    body: UpdateTongPlaceAttendanceApproveDto,
    tongPlace: TongPlace,
    updatedAttendanceResult: {
      updatedAttendanceInfo: Awaited<HongTongAttendanceInfoEntity>[];
      updatedAttendance: HongTongAttendanceEntity[];
    },
    checkDocumentsService: CheckDocumentsService,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const currDate = moment
      .tz(new Date(), tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();

    if (!updatedAttendanceResult.updatedAttendance.length)
      return { operatingOccasionalDocuments: [], operatingTBMDocuments: [] };
    if (
      updatedAttendanceResult.updatedAttendance[0] instanceof
      TongPlaceAttendance
    ) {
      /**
       * 문서 대상자로 처리하는 것은 문서가 어떤 조직에 의해 작성되었냐(현장은 제외)에 따라
       * 처리되어야 하므로 현장 출근 데이터에 대한 처리는 없도록 빈 Array 얼리 리턴하도록 한다.
       */
      return { operatingOccasionalDocuments: [], operatingTBMDocuments: [] };
    }
    if (
      updatedAttendanceResult.updatedAttendance[0] instanceof
      ContractorAttendance
    ) {
      /**
       * 시공사 출근에 대해서는 시공사는 한곳만 들어오므로 첫 아이템으로 처리.
       */
      const findOperationDocumentParamsDto = new GetAllDocumentDto();
      findOperationDocumentParamsDto.contractorUUID =
        updatedAttendanceResult.updatedAttendance[0].contractor instanceof
        Contractor
          ? updatedAttendanceResult.updatedAttendance[0].contractor.uuid
          : updatedAttendanceResult.updatedAttendance[0].contractor.toString();
      findOperationDocumentParamsDto.tongPlaceUUID = body.tongPlaceUUID;
      findOperationDocumentParamsDto.kind =
        OccasionalRiskAssessmentDocument.getCollectionName();
      findOperationDocumentParamsDto.checkWorkingDate = currDate;
      const findOperationTBMDocumentParamsDto = new GetAllDocumentDto();
      findOperationTBMDocumentParamsDto.contractorUUID =
        updatedAttendanceResult.updatedAttendance[0].contractor instanceof
        Contractor
          ? updatedAttendanceResult.updatedAttendance[0].contractor.uuid
          : updatedAttendanceResult.updatedAttendance[0].contractor.toString();
      findOperationTBMDocumentParamsDto.tongPlaceUUID = body.tongPlaceUUID;
      findOperationTBMDocumentParamsDto.kind =
        TBMDocumentSchema.getCollectionName();
      findOperationTBMDocumentParamsDto.workingDay = currDate;
      const [operatingOccasionalDocuments, operatingTBMDocuments] =
        await Promise.all([
          this.findDocumentsForInternal(
            findOperationDocumentParamsDto,
            queryRunner,
            session,
          ),
          this.findTBMDocumentsForInternal(
            findOperationTBMDocumentParamsDto,
            tongPlace,
            queryRunner,
            session,
          ),
        ]);
      const upsertConfirmAndUnConfirmList = await Promise.all(
        operatingOccasionalDocuments
          .concat(operatingTBMDocuments)
          .map((document) =>
            checkDocumentsService.createRiskAssessmentConfirmAndUnConfirmList(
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
          const { riskAssessmentUnConfirmedList } = data;
          return checkDocumentsService.addCheckUserInUnConfirmedListWithAttendance(
            riskAssessmentUnConfirmedList,
            updatedAttendanceResult.updatedAttendance,
            updatedAttendanceResult.updatedAttendanceInfo,
            session,
          );
        }),
      );
      return { operatingOccasionalDocuments, operatingTBMDocuments };
    }
    /**
     * 협력사 출근만 처리.
     * 협력사의 경우는 여러 협력사 출근 데이터가 한꺼번에 들어오므로 새로운 맵 만들어서 처리한다.
     */
    const partnerCompanyAttendanceMap = new Map<
      string,
      {
        updatedAttendanceInfo: Awaited<HongTongAttendanceInfoEntity>[];
        updatedAttendance: HongTongAttendanceEntity[];
      }
    >();
    updatedAttendanceResult.updatedAttendance.forEach(
      (attendance: PartnerCompanyAttendance, index) => {
        const partnerCompanyUUID =
          attendance.partnerCompany instanceof PartnerCompany
            ? attendance.partnerCompany.uuid
            : attendance.partnerCompany.toString();
        if (!partnerCompanyAttendanceMap.has(partnerCompanyUUID)) {
          partnerCompanyAttendanceMap.set(partnerCompanyUUID, {
            updatedAttendance: [attendance],
            updatedAttendanceInfo: [
              updatedAttendanceResult.updatedAttendanceInfo[index],
            ],
          });
          return;
        }
        const data = partnerCompanyAttendanceMap.get(partnerCompanyUUID);
        data.updatedAttendance.push(attendance);
        data.updatedAttendanceInfo.push(
          updatedAttendanceResult.updatedAttendanceInfo[index],
        );
        partnerCompanyAttendanceMap.set(partnerCompanyUUID, data);
      },
    );
    const partnerCompanyUUIDList = Array.from(
      partnerCompanyAttendanceMap.keys(),
    );
    const findOperationDocumentParamsDto =
      new GetAllDocumentForConfirmUnConfirmListDto();
    findOperationDocumentParamsDto.partnerCompanyUUIDList =
      partnerCompanyUUIDList;
    findOperationDocumentParamsDto.tongPlaceUUID = body.tongPlaceUUID;
    findOperationDocumentParamsDto.kind =
      OccasionalRiskAssessmentDocument.getCollectionName();
    findOperationDocumentParamsDto.checkWorkingDate = currDate;
    const findOperationTBMDocumentParamsDto =
      new GetAllDocumentForConfirmUnConfirmListDto();
    findOperationTBMDocumentParamsDto.partnerCompanyUUIDList =
      partnerCompanyUUIDList;
    findOperationTBMDocumentParamsDto.tongPlaceUUID = body.tongPlaceUUID;
    findOperationTBMDocumentParamsDto.kind =
      TBMDocumentSchema.getCollectionName();
    findOperationTBMDocumentParamsDto.workingDay = currDate;

    const [operatingOccasionalDocuments, operatingTBMDocuments] =
      await Promise.all([
        this.findDocumentsForInternalUpsertConfirmAndUnConfirmList(
          findOperationDocumentParamsDto,
          queryRunner,
          session,
        ),
        this.findTBMDocumentsForInternalUpsertConfirmAndUnConfirmList(
          findOperationTBMDocumentParamsDto,
          tongPlace,
          queryRunner,
          session,
        ),
      ]);
    /**
     * 필요한 맵 partnerCompanyUUID <- document Id -> 컨펌리스트
     */
    const targetDocuments = operatingOccasionalDocuments.concat(
      operatingTBMDocuments,
    );
    const upsertConfirmAndUnConfirmList = await Promise.all(
      targetDocuments.map((document) =>
        checkDocumentsService.createRiskAssessmentConfirmAndUnConfirmList(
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
      upsertConfirmAndUnConfirmList.map((data, index) => {
        const { riskAssessmentUnConfirmedList } = data;
        if (
          targetDocuments[index] &&
          targetDocuments[index].partnerCompany &&
          targetDocuments[index].partnerCompany.uuid
        ) {
          if (
            !partnerCompanyAttendanceMap.has(
              targetDocuments[index].partnerCompany.uuid,
            )
          )
            return;
          return checkDocumentsService.addCheckUserInUnConfirmedListWithAttendance(
            riskAssessmentUnConfirmedList,
            partnerCompanyAttendanceMap.get(
              targetDocuments[index].partnerCompany.uuid,
            ).updatedAttendance,
            partnerCompanyAttendanceMap.get(
              targetDocuments[index].partnerCompany.uuid,
            ).updatedAttendanceInfo,
            session,
          );
        }
        return;
      }),
    );
    return {
      operatingOccasionalDocuments,
      operatingTBMDocuments,
      partnerCompanyAttendanceMap,
    };
  }

  /**
   * 미확인자를 확인자로 변경하는 함수.
   * @param paramsDto
   * @param checkDocumentsService
   * @param queryRunner
   * @param session
   */
  async changeRiskAssessmentDocumentConfirmState(
    paramsDto: ChangeConfirmStateDto,
    checkDocumentsService: CheckDocumentsService,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    return await checkDocumentsService.changeConfirmState(paramsDto, session);
  }

  /**
   * 위험성평가 회의록 확인자 추가하는 함수.
   * 다른 문서들과 다르게 위험성평가 회의록은 미확인자 리스트는 없고 미팅일에 대한 확인자만 존재하여
   * 로직 분리.
   * @param paramsDto
   * @param checkDocumentsService
   * @param queryRunner
   * @param session
   */
  async changeRiskAssessmentMeetingRecordDocumentConfirmState(
    paramsDto: ChangeConfirmStateDto,
    checkDocumentsService: CheckDocumentsService,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    return await checkDocumentsService.changeRiskAssessmentMeetingRecordConfirmState(
      paramsDto,
      session,
    );
  }

  /**
   * 2024-08-29
   * 위험성평가, TBM, 안전교육 확인자, 미확인자 리스트 생성 로직 수정에 따라 생성된 함수.
   * 기존에 해당 문서의 대상 현장에 출근자가 출근하면서 초기화 되던건 그대로 두고
   * 이전 출근자들에 대해서 추가 할 수 있도록 할 때 사용하는 함수.
   * @param params
   * @param checkDocumentsService
   * @param session
   */
  async initRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistory(
    params: InitConfirmListWithAttendanceHistoryDto,
    checkDocumentsService: CheckDocumentsService,
    session?: ClientSession,
  ) {
    const { document, tongPlace, attendances, attendanceInfos } = params;
    const currDate = moment
      .tz(new Date(), tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    if (this.isRiskAssessmentDocumentType(document)) {
      const { riskAssessmentUnConfirmedList } =
        await checkDocumentsService.createRiskAssessmentConfirmAndUnConfirmList(
          new CreateRiskAssessmentConfirmListDto({
            document: document._id.toHexString(),
            checkWorkingDate: currDate,
          }),
          tongPlace,
          session,
        );
      if (
        !attendances ||
        !attendances.length ||
        !attendanceInfos ||
        !attendanceInfos.length ||
        attendances.length !== attendanceInfos.length
      )
        return { riskAssessmentUnConfirmedList };
      const modifiedUnConfirmList =
        await checkDocumentsService.addCheckUserInUnConfirmedListWithAttendance(
          riskAssessmentUnConfirmedList,
          attendances,
          attendanceInfos,
          session,
        );
      return { riskAssessmentUnConfirmedList: modifiedUnConfirmList };
    }
    const { safetyEducationUnConfirmedList } =
      await checkDocumentsService.createSafetyEducationConfirmAndUnConfirmList(
        new CreateRiskAssessmentConfirmListDto({
          document: document._id.toHexString(),
          checkWorkingDate: currDate,
        }),
        tongPlace,
        session,
      );
    if (
      !attendances ||
      !attendances.length ||
      !attendanceInfos ||
      !attendanceInfos.length ||
      attendances.length !== attendanceInfos.length
    )
      return { riskAssessmentUnConfirmedList: safetyEducationUnConfirmedList };
    const modifiedUnConfirmList =
      await checkDocumentsService.addCheckUserInUnConfirmedListWithAttendance(
        safetyEducationUnConfirmedList,
        attendances,
        attendanceInfos,
        session,
      );
    return { riskAssessmentUnConfirmedList: modifiedUnConfirmList };
  }

  async createDefaultTBMDocument(
    paramsDto: CreateTBMDocumentDto,
    tongPlaceEntity: TongPlace,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const {
      contractor,
      partnerCompany,
      tongPlace,
      approvalLine,
      workingDay,
      taskDescription,
      riskFactor,
      safetyMeasure,
      notes,
      aChaAccidents,
      tbmImages,
      etcDescription,
    } = paramsDto;
    const approvalLineDocument = this.createApprovalLineDocument(approvalLine);
    const defaultTBMRiskAssessmentDocument = new this.tbmDocumentModel({
      contractor,
      partnerCompany,
      tongPlace,
      authorName: paramsDto.authorName,
      kind: TBMDocumentSchema.getCollectionName(),
      approvalLine: approvalLineDocument,
      riskLevelMode: TBMRiskLevelMode.Default,
      constructionTypes: [],
      notes: notes
        ? notes.map(
            (item) =>
              new this.simpleTextItemDocumentModel({
                authorUUID: item.authorUUID,
                text: item.text,
              }),
          )
        : [],
      aChaAccidents: aChaAccidents
        ? aChaAccidents.map(
            (item) =>
              new this.simpleTextItemDocumentModel({
                authorUUID: item.authorUUID,
                text: item.text,
              }),
          )
        : [],
      tbmImages: tbmImages ? tbmImages : [],
      workingDay: moment
        .tz(new Date(workingDay), tongPlaceEntity.timeZoneLocale)
        .startOf('day')
        .toDate(),
      riskFactor,
      taskDescription,
      safetyMeasure,
      isSingleTongPlaceDocument: paramsDto.isSingleTongPlaceDocument
        ? paramsDto.isSingleTongPlaceDocument
        : false,
      etcDescription,
    });
    await defaultTBMRiskAssessmentDocument.save({ session });
    return defaultTBMRiskAssessmentDocument;
  }

  async createTBMDocumentFromRiskAssessmentDocument(
    paramsDto: CreateTBMDocumentDto,
    tongPlaceEntity: TongPlace,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const {
      contractor,
      partnerCompany,
      tongPlace,
      approvalLine,
      workingDay,
      taskDescription,
      notes,
      aChaAccidents,
      tbmImages,
      riskAssessmentDocumentId,
    } = paramsDto;
    const mongoOptions = { session };
    const approvalLineDocument = this.createApprovalLineDocument(approvalLine);
    const riskAssessmentDocument = await this.riskAssessmentModel
      .findOne(
        {
          _id: riskAssessmentDocumentId,
        },
        {},
        mongoOptions,
      )
      .exec();
    if (!riskAssessmentDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid riskAssessmentDocumentId`,
      });
    let tbmRiskAssessmentDocument;
    if (
      this.isFirstAssessmentDocumentType(riskAssessmentDocument) ||
      this.isRegularAssessmentDocumentType(riskAssessmentDocument)
    ) {
      tbmRiskAssessmentDocument = new this.tbmDocumentModel({
        sourceRiskAssessmentDocumentId: riskAssessmentDocumentId,
        contractor,
        partnerCompany,
        tongPlace,
        authorName: paramsDto.authorName,
        kind: TBMDocumentSchema.getCollectionName(),
        approvalLine: approvalLineDocument,
        riskLevelMode: TBMRiskLevelMode.RiskLevel,
        constructionTypes: riskAssessmentDocument.constructionTypes,
        notes: notes
          ? notes.map(
              (item) =>
                new this.simpleTextItemDocumentModel({
                  authorUUID: item.authorUUID,
                  text: item.text,
                }),
            )
          : [],
        aChaAccidents: aChaAccidents
          ? aChaAccidents.map(
              (item) =>
                new this.simpleTextItemDocumentModel({
                  authorUUID: item.authorUUID,
                  text: item.text,
                }),
            )
          : [],
        tbmImages: tbmImages ? tbmImages : [],
        workingDay: moment
          .tz(new Date(workingDay), tongPlaceEntity.timeZoneLocale)
          .startOf('day')
          .toDate(),
        taskDescription,
        isSingleTongPlaceDocument: paramsDto.isSingleTongPlaceDocument
          ? paramsDto.isSingleTongPlaceDocument
          : false,
      });
    } else if (
      this.isOccasionalAssessmentDocumentType(riskAssessmentDocument)
    ) {
      tbmRiskAssessmentDocument = new this.tbmDocumentModel({
        sourceRiskAssessmentDocumentId: riskAssessmentDocumentId,
        contractor,
        partnerCompany,
        tongPlace,
        authorName: paramsDto.authorName,
        kind: TBMDocumentSchema.getCollectionName(),
        approvalLine: approvalLineDocument,
        riskLevelMode:
          riskAssessmentDocument.riskLevelMode === RiskLevelMode.RiskLevel
            ? TBMRiskLevelMode.RiskLevel
            : TBMRiskLevelMode.Frequency,
        constructionTypes: riskAssessmentDocument.constructionTypes,
        notes: notes
          ? notes.map(
              (item) =>
                new this.simpleTextItemDocumentModel({
                  authorUUID: item.authorUUID,
                  text: item.text,
                }),
            )
          : [],
        aChaAccidents: aChaAccidents
          ? aChaAccidents.map(
              (item) =>
                new this.simpleTextItemDocumentModel({
                  authorUUID: item.authorUUID,
                  text: item.text,
                }),
            )
          : [],
        tbmImages: tbmImages ? tbmImages : [],
        workingDay: moment
          .tz(new Date(workingDay), tongPlaceEntity.timeZoneLocale)
          .startOf('day')
          .toDate(),
        taskDescription,
        isSingleTongPlaceDocument: paramsDto.isSingleTongPlaceDocument
          ? paramsDto.isSingleTongPlaceDocument
          : false,
      });
    } else if (this.isTBMDocumentType(riskAssessmentDocument)) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid riskAssessmentDocumentId`,
      });
    }
    await tbmRiskAssessmentDocument.save({ session });
    return tbmRiskAssessmentDocument;
  }

  async addTBMaChaAccidentItem(
    paramsDto: CreateTbmAChaAccidentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const tbmDocument = await this.tbmDocumentModel
      .findOne({ _id: paramsDto.documentId }, {}, { session })
      .exec();
    if (!tbmDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by documentId`,
      });
    const aChaAccident = new this.simpleTextItemDocumentModel({
      authorUUID: paramsDto.authorUUID,
      text: paramsDto.text,
    });
    if (tbmDocument.aChaAccidents.length === A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} document's aChaAccidents is full filled`,
      });
    tbmDocument.aChaAccidents.push(aChaAccident);
    tbmDocument.markModified('aChaAccidents');
    await tbmDocument.save({ session });
    return aChaAccident;
  }

  async addTBMNoteItem(
    paramsDto: CreateTbmNoteDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const tbmDocument = await this.tbmDocumentModel
      .findOne({ _id: paramsDto.documentId }, {}, { session })
      .exec();
    if (!tbmDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by documentId`,
      });
    const note = new this.simpleTextItemDocumentModel({
      authorUUID: paramsDto.authorUUID,
      text: paramsDto.text,
    });
    if (tbmDocument.notes.length === CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} document's notes is full filled`,
      });
    tbmDocument.notes.push(note);
    tbmDocument.markModified('notes');
    await tbmDocument.save({ session });
    return note;
  }

  async deleteTBMaChaAccidentItem(
    paramsDto: DeleteTbmAChaAccidentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const tbmDocument = await this.tbmDocumentModel
      .findOne({ _id: paramsDto.documentId }, {}, { session })
      .exec();
    if (!tbmDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by documentId`,
      });
    const aChaAccident = tbmDocument.aChaAccidents.id(paramsDto.aChaAccidentId);
    if (!aChaAccident) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found aChaAccident. may be already removed`,
      });
    }
    aChaAccident.deleteOne({ session });
    tbmDocument.markModified('aChaAccidents');
    await tbmDocument.save({ session });
    return aChaAccident;
  }

  async deleteTBMNoteItem(
    paramsDto: DeleteTbmNoteDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const tbmDocument = await this.tbmDocumentModel
      .findOne({ _id: paramsDto.documentId }, {}, { session })
      .exec();
    if (!tbmDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by documentId`,
      });
    const note = tbmDocument.notes.id(paramsDto.noteId);
    if (!note) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found note. may be already removed`,
      });
    }
    note.deleteOne({ session });
    tbmDocument.markModified('notes');
    await tbmDocument.save({ session });
    return note;
  }

  async findOneTBMDocument(documentId: string, session?: ClientSession) {
    const tbmDocument = await this.tbmDocumentModel
      .findOne(
        {
          _id: documentId,
        },
        {},
        { session },
      )
      .exec();
    if (!tbmDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} tbm was operating ended`,
      });
    return tbmDocument;
  }
  async updateConstructionTypesFirstAndRegularDocument(
    documentId: string,
    resourceUUID: {
      contractorUUID?: string;
      partnerCompanyUUID?: string;
    },
    documentBody: ModifyRiskAssessmentDocumentBodyBaseDto,
    session?: ClientSession,
  ) {
    const transformData =
      this.transformToConstructionTypesDocumentForModifyConstructionTypes(
        documentBody,
      );
    const findFilter = resourceUUID.partnerCompanyUUID
      ? {
          _id: documentId,
          'partnerCompany.uuid': resourceUUID.partnerCompanyUUID,
        }
      : { _id: documentId, 'contractor.uuid': resourceUUID.contractorUUID };
    const riskAssessmentDocument = await this.riskAssessmentModel
      .findOne(findFilter, {}, { session })
      .exec();
    if (!riskAssessmentDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid document id or resource uuid`,
      });
    if (
      !(
        this.isFirstAssessmentDocumentType(riskAssessmentDocument) ||
        this.isRegularAssessmentDocumentType(riskAssessmentDocument)
      )
    ) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid document id`,
      });
    }
    riskAssessmentDocument.constructionTypes = transformData;
    return await riskAssessmentDocument.save({ session });
  }
  async updateConstructionTypesOccasionalDocument(
    documentId: string,
    resourceUUID: {
      contractorUUID?: string;
      partnerCompanyUUID?: string;
    },
    documentBody: ModifyOccasionalRiskAssessmentDocumentBodyBaseDto,
    session?: ClientSession,
  ) {
    const transformData =
      this.transformToConstructionTypesDocumentForModifyOccasionalDocumentConstructionTypes(
        documentBody,
      );
    const findFilter = resourceUUID.partnerCompanyUUID
      ? {
          _id: documentId,
          'partnerCompany.uuid': resourceUUID.partnerCompanyUUID,
        }
      : { _id: documentId, 'contractor.uuid': resourceUUID.contractorUUID };
    const riskAssessmentDocument = await this.riskAssessmentModel
      .findOne(findFilter, {}, { session })
      .exec();
    if (!riskAssessmentDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid document id or resource uuid`,
      });
    if (!this.isOccasionalAssessmentDocumentType(riskAssessmentDocument)) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid document id`,
      });
    }
    riskAssessmentDocument.constructionTypes = transformData;
    return await riskAssessmentDocument.save({ session });
  }
  transformToConstructionTypesDocumentForModifyOccasionalDocumentConstructionTypes(
    documentBody: ModifyOccasionalRiskAssessmentDocumentBodyBaseDto,
  ) {
    return documentBody.constructionTypes.map((constructionTypeDto) => {
      constructionTypeDto.initialize(this.occasionalConstructionTypeItemModel);
      const constructionType = constructionTypeDto.getDocument();
      constructionTypeDto.majorCategory.initialize(
        this.majorRiskCategoryItemModel,
      );
      const majorCategory = constructionTypeDto.majorCategory.getDocument();
      majorCategory.subRiskCategories = [];
      constructionTypeDto.majorCategory.subRiskCategories.forEach(
        (subCategoryDto) => {
          subCategoryDto.initialize(this.occasionalSubRiskCategoryItemModel);
          subCategoryDto.takeActor.initialize(this.takeActorDocumentModel);
          subCategoryDto.takeActionChecker.initialize(
            this.takeActorDocumentModel,
          );
          const subRiskCategory = subCategoryDto.getDocument();
          subRiskCategory.reviewItems = [];
          subRiskCategory.riskFactorCategories = [];
          subRiskCategory.takeActor = subCategoryDto.takeActor.getDocument();
          subRiskCategory.takeActionChecker =
            subCategoryDto.takeActionChecker.getDocument();
          subCategoryDto.reviewItems.forEach((reviewItemDto) => {
            reviewItemDto.initialize(this.reviewItemDocumentModel);
            subRiskCategory.reviewItems.push(reviewItemDto.getDocument());
          });
          subCategoryDto.riskFactorCategories.forEach(
            (riskFactorCategoryDto) => {
              let transformed:
                | ModifyOccasionalFrequencyRiskAssessmentRiskFactorCategoryItemDto
                | ModifyOccasionalLevelRiskAssessmentRiskFactorCategoryItemDto;
              if (!isNumber(riskFactorCategoryDto.riskLevel)) {
                transformed = plainToInstance(
                  ModifyOccasionalFrequencyRiskAssessmentRiskFactorCategoryItemDto,
                  riskFactorCategoryDto,
                );
              } else {
                transformed = plainToInstance(
                  ModifyOccasionalLevelRiskAssessmentRiskFactorCategoryItemDto,
                  riskFactorCategoryDto,
                );
              }
              if (
                transformed instanceof
                ModifyOccasionalFrequencyRiskAssessmentRiskFactorCategoryItemDto
              ) {
                transformed.initialize(
                  this.occasionalAssessmentFrequencyRiskFactorCategoryItemModel,
                );
                const riskFactorCategory = transformed.getDocument();
                transformed.counterMeasureCategory.initialize(
                  this.riskCounterMeasureCategoryItemModel,
                );
                transformed.riskLevel.initialize(this.riskFrequencyDataModel);
                transformed.postImprovementRating.initialize(
                  this.riskFrequencyDataModel,
                );
                riskFactorCategory.counterMeasureCategory =
                  transformed.counterMeasureCategory.getDocument();
                riskFactorCategory.riskLevel =
                  transformed.riskLevel.getDocument();
                riskFactorCategory.riskLevelGrade =
                  this.calculateRiskLevelGrade(
                    riskFactorCategory.riskLevel.riskPriority,
                    riskFactorCategory.riskLevel.riskFrequency,
                  );
                riskFactorCategory.postImprovementRating =
                  transformed.postImprovementRating.getDocument();
                riskFactorCategory.postImprovementRatingGrade =
                  this.calculateRiskLevelGrade(
                    riskFactorCategory.postImprovementRating.riskPriority,
                    riskFactorCategory.postImprovementRating.riskFrequency,
                  );
                riskFactorCategory.acceptAssignTeams = [];
                transformed.acceptAssignTeams.forEach((acceptAssignTeamDto) => {
                  acceptAssignTeamDto.initialize(
                    this.acceptTargetItemDocumentModel,
                  );
                  riskFactorCategory.acceptAssignTeams.push(
                    acceptAssignTeamDto.getDocument(),
                  );
                });
                subRiskCategory.riskFactorCategories.push(riskFactorCategory);
              }
              if (
                transformed instanceof
                ModifyOccasionalLevelRiskAssessmentRiskFactorCategoryItemDto
              ) {
                transformed.initialize(
                  this.occasionalAssessmentLevelRiskFactorCategoryItemModel,
                );
                const riskFactorCategory = transformed.getDocument();
                transformed.counterMeasureCategory.initialize(
                  this.riskCounterMeasureCategoryItemModel,
                );
                riskFactorCategory.counterMeasureCategory =
                  transformed.counterMeasureCategory.getDocument();
                riskFactorCategory.acceptAssignTeams = [];
                transformed.acceptAssignTeams.forEach((acceptAssignTeamDto) => {
                  acceptAssignTeamDto.initialize(
                    this.acceptTargetItemDocumentModel,
                  );
                  riskFactorCategory.acceptAssignTeams.push(
                    acceptAssignTeamDto.getDocument(),
                  );
                });
                subRiskCategory.riskFactorCategories.push(riskFactorCategory);
              }
            },
          );
          majorCategory.subRiskCategories.push(subRiskCategory);
        },
      );
      constructionType.majorCategory = majorCategory;
      return constructionType;
    });
  }
  async transformToWorkPlanForVehicleOperationsDocument(
    dto: CreateWorkPlanForVehicleOperationDocumentDto,
    uploadFileMap: Map<string, { url: string; name: string }[]>,
  ) {
    const isErrors = await validate(dto);
    if (isErrors.length) throw new BadRequestException(isErrors);
    const result: Record<any, any> = { ...dto };
    result.kind =
      WorkPlanForVehicleOperationsDocumentSchema.getCollectionName();
    result.approvalLine = this.createApprovalLineDocument(dto.approvalLine);
    if (dto.operators) {
      result.operators = this.transformToWorkPlanActorDocuments(
        dto.operators,
        uploadFileMap,
        'operator',
      );
    }
    if (dto.flaggers) {
      result.flaggers = this.transformToWorkPlanActorDocuments(
        dto.flaggers,
        uploadFileMap,
        'flagger',
      );
    }
    if (dto.workplaceSafetyCheckList) {
      result.workplaceSafetyChecklist = this.transformWorkplaceSafetyChecklist(
        dto.workplaceSafetyCheckList,
      );
    }
    if (dto.operatingPathAndMethod) {
      result.operatingPathAndMethod = this.transformPreliminaryResearchItem(
        dto.operatingPathAndMethod,
        uploadFileMap,
        'operatingPathAndMethod',
      );
    }
    if (dto.preliminaryResearch) {
      result.preliminaryResearch = this.transformPreliminaryResearchItem(
        dto.preliminaryResearch,
        uploadFileMap,
        'preliminaryResearch',
      );
    }
    if (dto.machineEquipmentSpecifications) {
      result.machineEquipmentSpecifications =
        this.transformPreliminaryResearchItem(
          dto.machineEquipmentSpecifications,
          uploadFileMap,
          'machineEquipmentSpecifications',
        );
    }
    if (dto.attachments) {
      result.attachments = this.transformAttachmentDocument(dto.attachments);
    }

    const isSettledDocument = this.isSettledWorkPlanDocument(
      result.operators,
      result.flaggers,
    );
    result.isSettled = isSettledDocument;
    return result;
  }
  transformAttachmentDocument(dtoList: CreateDefaultFileDto[]) {
    return dtoList
      ? dtoList.map((dto) => {
          dto.initialize(this.defaultFileDocumentModel);
          return dto.getDocument();
        })
      : [];
  }

  /**
   * 최초, 정기 위험성평가의 작업 공종 수정 API 의 파라미터를 문서 업데이트 위한 Document 들로 변환 하는 함수.
   *
   * 최초, 정기 위험성평가의 작업 공종 수정 API 에서만 호출하도록 한다.
   * @param documentBody
   */
  transformToConstructionTypesDocumentForModifyConstructionTypes(
    documentBody: ModifyRiskAssessmentDocumentBodyBaseDto,
  ) {
    return documentBody.constructionTypes.map((constructionTypeDto) => {
      constructionTypeDto.initialize(
        this.firstConstructionRiskLevelTypeItemModel,
      );
      const constructionType = constructionTypeDto.getDocument();
      constructionTypeDto.majorCategory.initialize(
        this.majorRiskCategoryItemModel,
      );
      const majorCategory = constructionTypeDto.majorCategory.getDocument();
      majorCategory.subRiskCategories = [];
      constructionTypeDto.majorCategory.subRiskCategories.forEach(
        (subCategoryDto) => {
          subCategoryDto.initialize(this.firstSubRiskCategoryItemModel);
          const subRiskCategory = subCategoryDto.getDocument();
          subRiskCategory.riskFactorCategories = [];
          subCategoryDto.riskFactorCategories.forEach(
            (riskFactorCategoryDto) => {
              riskFactorCategoryDto.initialize(
                this.firstAssessmentRiskFactorCategoryItemModel,
              );
              const riskFactorCategory = riskFactorCategoryDto.getDocument();

              riskFactorCategoryDto.counterMeasureCategory.initialize(
                this.riskCounterMeasureCategoryItemModel,
              );
              const counterMeasureCategory =
                riskFactorCategoryDto.counterMeasureCategory.getDocument();
              riskFactorCategory.counterMeasureCategory =
                counterMeasureCategory;

              subRiskCategory.riskFactorCategories.push(riskFactorCategory);
            },
          );
          majorCategory.subRiskCategories.push(subRiskCategory);
        },
      );
      constructionType.majorCategory = majorCategory;
      return constructionType;
    });
  }

  //위험성평가 문서 count
  //문서 기간 중 일부라도 params의 기간에 포함되었다면 count
  async countRiskAssessmentDocuments(
    params: CountDocumentsDto,
    session?: ClientSession,
  ): Promise<number> {
    const mongoFindOptions = { session };

    const filter = {
      'tongPlace.uuid': params.tongPlaceUUID,
      startedAt: { $lte: params.endedAt },
      endedAt: { $gte: params.startedAt },
      deletedAt: { $exists: false },
      kind: {
        $in: [
          FirstRiskAssessmentDocument.getCollectionName(),
          OccasionalRiskAssessmentDocument.getCollectionName(),
          RegularRiskAssessmentDocument.getCollectionName(),
        ],
      },
    };

    const riskAssessmentCount = await this.riskAssessmentModel
      .countDocuments(filter, mongoFindOptions)
      .exec();
    return riskAssessmentCount;
  }

  //추가위험요인 / 조치결과 카운트
  async countRiskFactorsAndResultItem(
    params: CountDocumentsDto,
    session?: ClientSession,
  ): Promise<{
    totalAdditionalRiskFactors: number;
    totalTakeActionResultItems: number;
  }> {
    const mongoFindOptions = { session };
    const countPipeline = [
      {
        $match: {
          'tongPlace.uuid': params.tongPlaceUUID,
          startedAt: { $lte: params.endedAt },
          endedAt: { $gte: params.startedAt },
          kind: OccasionalRiskAssessmentDocument.getCollectionName(),
        },
      },
      {
        $project: {
          _id: 0,
          additionalRiskFactorsCount: {
            $size: { $ifNull: ['$additionalRiskFactors', []] },
          },
          takeActionResultItemsCount: {
            $size: { $ifNull: ['$takeActionResultItems', []] },
          },
        },
      },
      {
        $group: {
          _id: null,
          totalAdditionalRiskFactors: { $sum: '$additionalRiskFactorsCount' },
          totalTakeActionResultItems: { $sum: '$takeActionResultItemsCount' },
        },
      },
    ];
    const result = await this.riskAssessmentModel
      .aggregate(countPipeline, mongoFindOptions)
      .exec();
    return result.length > 0
      ? {
          totalAdditionalRiskFactors: result[0].totalAdditionalRiskFactors,
          totalTakeActionResultItems: result[0].totalTakeActionResultItems,
        }
      : {
          totalAdditionalRiskFactors: 0,
          totalTakeActionResultItems: 0,
        };
  }

  //TBM 문서 count - startedAt이 아닌 workingDay로 조회하기 위함
  async countTBMDocuments(
    params: CountDocumentsDto,
    session?: ClientSession,
  ): Promise<number> {
    const mongoFindOptions = { session };
    const filter = {
      'tongPlace.uuid': params.tongPlaceUUID,
      workingDay: {
        $gte: params.startedAt,
        $lte: params.endedAt,
      },
      deletedAt: { $exists: false },
    };
    return await this.tbmDocumentModel
      .countDocuments(filter, mongoFindOptions)
      .exec();
  }

  async setSettledPropertyToWorkPlanActorDocument(
    paramsDto: UpdateWorkPlanActorSettledDto,
    session?: ClientSession,
  ) {
    const { _id, workPlanDocumentId, isSettled, target } = paramsDto;
    const filter: FilterQuery<WorkPlanForVehicleOperationsDocument> = {
      _id: new Types.ObjectId(workPlanDocumentId),
    };
    const updateQuery: UpdateQuery<WorkPlanForVehicleOperationsDocument> =
      target === 'operator'
        ? {
            $set: {
              'operators.$[actor].isSettled': isSettled,
            },
          }
        : {
            $set: {
              'flaggers.$[actor].isSettled': isSettled,
            },
          };
    const queryOptions: QueryOptions<WorkPlanForVehicleOperationsDocument> = {
      new: true,
      arrayFilters: [{ 'actor._id': _id }],
      session,
    };
    const document = await this.workPlanForVehicleOperationsDocumentModel
      .findOneAndUpdate(filter, updateQuery, queryOptions)
      .exec();
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid workPlanDocumentId`,
      });
    const isSettledDocument = this.isSettledWorkPlanDocument(
      document.operators as Types.DocumentArray<WorkPlanActorDocument>,
      document.flaggers as Types.DocumentArray<WorkPlanActorDocument>,
    );
    document.isSettled = isSettledDocument;
    return await document.save({ session });
  }

  findOneRiskAssessmentMeetingRecordDocument(
    _id: string,
    projection: ProjectionType<RiskAssessmentMeetingRecordDocument> = {},
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    if (!_id)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} findOneRiskAssessmentMeetingRecordDocument _id must be provided`,
      });
    return this.riskAssessmentMeetingRecordDocumentModel.findOne(
      {
        _id,
        kind: RiskAssessmentMeetingRecordDocumentSchema.getCollectionName(),
      },
      projection,
      { session },
    );
  }

  async updateRiskAssessmentMeetingRecordDocument(
    paramsDto: any,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const beforeRiskAssessmentMeetingRecordDocument =
      await this.riskAssessmentMeetingRecordDocumentModel
        .findOne(
          {
            _id: paramsDto._id,
            kind: RiskAssessmentMeetingRecordDocumentSchema.getCollectionName(),
          },
          {},
          { session },
        )
        .exec();
    if (!beforeRiskAssessmentMeetingRecordDocument)
      throw new BadRequestException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} invalid riskAssessmentMeetingRecordDocument`,
      });
    const transformedDto =
      await this.transformToRiskAssessmentMeetingRecordDocument(
        paramsDto,
        true,
      );
    if (!transformedDto.files) transformedDto.files = [];
    const removeFiles = beforeRiskAssessmentMeetingRecordDocument.files.filter(
      (file) => {
        return !transformedDto.files.find((newFile) =>
          newFile._id.equals(file._id),
        );
      },
    );
    if (!transformedDto.attachments) transformedDto.attachments = [];
    const removeAttachments =
      beforeRiskAssessmentMeetingRecordDocument.attachments.filter((file) => {
        return !transformedDto.attachments.find((newFile) =>
          newFile._id.equals(file._id),
        );
      });
    const riskAssessmentMeetingRecordDocument =
      await this.riskAssessmentMeetingRecordDocumentModel
        .findOneAndUpdate(
          {
            _id: paramsDto._id,
            kind: RiskAssessmentMeetingRecordDocumentSchema.getCollectionName(),
          },
          transformedDto,
          { new: true, session },
        )
        .exec();
    if (!riskAssessmentMeetingRecordDocument)
      throw new BadRequestException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} invalid riskAssessmentMeetingRecordDocument`,
      });
    return {
      riskAssessmentMeetingRecordDocument,
      removeFiles,
      removeAttachments,
    };
  }

  private transformWorkplaceSafetyChecklist(
    workplaceSafetyChecklist: Array<CreateWorkSafetyCheckListDto>,
  ) {
    return workplaceSafetyChecklist.map(
      (workPlaceSafetyCheckList: CreateWorkSafetyCheckListDto) => {
        workPlaceSafetyCheckList.initialize(
          this.workSafetyCheckListDocumentModel,
        );
        const workPlaceSafetyCheckListDocument =
          workPlaceSafetyCheckList.getDocument();
        workPlaceSafetyCheckListDocument.items =
          workPlaceSafetyCheckList.items.map(
            (workPlaceSafetyCheckItem: CreateWorkSafetyCheckItemDto) => {
              workPlaceSafetyCheckItem.initialize(
                this.workSafetyCheckItemDocumentModel,
              );
              return workPlaceSafetyCheckItem.getDocument();
            },
          );
        return workPlaceSafetyCheckListDocument;
      },
    );
  }

  private transformPreliminaryResearchItem(
    preliminaryResearchDto: CreatePreliminaryResearchDto,
    uploadFileMap: Map<string, { url: string; name: string }[]>,
    type:
      | 'operatingPathAndMethod'
      | 'preliminaryResearch'
      | 'machineEquipmentSpecifications',
  ) {
    preliminaryResearchDto.initialize(
      this.preliminaryResearchItemDocumentModel,
    );
    const preliminaryResearchDocument = preliminaryResearchDto.getDocument();
    let fileKey: string;
    if (type === 'operatingPathAndMethod')
      fileKey = WorkPlanForVehicleOperationInputFilePrefixKey.operating_path;
    else if (type === 'preliminaryResearch')
      fileKey =
        WorkPlanForVehicleOperationInputFilePrefixKey.preliminary_research;
    else
      fileKey = WorkPlanForVehicleOperationInputFilePrefixKey.machine_equipment;
    const filePrefixKey =
      getCompletionWorkPlanForVehicleOperationInputFilePrefixKey(fileKey, 0);
    if (uploadFileMap.has(filePrefixKey)) {
      const files = uploadFileMap.get(filePrefixKey);
      const fileDocuments = files.map((file) => {
        const createDefaultFileDto = new CreateDefaultFileDto(file);
        createDefaultFileDto.initialize(this.defaultFileDocumentModel);
        return createDefaultFileDto.getDocument();
      });
      if (!isArray(preliminaryResearchDocument.files)) {
        preliminaryResearchDocument.files = [];
      }
      preliminaryResearchDocument.files.push(...fileDocuments);
    }
    if (preliminaryResearchDto.workplaceSafetyCheckList) {
      if (!isArray(preliminaryResearchDocument.workplaceSafetyCheckList)) {
        preliminaryResearchDocument.workplaceSafetyCheckList = [];
      }
      preliminaryResearchDocument.workplaceSafetyCheckList =
        this.transformWorkplaceSafetyChecklist(
          preliminaryResearchDto.workplaceSafetyCheckList,
        );
    }
    return preliminaryResearchDocument;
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

  private createOccasionalRiskLevelConstructionTypeDocument(
    constructionTypeItemDto: CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto,
  ) {
    return new this.occasionalConstructionTypeItemModel({
      majorCategory: this.createOccasionalRiskLevelMajorCategoryDocument(
        constructionTypeItemDto,
      ),
    });
  }

  private createOccasionalRiskFrequencyConstructionTypeDocument(
    constructionTypeItemDto: CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto,
  ) {
    return new this.occasionalConstructionTypeItemModel({
      majorCategory: this.createOccasionalRiskFrequencyMajorCategoryDocument(
        constructionTypeItemDto,
      ),
    });
  }

  private createOccasionalRiskLevelMajorCategoryDocument(
    constructionTypeItemDto: CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto,
  ) {
    return new this.majorRiskCategoryItemModel({
      uuid: constructionTypeItemDto.majorCategory.uuid,
      text: constructionTypeItemDto.majorCategory.text,
      subRiskCategories: this.createOccasionalRiskSubCategoryDocument(
        plainToInstance(
          CreateOccasionalRiskLevelAssessmentMajorCategoryItemDto,
          constructionTypeItemDto.majorCategory,
        ),
      ),
    });
  }

  private createOccasionalRiskFrequencyMajorCategoryDocument(
    constructionTypeItemDto: CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto,
  ) {
    return new this.majorRiskCategoryItemModel({
      uuid: constructionTypeItemDto.majorCategory.uuid,
      text: constructionTypeItemDto.majorCategory.text,
      subRiskCategories: this.createOccasionalRiskSubCategoryDocument(
        plainToInstance(
          CreateOccasionalRiskFrequencyAssessmentMajorCategoryItemDto,
          constructionTypeItemDto.majorCategory,
        ),
      ),
    });
  }

  private createOccasionalRiskSubCategoryDocument(
    majorCategoryItemDto: CreateRiskAssessmentConstructionTypeItemPropertyDto,
  ) {
    if (
      majorCategoryItemDto instanceof
      CreateOccasionalRiskLevelAssessmentMajorCategoryItemDto
    ) {
      return majorCategoryItemDto.subCategories.map((subCategory) => {
        const subCategoryDocument = new this.occasionalSubRiskCategoryItemModel(
          {
            uuid: subCategory.uuid,
            text: subCategory.text,
            riskFactorCategories: subCategory.riskFactorCategories.map(
              this.createOccasionalRiskLevelRiskFactorCategoryDocument,
              this,
            ),
          },
        );
        if (subCategory.takeActionDate) {
          subCategoryDocument.takeActionDate = subCategory.takeActionDate;
          subCategoryDocument.takeActor = new this.takeActorDocumentModel(
            subCategory.takeActor,
          );
          subCategoryDocument.takeActionChecker =
            new this.takeActorDocumentModel(subCategory.takeActionChecker);
        }
        if (subCategory.reviewItems) {
          subCategoryDocument.reviewItems =
            this.createReviewItemDocuments(subCategory);
        }
        return subCategoryDocument;
      }, this);
    } else if (
      majorCategoryItemDto instanceof
      CreateOccasionalRiskFrequencyAssessmentMajorCategoryItemDto
    ) {
      return majorCategoryItemDto.subCategories.map((subCategory) => {
        const subCategoryDocument = new this.occasionalSubRiskCategoryItemModel(
          {
            uuid: subCategory.uuid,
            text: subCategory.text,
            riskFactorCategories: subCategory.riskFactorCategories.map(
              this.createOccasionalRiskFrequencyRiskFactorCategoryDocument,
              this,
            ),
          },
        );
        if (subCategory.takeActionDate) {
          subCategoryDocument.takeActionDate = subCategory.takeActionDate;
          subCategoryDocument.takeActor = new this.takeActorDocumentModel(
            subCategory.takeActor,
          );
          subCategoryDocument.takeActionChecker =
            new this.takeActorDocumentModel(subCategory.takeActionChecker);
        }
        if (subCategory.reviewItems) {
          subCategoryDocument.reviewItems =
            this.createReviewItemDocuments(subCategory);
        }
        return subCategoryDocument;
      }, this);
    } else
      throw new InternalServerErrorException({
        message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} not supported sub category parameter type`,
      });
  }

  private createOccasionalRiskLevelRiskFactorCategoryDocument(
    riskFactor: CreateOccasionalRiskLevelAssessmentRiskFactorCategoryItemDto,
  ) {
    const riskFactorDocument =
      new this.occasionalAssessmentLevelRiskFactorCategoryItemModel({
        uuid: riskFactor.uuid,
        text: riskFactor.text,
        riskLevel: riskFactor.riskLevel,
        counterMeasureCategory: new this.riskCounterMeasureCategoryItemModel({
          uuid: riskFactor.riskCounterMeasureCategory.uuid,
          text: riskFactor.riskCounterMeasureCategory.text,
        }),
      });
    if (riskFactor.isAcceptable) {
      riskFactorDocument.isAcceptable = riskFactor.isAcceptable;
      riskFactorDocument.acceptAssignTeams =
        this.createOccasionalAcceptAssignTeams(riskFactor);
    }
    return riskFactorDocument;
  }

  private createOccasionalRiskFrequencyRiskFactorCategoryDocument(
    riskFactor: CreateOccasionalRiskFrequencyAssessmentRiskFactorCategoryItemDto,
  ) {
    const riskFactorDocument =
      new this.occasionalAssessmentFrequencyRiskFactorCategoryItemModel({
        uuid: riskFactor.uuid,
        text: riskFactor.text,
        riskLevel: new this.riskFrequencyDataModel({
          riskPriority: riskFactor.riskLevel.riskPriority,
          riskFrequency: riskFactor.riskLevel.riskFrequency,
        }),
        postImprovementRating: new this.riskFrequencyDataModel({
          riskPriority: riskFactor.postImprovementRating.riskPriority,
          riskFrequency: riskFactor.postImprovementRating.riskFrequency,
        }),
        counterMeasureCategory: new this.riskCounterMeasureCategoryItemModel({
          uuid: riskFactor.riskCounterMeasureCategory.uuid,
          text: riskFactor.riskCounterMeasureCategory.text,
        }),
      });
    riskFactorDocument.riskLevelGrade = this.calculateRiskLevelGrade(
      riskFactorDocument.riskLevel.riskPriority,
      riskFactorDocument.riskLevel.riskFrequency,
    );
    riskFactorDocument.postImprovementRatingGrade =
      this.calculateRiskLevelGrade(
        riskFactorDocument.postImprovementRating.riskPriority,
        riskFactorDocument.postImprovementRating.riskFrequency,
      );
    if (riskFactor.isAcceptable) {
      riskFactorDocument.isAcceptable = riskFactor.isAcceptable;
      riskFactorDocument.acceptAssignTeams =
        this.createOccasionalAcceptAssignTeams(riskFactor);
    }
    return riskFactorDocument;
  }

  private createOccasionalAcceptAssignTeams(
    riskFactor: CreateOccasionalRiskAssessmentRiskFactorCategoryItemDto,
  ) {
    if (!riskFactor.acceptAssignTeams) return [];
    return riskFactor.acceptAssignTeams.map(
      (acceptAssignTeamDto) =>
        new this.acceptTargetItemDocumentModel(acceptAssignTeamDto),
    );
  }

  private createReviewItemDocuments(
    subCategoryItemDto: CreateOccasionalRiskAssessmentSubCategoryItemDto,
  ) {
    if (!subCategoryItemDto.reviewItems) return [];
    return subCategoryItemDto.reviewItems.map(
      (reviewItem: CreateOccasionalRiskAssessmentReviewItemDto) =>
        new this.reviewItemDocumentModel(reviewItem),
    );
  }

  private createOptionalInformation(
    optionalInformation: CreateOptionalInformationBodyDto,
  ) {
    if (
      !optionalInformation.aChaAccidents &&
      !optionalInformation.circuitAcceptablePoints
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} optional information at least one parameter must exist.`,
      });
    const optionalInformationDocument =
      new this.optionalInformationItemDocumentModel({});
    if (optionalInformation.aChaAccidents) {
      optionalInformationDocument.aChaAccidents =
        optionalInformation.aChaAccidents.map(
          (item) =>
            new this.simpleTextItemDocumentModel({
              authorUUID: item.authorUUID,
              text: item.text,
            }),
        );
    }
    if (optionalInformation.circuitAcceptablePoints) {
      optionalInformationDocument.circuitAcceptablePoints =
        optionalInformation.circuitAcceptablePoints.map(
          (item) =>
            new this.simpleTextItemDocumentModel({
              authorUUID: item.authorUUID,
              text: item.text,
            }),
        );
    }
    return optionalInformationDocument;
  }

  private transformToWorkPlanActorDocuments(
    actors: Array<CreateWorkPlanActorDto>,
    uploadFileMap: Map<string, { url: string; name: string }[]>,
    type: 'operator' | 'flagger',
  ) {
    return actors.map(
      (actorDto: CreateWorkPlanActorDto, workPlanActorIndex: number) => {
        actorDto.initialize(this.workPlanActorDocumentModel);
        const actorDocument = actorDto.getDocument();
        const certificateImageKey =
          getCompletionWorkPlanForVehicleOperationInputFilePrefixKey(
            type === 'operator'
              ? WorkPlanForVehicleOperationInputFilePrefixKey.operator
              : WorkPlanForVehicleOperationInputFilePrefixKey.flagger,
            workPlanActorIndex,
          );
        const certificateCompletionImageKey =
          getCompletionWorkPlanForVehicleOperationInputFilePrefixKey(
            type === 'operator'
              ? WorkPlanForVehicleOperationInputFilePrefixKey.operator_completion
              : WorkPlanForVehicleOperationInputFilePrefixKey.flagger_completion,
            workPlanActorIndex,
          );
        if (uploadFileMap.has(certificateImageKey)) {
          const files = uploadFileMap.get(certificateImageKey);
          const fileDocuments = files.map((file) => {
            const createDefaultFileDto = new CreateDefaultFileDto(file);
            createDefaultFileDto.initialize(this.defaultFileDocumentModel);
            return createDefaultFileDto.getDocument();
          });
          if (!isArray(actorDocument.certificationImages)) {
            actorDocument.certificationImages = [];
          }
          actorDocument.certificationImages.push(...fileDocuments);
        }
        if (uploadFileMap.has(certificateCompletionImageKey)) {
          const files = uploadFileMap.get(certificateCompletionImageKey);
          const fileDocuments = files.map((file) => {
            const createDefaultFileDto = new CreateDefaultFileDto(file);
            createDefaultFileDto.initialize(this.defaultFileDocumentModel);
            return createDefaultFileDto.getDocument();
          });
          if (!isArray(actorDocument.certificateOfCompletionImages)) {
            actorDocument.certificateOfCompletionImages = [];
          }
          actorDocument.certificateOfCompletionImages.push(...fileDocuments);
        }
        return actorDocument;
      },
    );
  }

  private isSettledWorkPlanDocument(
    operators: Types.Array<WorkPlanActorDocument> | undefined,
    flaggers: Types.Array<WorkPlanActorDocument> | undefined,
  ): boolean {
    if (!operators || !operators.length) return false;
    if (!flaggers || !flaggers.length) {
      if (!operators.length) return false;
      return operators.reduce(
        (accumulator, actor) => accumulator && actor.isSettled,
        true,
      );
    }
    return [...operators, ...flaggers].reduce(
      (accumulator, actor) => accumulator && actor.isSettled,
      true,
    );
  }

  private async transformToRiskAssessmentMeetingRecordDocument(
    dto: CreateRiskAssessmentMeetingRecordDocumentDto,
    isUpdate: boolean,
  ) {
    const isErrors = await validate(dto);
    if (isErrors.length) throw new BadRequestException(isErrors);
    const result: Record<any, any> = { ...dto };
    result.kind = RiskAssessmentMeetingRecordDocumentSchema.getCollectionName();
    if (!isUpdate) {
      result.approvalLine = this.createApprovalLineDocument(dto.approvalLine);
    } else {
      result.approvalLine = dto.approvalLine;
    }
    result.authorName = dto.authorName;
    result.jobTitle = dto.jobTitle;
    result.tongPlace = dto.tongPlace;
    result.partnerCompany = dto.partnerCompany;
    result.contractor = dto.contractor;
    result.meetingPlaceName = dto.meetingPlaceName;
    result.description = dto.description;
    result.meetingDay = dto.meetingDay;
    if (result.files) {
      const fileDocuments = result.files.map((file: CreateDefaultFileDto) => {
        const createDefaultFileDto = new CreateDefaultFileDto(file);
        createDefaultFileDto.initialize(this.defaultFileDocumentModel);
        return createDefaultFileDto.getDocument();
      });
      if (!isUpdate) result.files = fileDocuments;
      else {
        if (!isArray(result.files)) {
          result.files = [];
        }
        result.files = fileDocuments;
      }
    }
    if (result.attachments) {
      const attachments = result.attachments.map(
        (attachment: CreateDefaultFileDto) => {
          const createDefaultFileDto = new CreateDefaultFileDto(attachment);
          createDefaultFileDto.initialize(this.defaultFileDocumentModel);
          return createDefaultFileDto.getDocument();
        },
      );
      if (!isUpdate) result.attachments = attachments;
      else {
        if (!isArray(result.attachments)) {
          result.attachments = [];
        }
        result.attachments = attachments;
      }
    }
    if (result.notes) {
      const noteDocuments = result.notes.map((note: CreateNoteItemMongoDto) => {
        const createNoteItemMongoDto = new CreateNoteItemMongoDto(note);
        createNoteItemMongoDto.initialize(this.simpleTextItemDocumentModel);
        return createNoteItemMongoDto.getDocument();
      });
      if (!isUpdate) result.notes = noteDocuments;
      else {
        if (!isArray(result.notes)) {
          result.notes = [];
        }
        result.notes = noteDocuments;
      }
    }
    return result;
  }
}
