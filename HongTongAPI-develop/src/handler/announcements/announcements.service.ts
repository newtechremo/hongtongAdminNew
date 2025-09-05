import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  CreateAnnouncementBodyDto,
  CreateAnnouncementDto,
} from './dto/create-announcement.dto';
import {
  ClientSession,
  FilterQuery,
  Model,
  QueryOptions,
  UpdateQuery,
  UpdateWriteOpResult,
} from 'mongoose';
import {
  AnnouncementDocument,
  AnnouncementSchema,
} from './schemas/announcement.schema';
import {
  AnnouncementCommentDocument,
  AnnouncementCommentSchema,
} from './schemas/announcement-comment.schema';
import {
  AnnouncementRootCommentDocument,
  AnnouncementRootCommentSchema,
} from './schemas/announcement-root-comment.schema';
import {
  AnnouncementReplyCommentDocument,
  AnnouncementReplyCommentSchema,
} from './schemas/announcement-reply-comment.schema';
import { QueryRunner } from 'typeorm';
import {
  CreateAnnouncementCommentBaseDto,
  CreateAnnouncementReplyCommentDto,
} from './dto/create-announcement-root-comment.dto';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  SearchAnnouncementsByCursorDto,
  SearchAnnouncementsByPageNationDto,
} from './dto/find-announcements.dto';
import { GetPageNo, GetTakeNo } from '../../utils/PageNationUtils';
import {
  AnnouncementEachAgencyTargetAudienceType,
  AnnouncementTargetAudienceEnum,
  AnnouncementTargetAudienceType,
  AnnouncementTargetPermission,
} from './enum/announcement-type.enum';
import {
  EachAgencyDocument,
  EachAgencySchema,
} from './schemas/announcement-each-agency.schema';
import {
  FindOneAnnouncementWithCommentsByCursorDto,
  FindOneAnnouncementWithCommentsByPageNationDto,
} from './dto/find-one-announcement.dto';
import { DeleteAnnouncementDto } from './dto/delete-announcement.dto';
import {
  DeleteAnnouncementCommentDto,
  DeleteAnnouncementReplyCommentDto,
} from './dto/delete-announcement-comment.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { instanceToPlain } from 'class-transformer';
import { AddFileToAnnouncementDto } from './dto/add-file-to-announcement.dto';
import { RemoveFileFromAnnouncementDto } from './dto/remove-file-from-announcement.dto';
import {
  UpdateAnnouncementCommentDto,
  UpdateAnnouncementReplyCommentDto,
} from './dto/update-announcement-comment.dto';
import {
  FindAnnouncementReplyCommentByCursorDto,
  FindAnnouncementReplyCommentsByPageNationDto,
} from './dto/find-announcement-reply-comment.dto';
import {
  AddAnnouncementToUserAnnouncementListDto,
  AddAnnouncementToUsersAnnouncementListDto,
  AddContractorAnnouncementToTargetDto,
} from './dto/add-announcement-to-user-announcement-list.dto';
import {
  AnnouncementMyListDocument,
  AnnouncementMyListSchema,
} from './schemas/announcement-my-list.schema';
import {
  DefaultFileDocument,
  DefaultFileSchema,
} from '../files/schemas/default-file.schema';
import {
  FindMyAnnouncementsByCursorDto,
  FindMyAnnouncementsByPageNationDto,
} from './dto/find-my-announcements.dto';
import { OrganizationQuotaEnum } from '../organization-quota/enums/organization-quota.enum';
import {
  FindAttendanceForAddContractorAnnouncementDto,
  FindAttendanceForAddPartnerCompanyAnnouncementDto,
  FindAttendanceForAddTongPlaceAnnouncementDto,
} from '../attendances/dto/find-attendance-for-add-announcement.dto';
import {
  FindContractorPermissionListWithOutRelationDto,
  FindPartnerCompanyPermissionListWithOutRelationDto,
  FindTongPlacePermissionListWithOutRelationDto,
} from '../permissions/dto/find-permission-with-announcement.dto';
import {
  GetAllAnnouncementTargetUserUuidListDto,
  GetTongPlaceAnnouncementTargetUserUuidListDto,
} from './dto/get-all-announcement-target-user-uuid-list.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { getUserUUIDFromHongTongAttendanceEntity } from '../../utils/UUIDUtils';
import { fileNameConverter } from '../../utils/fileNameConverter';

@Injectable()
export class AnnouncementsService {
  constructor(
    @Inject(AnnouncementSchema.getModelInjectName())
    private readonly announcementsModel: Model<AnnouncementDocument>,
    @Inject(EachAgencySchema.getModelInjectName())
    private readonly eachAgencyModel: Model<EachAgencyDocument>,
    @Inject(AnnouncementCommentSchema.getModelInjectName())
    private readonly announcementCommentsModel: Model<AnnouncementCommentDocument>,
    @Inject(AnnouncementRootCommentSchema.getModelInjectName())
    private readonly announcementRootCommentsModel: Model<AnnouncementRootCommentDocument>,
    @Inject(AnnouncementReplyCommentSchema.getModelInjectName())
    private readonly announcementReplyCommentsModel: Model<AnnouncementReplyCommentDocument>,
    @Inject(AnnouncementMyListSchema.getModelInjectName())
    private readonly announcementMyListDocumentModel: Model<AnnouncementMyListDocument>,
    @Inject(DefaultFileSchema.getModelInjectName())
    private readonly defaultFileModel: Model<DefaultFileDocument>,
  ) {}

  async createAnnouncement(
    createAnnouncementDto: CreateAnnouncementDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    if (createAnnouncementDto.eachAgency) {
      const eachAgencyDocument = new this.eachAgencyModel(
        createAnnouncementDto.eachAgency,
      );
      const announcementsDocument = new this.announcementsModel({
        ...createAnnouncementDto,
        eachAgency: eachAgencyDocument,
      });
      await announcementsDocument.save({ session });
      return announcementsDocument;
    }
    const announcementsDocument = new this.announcementsModel(
      createAnnouncementDto,
    );
    await announcementsDocument.save({ session });
    return announcementsDocument;
  }
  async addAnnouncementToTargetUserAnnouncementList(
    paramsDto: AddAnnouncementToUserAnnouncementListDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ): Promise<AnnouncementMyListDocument> {
    const { ownerUUID, announcement } = paramsDto;
    const findOneQuery: FilterQuery<AnnouncementMyListDocument> = {
      ownerUUID,
    };
    const updateQuery: UpdateQuery<AnnouncementMyListDocument> = {
      $addToSet: { announcements: announcement._id },
    };
    const ownerAnnouncementList = await this.announcementMyListDocumentModel
      .findOneAndUpdate(findOneQuery, updateQuery, {
        session,
        new: true,
        setDefaultsOnInsert: true,
        upsert: true,
      })
      .exec();
    if (!ownerAnnouncementList)
      throw new InternalServerErrorException({
        message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} something was wrong`,
      });
    return ownerAnnouncementList;
  }
  async createAnnouncementToTargetUserAnnouncementList(
    paramsDto: { ownerUUID: string },
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ): Promise<AnnouncementMyListDocument> {
    const { ownerUUID } = paramsDto;
    const findOneQuery: FilterQuery<AnnouncementMyListDocument> = {
      ownerUUID,
    };
    const updateQuery: UpdateQuery<AnnouncementMyListDocument> = {};
    const ownerAnnouncementList = await this.announcementMyListDocumentModel
      .findOneAndUpdate(findOneQuery, updateQuery, {
        session,
        new: true,
        setDefaultsOnInsert: true,
        upsert: true,
      })
      .exec();
    if (!ownerAnnouncementList)
      throw new InternalServerErrorException({
        message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} something was wrong`,
      });
    return ownerAnnouncementList;
  }
  async addAnnouncementToTargetUsersAnnouncementList(
    paramsDto: AddAnnouncementToUsersAnnouncementListDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ): Promise<Array<AnnouncementMyListDocument>> {
    const { ownerUUIDList, announcement } = paramsDto;
    const tasks = ownerUUIDList.map((ownerUUID) => {
      const addAnnouncementToUserAnnouncementListDto =
        new AddAnnouncementToUserAnnouncementListDto();
      addAnnouncementToUserAnnouncementListDto.announcement = announcement;
      addAnnouncementToUserAnnouncementListDto.ownerUUID = ownerUUID;
      return this.addAnnouncementToTargetUserAnnouncementList(
        addAnnouncementToUserAnnouncementListDto,
        queryRunner,
        session,
      );
    });
    const AnnouncementMyListDocumentList = await Promise.all(tasks);
    return AnnouncementMyListDocumentList;
  }
  async addAnnouncementToTargetUsersAnnouncementListByUpdate(
    paramsDto: AddAnnouncementToUsersAnnouncementListDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ): Promise<UpdateWriteOpResult> {
    const { ownerUUIDList, announcement } = paramsDto;
    const updateResult = await this.announcementMyListDocumentModel
      .updateMany(
        {
          ownerUUID: {
            $in: ownerUUIDList,
          },
        },
        {
          $addToSet: {
            announcements: announcement._id,
          },
        },
        { session },
      )
      .exec();
    return updateResult;
  }
  async addAnnouncementToTargetWhenAnnouncementTypeIsContractorAnnouncement(
    paramsDto: AddContractorAnnouncementToTargetDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    /**
     * 시공사 및 시공사 소속사들 대상으로 전달사항 전달.
     */
    const { announcement, attendancesService, permissionsService } = paramsDto;
    if (
      announcement.targetAudienceType ===
      AnnouncementTargetAudienceEnum.ALL_TONG_PLACE
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} unsupported announcement`,
      });
    if (
      announcement.targetAudienceType ===
      AnnouncementTargetAudienceEnum.EACH_AGENCY
    ) {
      /**
       * 선택된 대상에 대해서만 전달 목록 생성.
       */
      if (
        announcement.eachAgency.organizationResourceType ===
        OrganizationQuotaEnum.Contractor
      ) {
        /**
         * announcement.eachAgency.targetAudienceType 에 따라 세팅된  announcement.targetPermissions 에 따라서.
         * 시공사 출근 목록 조회 해서 목록 생성.
         */
        const findContractorPermissionListWithOutRelationDto =
          new FindContractorPermissionListWithOutRelationDto();
        findContractorPermissionListWithOutRelationDto.contractorUUID =
          announcement.eachAgency.uuid;
        findContractorPermissionListWithOutRelationDto.roles =
          announcement.targetPermissions;
        const { contractorPermissions } =
          await permissionsService.findContractorPermissionsByContractorUUIDAndRoles(
            findContractorPermissionListWithOutRelationDto,
            queryRunner,
          );
        const findAttendanceForAddContractorAnnouncementDto =
          new FindAttendanceForAddContractorAnnouncementDto({
            contractorUUID: announcement.eachAgency.uuid,
            targetUserUUIDList: contractorPermissions.map((permission) =>
              permission.user.toString(),
            ),
          });
        const targetUserAttendances =
          await attendancesService.findContractorAttendanceForAddAnnouncement(
            findAttendanceForAddContractorAnnouncementDto,
            queryRunner,
          );

        const addAnnouncementToUsersAnnouncementListDto =
          new AddAnnouncementToUsersAnnouncementListDto();
        addAnnouncementToUsersAnnouncementListDto.ownerUUIDList =
          targetUserAttendances.map((attendance) => attendance.user.toString());
        addAnnouncementToUsersAnnouncementListDto.announcement = announcement;
        const deliveryResult =
          await this.addAnnouncementToTargetUsersAnnouncementListByUpdate(
            addAnnouncementToUsersAnnouncementListDto,
            queryRunner,
            session,
          );
        return {
          targetUserUUIDList:
            addAnnouncementToUsersAnnouncementListDto.ownerUUIDList,
          deliveryResult,
        };
      } else if (
        announcement.eachAgency.organizationResourceType ===
        OrganizationQuotaEnum.PartnerCompany
      ) {
        /**
         * announcement.eachAgency.targetAudienceType 에 따라 세팅된  announcement.targetPermissions 에 따라서.
         * 협력사 출근 목록 조회 해서 목록 생성.
         */
        const findPartnerCompanyPermissionListWithOutRelationDto =
          new FindPartnerCompanyPermissionListWithOutRelationDto();
        findPartnerCompanyPermissionListWithOutRelationDto.partnerCompanyUUID =
          announcement.eachAgency.uuid;
        findPartnerCompanyPermissionListWithOutRelationDto.roles =
          announcement.targetPermissions;
        const { partnerCompanyPermissions } =
          await permissionsService.findPartnerCompanyPermissionsByContractorUUIDAndRoles(
            findPartnerCompanyPermissionListWithOutRelationDto,
            queryRunner,
          );
        const findAttendanceForAddPartnerCompanyAnnouncementDto =
          new FindAttendanceForAddPartnerCompanyAnnouncementDto({
            partnerCompanyUUID: announcement.eachAgency.uuid,
            targetUserUUIDList: partnerCompanyPermissions.map((permission) =>
              permission.user.toString(),
            ),
          });
        const targetUserAttendances =
          await attendancesService.findPartnerCompanyAttendanceForAddAnnouncement(
            findAttendanceForAddPartnerCompanyAnnouncementDto,
            queryRunner,
          );
        const addAnnouncementToUsersAnnouncementListDto =
          new AddAnnouncementToUsersAnnouncementListDto();
        addAnnouncementToUsersAnnouncementListDto.ownerUUIDList =
          targetUserAttendances.map((attendance) =>
            getUserUUIDFromHongTongAttendanceEntity(attendance),
          );
        addAnnouncementToUsersAnnouncementListDto.announcement = announcement;
        const deliveryResult =
          await this.addAnnouncementToTargetUsersAnnouncementListByUpdate(
            addAnnouncementToUsersAnnouncementListDto,
            queryRunner,
            session,
          );
        return {
          targetUserUUIDList:
            addAnnouncementToUsersAnnouncementListDto.ownerUUIDList,
          deliveryResult,
        };
      }
      /**
       * announcement.eachAgency.targetAudienceType 에 따라 세팅된  announcement.targetPermissions 에 따라서.
       * 현장 출근 목록 조회 해서 목록 생성.
       */
    } else if (
      announcement.targetAudienceType ===
        AnnouncementTargetAudienceEnum.TONG_PLACE_ALL_MANAGER ||
      announcement.targetAudienceType ===
        AnnouncementTargetAudienceEnum.TONG_PLACE_ALL_MEMBER
    ) {
      /**
       * 시공사의 현장들의 announcement.targetPermissions 에 해당하는 유저들을 대상으로 목록 생성.
       */
      const findTongPlacePermissionListWithOutRelationDto =
        new FindTongPlacePermissionListWithOutRelationDto();
      findTongPlacePermissionListWithOutRelationDto.tongPlaceUUID =
        announcement.tongPlace.uuid;
      findTongPlacePermissionListWithOutRelationDto.roles =
        announcement.targetPermissions;
      const { tongPlacePermissions } =
        await permissionsService.findTongPlacePermissionsByTongPlaceUUIDAndRoles(
          findTongPlacePermissionListWithOutRelationDto,
          queryRunner,
        );
      const findAttendanceForAddTongPlaceAnnouncementDto =
        new FindAttendanceForAddTongPlaceAnnouncementDto({
          tongPlaceUUID: announcement.tongPlace.uuid,
          targetUserUUIDList: tongPlacePermissions.map((permission) =>
            permission.user.toString(),
          ),
        });
      const targetUserAttendances =
        await attendancesService.findTongPlaceAttendanceForAddAnnouncement(
          findAttendanceForAddTongPlaceAnnouncementDto,
          queryRunner,
        );
      const addAnnouncementToUsersAnnouncementListDto =
        new AddAnnouncementToUsersAnnouncementListDto();
      addAnnouncementToUsersAnnouncementListDto.ownerUUIDList =
        targetUserAttendances.map((attendance) =>
          getUserUUIDFromHongTongAttendanceEntity(attendance),
        );
      addAnnouncementToUsersAnnouncementListDto.announcement = announcement;
      const deliveryResult =
        await this.addAnnouncementToTargetUsersAnnouncementListByUpdate(
          addAnnouncementToUsersAnnouncementListDto,
          queryRunner,
          session,
        );
      return {
        targetUserUUIDList:
          addAnnouncementToUsersAnnouncementListDto.ownerUUIDList,
        deliveryResult,
      };
    }
    /**
     * MYAgency 는 기능 구현에서 제외됨.
     *  announcement.targetPermissions 에 해당하는 유저들을 대상으로 목록 생성.
     */
    const findContractorPermissionListWithOutRelationDto =
      new FindContractorPermissionListWithOutRelationDto();
    findContractorPermissionListWithOutRelationDto.contractorUUID =
      announcement.contractor.uuid;
    findContractorPermissionListWithOutRelationDto.roles =
      announcement.targetPermissions;
    const { contractorPermissions } =
      await permissionsService.findContractorPermissionsByContractorUUIDAndRoles(
        findContractorPermissionListWithOutRelationDto,
        queryRunner,
      );
    const findAttendanceForAddContractorAnnouncementDto =
      new FindAttendanceForAddContractorAnnouncementDto({
        contractorUUID: announcement.contractor.uuid,
        targetUserUUIDList: contractorPermissions.map((permission) =>
          permission.user.toString(),
        ),
      });
    const targetUserAttendances =
      await attendancesService.findContractorAttendanceForAddAnnouncement(
        findAttendanceForAddContractorAnnouncementDto,
        queryRunner,
      );

    const addAnnouncementToUsersAnnouncementListDto =
      new AddAnnouncementToUsersAnnouncementListDto();
    addAnnouncementToUsersAnnouncementListDto.ownerUUIDList =
      targetUserAttendances.map((attendance) => attendance.user.toString());

    addAnnouncementToUsersAnnouncementListDto.announcement = announcement;
    const deliveryResult =
      await this.addAnnouncementToTargetUsersAnnouncementListByUpdate(
        addAnnouncementToUsersAnnouncementListDto,
        queryRunner,
        session,
      );
    return {
      targetUserUUIDList:
        addAnnouncementToUsersAnnouncementListDto.ownerUUIDList,
      deliveryResult,
    };
  }

  async updateAnnouncement(
    paramsDto: UpdateAnnouncementDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const announcement = await this.announcementsModel
      .findOne({ _id: paramsDto.announcementId }, {}, { session })
      .exec();
    const plainParams = instanceToPlain(paramsDto);
    delete plainParams._id;
    if (!announcement)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid announcement id`,
      });
    Object.entries(plainParams).forEach(([key, value]) => {
      if (key === 'eachAgency') return;
      announcement[key] = value;
    });
    if (
      paramsDto.targetAudienceType ===
        AnnouncementTargetAudienceEnum.EACH_AGENCY &&
      !paramsDto.eachAgencyParam
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} must be provided eachAgency parameter when targetAudienceType is ${AnnouncementTargetAudienceEnum.EACH_AGENCY}`,
      });
    if (paramsDto.eachAgencyParam) {
      if (
        announcement.targetAudienceType !==
          AnnouncementTargetAudienceEnum.EACH_AGENCY &&
        paramsDto.targetAudienceType !==
          AnnouncementTargetAudienceEnum.EACH_AGENCY
      )
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} can't set eachAgency to announcement what targetAudienceType is ${AnnouncementTargetAudienceEnum.EACH_AGENCY}`,
        });
      const eachAgencyDocument = new this.eachAgencyModel(
        paramsDto.eachAgencyParam,
      );
      announcement.eachAgency = eachAgencyDocument;
      await announcement.save({ session });
      return announcement;
    }
    await announcement.save({ session });
    return announcement;
  }

  async addCommentToAnnouncement(
    addCommentToAnnouncementDto: CreateAnnouncementCommentBaseDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ): Promise<
    AnnouncementRootCommentDocument | AnnouncementReplyCommentDocument
  > {
    const announcementsDocument = await this.announcementsModel
      .findOne(
        {
          _id: addCommentToAnnouncementDto.announcement,
        },
        {},
        { session },
      )
      .exec();
    if (!announcementsDocument)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist announcement`,
      });
    if (
      addCommentToAnnouncementDto instanceof CreateAnnouncementReplyCommentDto
    ) {
      const rootComment = await this.announcementRootCommentsModel
        .findOne(
          { _id: addCommentToAnnouncementDto.rootComment },
          {},
          { session },
        )
        .exec();
      if (!rootComment)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist rootComment`,
        });
      const commentDocument = new this.announcementReplyCommentsModel(
        addCommentToAnnouncementDto,
      );
      await commentDocument.save({ session });
      rootComment.replies.push(commentDocument);
      await rootComment.save({ session });
      return commentDocument;
    }
    const commentDocument = new this.announcementRootCommentsModel(
      addCommentToAnnouncementDto,
    );
    await commentDocument.save({ session });
    announcementsDocument.comments.push(commentDocument);
    await announcementsDocument.save({ session });
    return commentDocument;
  }

  async searchAnnouncementsByPageNation(
    paramsDto: SearchAnnouncementsByPageNationDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const {
      contractorUUID,
      tongPlaceUUID,
      keyword,
      page,
      count,
      announcementType,
    } = paramsDto;

    const limit = GetTakeNo(count);
    const skip = GetPageNo(page) * limit;
    const regExp = new RegExp(`${keyword}`, 'i');
    let filterQuery: FilterQuery<AnnouncementDocument>;
    if (tongPlaceUUID) {
      filterQuery = this.getSearchFilterWIthTongPlaceUUID(
        announcementType,
        contractorUUID,
        tongPlaceUUID,
        regExp,
      );
    } else {
      filterQuery = this.getSearchFilterWithOutTongPlaceUUID(
        announcementType,
        contractorUUID,
        regExp,
      );
    }
    const [announcements, totalCount] = await Promise.all([
      this.announcementsModel
        .find(filterQuery, {}, { session })
        .sort({ _id: 'desc' })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.announcementsModel.countDocuments(filterQuery, { session }).exec(),
    ]);
    return {
      announcements,
      totalCount,
    };
  }

  async searchAnnouncementsByCursor(
    paramsDto: SearchAnnouncementsByCursorDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const {
      contractorUUID,
      tongPlaceUUID,
      keyword,
      cursor,
      count,
      announcementType,
    } = paramsDto;

    const limit = GetTakeNo(count);
    const regExp = new RegExp(`${keyword}`, 'i');
    let filterQuery: FilterQuery<AnnouncementDocument>;
    if (cursor) {
      if (tongPlaceUUID) {
        filterQuery = this.getSearchFilterWithTongPlaceUUIDByCursor(
          announcementType,
          contractorUUID,
          tongPlaceUUID,
          regExp,
          cursor,
        );
      } else {
        filterQuery = this.getSearchFilterWithOutTongPlaceUUIDByCursor(
          announcementType,
          contractorUUID,
          regExp,
          cursor,
        );
      }
    } else {
      const pageNationDto = new SearchAnnouncementsByPageNationDto();
      pageNationDto.contractorUUID = contractorUUID;
      if (tongPlaceUUID) pageNationDto.tongPlaceUUID = tongPlaceUUID;
      pageNationDto.keyword = keyword;
      pageNationDto.count = count;
      pageNationDto.page = 1;
      if (announcementType) pageNationDto.announcementType = announcementType;
      return await this.searchAnnouncementsByPageNation(
        pageNationDto,
        queryRunner,
        session,
      );
    }
    const [announcements, totalCount] = await Promise.all([
      this.announcementsModel
        .find(filterQuery, {}, { session })
        .sort({ _id: 'desc' })
        .limit(limit)
        .exec(),
      this.announcementsModel.countDocuments(filterQuery, { session }).exec(),
    ]);
    return {
      announcements,
      totalCount,
    };
  }

  async findOneForDetailWithCommentsByPageNation(
    paramsDto: FindOneAnnouncementWithCommentsByPageNationDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    /**
     * 댓글 페이지네이션 크기만큼 루트 댓글 조회해서 병합하고 리턴하도록 한다.
     * 대댓글은 별도 메서드 작성.
     */
    const { contractorUUID, announcementId, page, count } = paramsDto;
    const filterQuery: FilterQuery<AnnouncementRootCommentDocument> = {
      'contractor.uuid': contractorUUID,
      announcement: announcementId,
    };
    const limit = GetTakeNo(count);
    const skip = GetPageNo(page) * limit;
    const sort = { _id: 'desc' };
    const [announcement, comments, totalCount] = await Promise.all([
      this.announcementsModel.findOne(
        { _id: announcementId, deletedAt: { $exists: false } },
        {},
        { session },
      ),
      this.announcementRootCommentsModel
        .find(filterQuery, {}, { session })
        .sort({ _id: 'desc' })
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'replies',
          options: {
            sort,
            limit,
          },
        })
        .exec(),
      this.announcementRootCommentsModel
        .countDocuments(filterQuery, { session })
        .exec(),
    ]);
    if (!announcement)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid announcement id`,
      });
    const plainAnnouncement = announcement.toJSON();
    plainAnnouncement.comments = comments as AnnouncementCommentDocument[];
    return { announcement: plainAnnouncement, totalCount };
  }

  async findOneForDetailWithCommentsByCursor(
    paramsDto: FindOneAnnouncementWithCommentsByCursorDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    /**
     * 댓글 페이지네이션 크기만큼 루트 댓글 조회해서 병합하고 리턴하도록 한다.
     * 대댓글은 별도 메서드 작성.
     */
    const { contractorUUID, announcementId, commentId, count } = paramsDto;
    const filterQuery: FilterQuery<AnnouncementRootCommentDocument> = commentId
      ? {
          _id: {
            $lt: commentId,
          },
          'contractor.uuid': contractorUUID,
          announcement: announcementId,
        }
      : {
          'contractor.uuid': contractorUUID,
          announcement: announcementId,
        };
    const limit = GetTakeNo(count);
    const sort = { _id: 'desc' };
    const [announcement, comments, totalCount] = await Promise.all([
      this.announcementsModel.findOne(
        { _id: announcementId, deletedAt: { $exists: false } },
        {},
        { session },
      ),
      this.announcementRootCommentsModel
        .find(filterQuery, {}, { session })
        .sort({ _id: 'desc' })
        .limit(limit)
        .populate({
          path: 'replies',
          options: {
            sort,
            limit,
          },
        })
        .exec(),
      this.announcementRootCommentsModel
        .countDocuments(filterQuery, { session })
        .exec(),
    ]);
    if (!announcement)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid announcement id`,
      });
    const plainAnnouncement = announcement.toJSON();
    plainAnnouncement.comments = comments as AnnouncementCommentDocument[];
    return { announcement: plainAnnouncement, totalCount };
  }

  async findReplyCommentsWithRootCommentIdByPageNation(
    paramsDto: FindAnnouncementReplyCommentsByPageNationDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const { contractorUUID, commentId, page, count } = paramsDto;
    const filterQuery: FilterQuery<AnnouncementReplyCommentDocument> = {
      'contractor.uuid': contractorUUID,
      rootComment: commentId,
    };
    const limit = GetTakeNo(count);
    const skip = GetPageNo(page) * limit;
    const [replies, totalCount] = await Promise.all([
      this.announcementReplyCommentsModel
        .find(filterQuery, {}, { session })
        .sort({ _id: 'desc' })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.announcementReplyCommentsModel
        .countDocuments(filterQuery, { session })
        .exec(),
    ]);
    return { replies, totalCount };
  }

  async findReplyCommentsWithRootCommentIdByCursor(
    paramsDto: FindAnnouncementReplyCommentByCursorDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const { contractorUUID, commentId, replyCommentId, count } = paramsDto;
    const filterQuery: FilterQuery<AnnouncementReplyCommentDocument> =
      replyCommentId
        ? {
            _id: {
              $lt: replyCommentId,
            },
            'contractor.uuid': contractorUUID,
            rootComment: commentId,
          }
        : {
            'contractor.uuid': contractorUUID,
            rootComment: commentId,
          };
    const limit = GetTakeNo(count);
    const [replies, totalCount] = await Promise.all([
      this.announcementReplyCommentsModel
        .find(filterQuery, {}, { session })
        .sort({ _id: 'desc' })
        .limit(limit)
        .exec(),
      this.announcementReplyCommentsModel
        .countDocuments(filterQuery, { session })
        .exec(),
    ]);
    return { replies, totalCount };
  }

  async softDeleteById(
    paramsDto: DeleteAnnouncementDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const announcement = await this.announcementsModel
      .findOne(
        { _id: paramsDto.announcementId, deletedAt: { $exists: false } },
        {},
        { session },
      )
      .exec();
    if (!announcement)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} announcement not exist.`,
      });
    if (announcement.authorUUID !== paramsDto.authorUUID)
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} not author`,
      });
    announcement.deletedAt = new Date();
    await announcement.save({ session });
    return announcement;
  }

  async softDeleteRootComment(
    paramsDto: DeleteAnnouncementCommentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const rootComment = await this.announcementRootCommentsModel
      .findOne(
        {
          _id: paramsDto.commentId,
          announcement: paramsDto.announcementId,
          deletedAt: { $exists: false },
        },
        {},
        { session },
      )
      .exec();
    if (!rootComment)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} comment not exist.`,
      });
    if (rootComment.authorUUID !== paramsDto.authorUUID)
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} not author`,
      });
    rootComment.deletedAt = new Date();
    await rootComment.save({ session });
    return rootComment;
  }

  async softDeleteReplyComment(
    paramsDto: DeleteAnnouncementReplyCommentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const replyComment = await this.announcementReplyCommentsModel
      .findOne(
        {
          _id: paramsDto.replyCommentId,
          rootComment: paramsDto.commentId,
          announcement: paramsDto.announcementId,
          deletedAt: { $exists: false },
        },
        {},
        { session },
      )
      .exec();
    if (!replyComment)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} replyComment not exist.`,
      });
    if (replyComment.authorUUID !== paramsDto.authorUUID)
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} not author`,
      });
    replyComment.deletedAt = new Date();
    await replyComment.save({ session });
    return replyComment;
  }

  async addFilesToAnnouncement(
    paramsDto: AddFileToAnnouncementDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const announcement = await this.announcementsModel
      .findOne({ _id: paramsDto.announcementId }, {}, { session })
      .exec();
    if (!announcement)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} announcement not exist.`,
      });
    if (paramsDto.files) announcement.files.push(...paramsDto.files);
    if (paramsDto.images) announcement.images.push(...paramsDto.images);
    await announcement.save({ session });
    return announcement;
  }

  async removeFilesToAnnouncement(
    paramsDto: RemoveFileFromAnnouncementDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const announcement = await this.announcementsModel
      .findOne({ _id: paramsDto.announcementId }, {}, { session })
      .exec();
    if (!announcement)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} announcement not exist.`,
      });
    const targetFiles = [];
    if (paramsDto.files) {
      targetFiles.push(
        ...paramsDto.files.map((id) => announcement.files.id(id)),
      );
    }
    if (paramsDto.images) {
      targetFiles.push(
        ...paramsDto.images.map((id) => announcement.images.id(id)),
      );
    }
    targetFiles.map((file) => file.deleteOne({ session }));
    announcement.markModified('files');
    announcement.markModified('images');
    await announcement.save({ session });
    return announcement;
  }

  async updateComment(
    paramsDto: UpdateAnnouncementCommentDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ): Promise<AnnouncementCommentDocument> {
    const queryOptions: QueryOptions = { session, new: true };
    if (paramsDto instanceof UpdateAnnouncementReplyCommentDto) {
      const filterQuery: FilterQuery<AnnouncementReplyCommentDocument> = {
        _id: paramsDto.commentId,
        authorUUID: paramsDto.authorUUID,
      };
      const updateQuery: UpdateQuery<AnnouncementReplyCommentDocument> = {
        text: paramsDto.text,
      };
      const replyComment = await this.announcementReplyCommentsModel
        .findOneAndUpdate(filterQuery, updateQuery, queryOptions)
        .exec();
      if (!replyComment)
        throw new BadRequestException({
          message: `${BadRequestException} invalid commentId, authorUUID`,
        });
      return replyComment;
    }
    const filterQuery: FilterQuery<AnnouncementRootCommentDocument> = {
      _id: paramsDto.commentId,
      authorUUID: paramsDto.authorUUID,
    };
    const updateQuery: UpdateQuery<AnnouncementRootCommentDocument> = {
      text: paramsDto.text,
    };
    const rootComment = await this.announcementRootCommentsModel
      .findOneAndUpdate(filterQuery, updateQuery, queryOptions)
      .exec();
    if (!rootComment)
      throw new BadRequestException({
        message: `${BadRequestException} invalid commentId, authorUUID`,
      });
    return rootComment;
  }

  async getMyAnnouncementsByCursor(
    paramsDto: FindMyAnnouncementsByCursorDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const { count, announcementId, ownerUUID, keyword } = paramsDto;
    const filterQuery: FilterQuery<AnnouncementMyListDocument> = {
      ownerUUID,
    };
    const regExp = new RegExp(`${keyword ? keyword : ''}`, 'i');
    const limit = GetTakeNo(count);
    const [announcementMyListDocument, announcementMyListDocumentForCount] =
      await Promise.all([
        this.announcementMyListDocumentModel
          .findOne(filterQuery, {}, { session })
          .populate({
            path: 'announcements',
            match: announcementId
              ? {
                  _id: { $lt: announcementId },
                  deletedAt: { $exists: false },
                  $or: [
                    {
                      title: {
                        $regex: regExp,
                      },
                    },
                    {
                      description: {
                        $regex: regExp,
                      },
                    },
                    {
                      authorName: {
                        $regex: regExp,
                      },
                    },
                  ],
                }
              : {
                  deletedAt: { $exists: false },
                  $or: [
                    {
                      title: {
                        $regex: regExp,
                      },
                    },
                    {
                      description: {
                        $regex: regExp,
                      },
                    },
                    {
                      authorName: {
                        $regex: regExp,
                      },
                    },
                  ],
                },
            options: {
              sort: { _id: 'desc' },
              perDocumentLimit: limit,
            },
          })
          .exec(),
        this.announcementMyListDocumentModel
          .findOne(
            filterQuery,
            { _id: true, ownerUUID: true, announcements: true },
            { session },
          )
          .populate({
            path: 'announcements',
            match: announcementId
              ? {
                  _id: { $lt: announcementId },
                  deletedAt: { $exists: false },
                  $or: [
                    {
                      title: {
                        $regex: regExp,
                      },
                    },
                    {
                      description: {
                        $regex: regExp,
                      },
                    },
                    {
                      authorName: {
                        $regex: regExp,
                      },
                    },
                  ],
                }
              : {
                  deletedAt: { $exists: false },
                  $or: [
                    {
                      title: {
                        $regex: regExp,
                      },
                    },
                    {
                      description: {
                        $regex: regExp,
                      },
                    },
                    {
                      authorName: {
                        $regex: regExp,
                      },
                    },
                  ],
                },
            select: {
              _id: true,
              title: true,
              description: true,
              authorName: true,
              deletedAt: true,
            },
            options: {
              sort: { _id: 'desc' },
            },
          })
          .exec(),
      ]);
    if (!announcementMyListDocument)
      return {
        announcements: [],
        totalCount: 0,
      };
    return {
      announcements: announcementMyListDocument.announcements,
      totalCount: announcementMyListDocumentForCount.announcements.length,
    };
  }
  async getMyAnnouncementsByPageNation(
    paramsDto: FindMyAnnouncementsByPageNationDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ) {
    const { page, count, ownerUUID, keyword } = paramsDto;
    const filterQuery: FilterQuery<AnnouncementMyListDocument> = {
      ownerUUID,
    };
    const regExp = new RegExp(`${keyword ? keyword : ''}`, 'i');
    const limit = GetTakeNo(count);
    const skip = GetPageNo(page) * limit;
    const [announcementMyListDocument, announcementMyListDocumentForCount] =
      await Promise.all([
        this.announcementMyListDocumentModel
          .findOne(filterQuery, {}, { session })
          .populate({
            path: 'announcements',
            match: {
              deletedAt: { $exists: false },
              $or: [
                {
                  title: {
                    $regex: regExp,
                  },
                },
                {
                  description: {
                    $regex: regExp,
                  },
                },
                {
                  authorName: {
                    $regex: regExp,
                  },
                },
              ],
            },
            options: {
              sort: { _id: 'desc' },
              skip,
              perDocumentLimit: limit,
            },
          })
          .exec(),
        this.announcementMyListDocumentModel
          .findOne(
            filterQuery,
            { _id: true, ownerUUID: true, announcements: true },
            { session },
          )
          .populate({
            path: 'announcements',
            match: {
              deletedAt: { $exists: false },
              $or: [
                {
                  title: {
                    $regex: regExp,
                  },
                },
                {
                  description: {
                    $regex: regExp,
                  },
                },
                {
                  authorName: {
                    $regex: regExp,
                  },
                },
              ],
            },
            select: {
              _id: true,
              title: true,
              description: true,
              authorName: true,
              deletedAt: true,
            },
          })
          .exec(),
      ]);
    if (!announcementMyListDocument)
      return {
        announcements: [],
        totalCount: 0,
      };
    return {
      announcements: announcementMyListDocument.announcements,
      totalCount: announcementMyListDocumentForCount.announcements.length,
    };
  }
  async getTongPlaceAnnouncementTargetUserUUIDListByTongPlaceUUID(
    params: GetTongPlaceAnnouncementTargetUserUuidListDto,
    queryRunner?: QueryRunner,
  ) {
    const { tongPlaceUUID, attendancesService, permissionsService } = params;

    const findTongPlacePermissionListWithOutRelationDto =
      new FindTongPlacePermissionListWithOutRelationDto();
    findTongPlacePermissionListWithOutRelationDto.tongPlaceUUID = tongPlaceUUID;
    findTongPlacePermissionListWithOutRelationDto.roles = [
      USER_TYPE.OWNER,
      USER_TYPE.CO_OWNER,
      USER_TYPE.MANAGER,
      USER_TYPE.COMMON_MEMBER,
      USER_TYPE.VIEWER,
    ];
    const { tongPlacePermissions } =
      await permissionsService.findTongPlacePermissionsByTongPlaceUUIDAndRoles(
        findTongPlacePermissionListWithOutRelationDto,
        queryRunner,
      );
    const findAttendanceForAddTongPlaceAnnouncementDto =
      new FindAttendanceForAddTongPlaceAnnouncementDto({
        tongPlaceUUID: tongPlaceUUID,
        targetUserUUIDList: tongPlacePermissions.map((permission) =>
          permission.user.toString(),
        ),
      });
    const targetUserAttendances =
      await attendancesService.findTongPlaceAttendanceForAddAnnouncement(
        findAttendanceForAddTongPlaceAnnouncementDto,
        queryRunner,
      );
    return {
      targetUserUUIDList: Array.from(
        new Set(
          targetUserAttendances.map((attendance) => attendance.user.toString()),
        ),
      ),
      deliveryResult: null,
    };
  }
  async getAllAnnouncementTargetUserUUIDListByContractorUUID(
    params: GetAllAnnouncementTargetUserUuidListDto,
    queryRunner?: QueryRunner,
  ) {
    const { contractorUUID, attendancesService } = params;
    const targetUserAttendances =
      await attendancesService.findTongPlaceAttendanceForALLAnnouncement(
        contractorUUID,
        queryRunner,
      );
    return {
      targetUserUUIDList: Array.from(
        new Set(
          targetUserAttendances.map((attendance) => attendance.user.toString()),
        ),
      ),
      deliveryResult: null,
    };
  }

  isRootComment(
    comment: AnnouncementCommentDocument,
  ): comment is AnnouncementRootCommentDocument {
    return comment.kind === AnnouncementRootCommentSchema.getCollectionName();
  }

  isReplyComment(
    comment: AnnouncementCommentDocument,
  ): comment is AnnouncementReplyCommentDocument {
    return comment.kind === AnnouncementReplyCommentSchema.getCollectionName();
  }

  isTargetAudienceEachAgency(
    body: CreateAnnouncementBodyDto | UpdateAnnouncementDto,
  ): boolean {
    if (
      body.targetAudienceType &&
      body.targetAudienceType === AnnouncementTargetAudienceEnum.EACH_AGENCY
    ) {
      return this.isValidEachAgencyParams(body);
    }
    return false;
  }

  isValidEachAgencyParams(
    body: CreateAnnouncementBodyDto | UpdateAnnouncementDto,
  ): boolean {
    if (!body.eachAgencyParam)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} eachAgencyParam must be provided when target audience is Each Agency`,
      });
    return true;
  }

  getTargetPermissions(targetAudienceType?: AnnouncementTargetAudienceType) {
    switch (targetAudienceType) {
      case 'EACH_AGENCY':
        throw new InternalServerErrorException({
          message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} Don't use this method when targetAudienceType is EACH_AGENCY. Instead, use the getEachAgencyTargetPermissions method. `,
        });
      case 'TONG_PLACE_ALL_MANAGER':
        return AnnouncementTargetPermission.allManager;
      case 'ALL_TONG_PLACE':
      case 'TONG_PLACE_ALL_MEMBER':
      default:
        return AnnouncementTargetPermission.allMember;
    }
  }

  getEachAgencyTargetPermissions(
    targetAudienceType?: AnnouncementEachAgencyTargetAudienceType,
  ) {
    switch (targetAudienceType) {
      case 'ALL':
        return AnnouncementTargetPermission.allMember;
      case 'ALL_MANAGER':
        return AnnouncementTargetPermission.allManager;
      case 'COMMON_MEMBER':
        return AnnouncementTargetPermission.commonMember;
      default:
        return AnnouncementTargetPermission.allMember;
    }
  }
  createDefaultFileDocument(file: Express.Multer.File, url: string) {
    const name = fileNameConverter(file);
    const defaultFileDocument = new this.defaultFileModel({
      name,
      url,
    });
    return defaultFileDocument;
  }

  private getSearchFilterWithOutTongPlaceUUIDByCursor(
    announcementType,
    contractorUUID,
    regExp: RegExp,
    cursor: string,
  ) {
    const defaultFilterQuery: FilterQuery<AnnouncementDocument> = {
      $or: [
        {
          'contractor.uuid': contractorUUID,
          title: {
            $regex: regExp,
          },
          _id: {
            $lt: cursor,
          },
          deletedAt: { $exists: false },
        },
        {
          'contractor.uuid': contractorUUID,
          description: {
            $regex: regExp,
          },
          _id: {
            $lt: cursor,
          },
          deletedAt: { $exists: false },
        },
      ],
    };
    if (announcementType) {
      return this.addFilterPropertyToSearchAnnouncementFilterQuery(
        defaultFilterQuery,
        announcementType,
      );
    }
    return defaultFilterQuery;
  }

  private getSearchFilterWithTongPlaceUUIDByCursor(
    announcementType,
    contractorUUID,
    tongPlaceUUID,
    regExp: RegExp,
    cursor: string,
  ) {
    const defaultFilterQuery: FilterQuery<AnnouncementDocument> = {
      $or: [
        {
          'contractor.uuid': contractorUUID,
          'tongPlace.uuid': tongPlaceUUID,
          title: {
            $regex: regExp,
          },
          _id: {
            $lt: cursor,
          },
          deletedAt: { $exists: false },
        },
        {
          'contractor.uuid': contractorUUID,
          'tongPlace.uuid': tongPlaceUUID,
          description: {
            $regex: regExp,
          },
          _id: {
            $lt: cursor,
          },
          deletedAt: { $exists: false },
        },
      ],
    };
    if (announcementType) {
      return this.addFilterPropertyToSearchAnnouncementFilterQuery(
        defaultFilterQuery,
        announcementType,
      );
    }
    return defaultFilterQuery;
  }

  private getSearchFilterWithOutTongPlaceUUID(
    announcementType:
      | 'TONG_PLACE_ANNOUNCEMENT'
      | 'CONTRACTOR_ANNOUNCEMENT'
      | 'HEAD_QUARTERS_ANNOUNCEMENT',
    contractorUUID: string,
    regExp: RegExp,
  ) {
    const defaultFilterQuery: FilterQuery<AnnouncementDocument> = {
      $or: [
        {
          'contractor.uuid': contractorUUID,
          title: {
            $regex: regExp,
          },
          deletedAt: { $exists: false },
        },
        {
          'contractor.uuid': contractorUUID,
          description: {
            $regex: regExp,
          },
          deletedAt: { $exists: false },
        },
      ],
    };
    if (announcementType) {
      return this.addFilterPropertyToSearchAnnouncementFilterQuery(
        defaultFilterQuery,
        announcementType,
      );
    }
    return defaultFilterQuery;
  }

  private getSearchFilterWIthTongPlaceUUID(
    announcementType:
      | 'TONG_PLACE_ANNOUNCEMENT'
      | 'CONTRACTOR_ANNOUNCEMENT'
      | 'HEAD_QUARTERS_ANNOUNCEMENT',
    contractorUUID: string,
    tongPlaceUUID: string,
    regExp: RegExp,
  ) {
    const defaultFilterQuery: FilterQuery<AnnouncementDocument> = {
      $or: [
        {
          'contractor.uuid': contractorUUID,
          'tongPlace.uuid': tongPlaceUUID,
          title: {
            $regex: regExp,
          },
          deletedAt: { $exists: false },
        },
        {
          'contractor.uuid': contractorUUID,
          'tongPlace.uuid': tongPlaceUUID,
          description: {
            $regex: regExp,
          },
          deletedAt: { $exists: false },
        },
      ],
    };
    if (announcementType) {
      return this.addFilterPropertyToSearchAnnouncementFilterQuery(
        defaultFilterQuery,
        announcementType,
      );
    }
    return defaultFilterQuery;
  }

  private addFilterPropertyToSearchAnnouncementFilterQuery(
    query: FilterQuery<AnnouncementDocument>,
    announcementType:
      | 'TONG_PLACE_ANNOUNCEMENT'
      | 'CONTRACTOR_ANNOUNCEMENT'
      | 'HEAD_QUARTERS_ANNOUNCEMENT',
  ): FilterQuery<AnnouncementDocument> {
    query['$or'] = query['$or'].map((queryItem) => {
      queryItem.announcementType = announcementType;
      return queryItem;
    });
    return query;
  }
}
