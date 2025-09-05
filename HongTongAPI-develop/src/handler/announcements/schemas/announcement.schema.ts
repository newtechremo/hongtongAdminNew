import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema, Types } from 'mongoose';
import {
  ContractorDocument,
  ContractorSchema,
} from '../../contractors/schemas/contractor.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../../tong-places/schemas/tongPlace.schema';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import {
  arrayMinMaxLengthValidator,
  uuidValidator,
} from '../../../mongo-database/utils/validators/schema-property-validators';
import {
  ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH,
  ANNOUNCEMENT_DESCRIPTION_LENGTH,
  ANNOUNCEMENT_IMAGES_LIST_LENGTH,
  ANNOUNCEMENT_TITLE_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { AnnouncementCommentSchema } from './announcement-comment.schema';
import { AnnouncementRootCommentDocument } from './announcement-root-comment.schema';
import {
  AnnouncementTargetAudienceEnum,
  AnnouncementTargetAudienceSwaggerEnum,
  AnnouncementTargetAudienceType,
  AnnouncementType,
  AnnouncementTypeEnum,
  AnnouncementTypeSwaggerEnum,
} from '../enum/announcement-type.enum';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  EachAgencyDocument,
  EachAgencySchema,
} from './announcement-each-agency.schema';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../../partner-companies/schemas/partner-company.schema';
import {
  DefaultFileDocument,
  DefaultFileSchema,
} from '../../files/schemas/default-file.schema';

export type AnnouncementDocument = HydratedDocument<AnnouncementSchema>;

export class AnnouncementSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `시공사 MongoDb Document`,
    required: false,
    nullable: false,
  })
  contractor?: ContractorDocument;
  @ApiProperty({
    description: `협력사 MongoDb Document`,
    required: false,
    nullable: false,
  })
  partnerCompany?: PartnerCompanyDocument;
  @ApiProperty({
    description: `현장 MongoDb Document`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceDocument;
  @ApiProperty({
    description: `작성자 이름`,
    required: true,
    nullable: false,
  })
  authorName: string;
  @ApiProperty({
    description: `작성자 user.uuid`,
    required: true,
    nullable: false,
  })
  authorUUID: string;
  @ApiProperty({
    description: `작성자 직책직종`,
    required: true,
    nullable: false,
  })
  jobTitle: string;
  @ApiProperty({
    description: `전달사항 전달대상 종류가 업체별(${AnnouncementTargetAudienceEnum.EACH_AGENCY}) 일 때 세팅되는 속성.
    이속성이 세팅되어있고 종류가 업체별이면 이 속성에 정의되어있는 대상에게 전달한다.`,
    required: false,
    nullable: false,
  })
  eachAgency?: EachAgencyDocument;
  @ApiProperty({
    description: `전달사항 전달 대상 권한. 빈 Array 이면 전체 전달.`,
    required: true,
    nullable: false,
  })
  targetPermissions: USER_TYPE[];
  @ApiProperty({
    description: `전달사항 공개 여부. true 면 공개.`,
    required: true,
    nullable: false,
  })
  isPublic: boolean;
  @ApiProperty({
    description: `전달사항 종류${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(AnnouncementTypeSwaggerEnum),
    ])}
        
    announcementType 에 따라${lineBreakFromMD}
    ${
      AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT
    } 는 기본 전달사항${lineBreakFromMD}
    ${
      AnnouncementTypeEnum.TONG_PLACE_ANNOUNCEMENT
    } 는 현장 전달사항(현장 별 전달사항 리스트 상단 고정되는 전달사항)${lineBreakFromMD}
    ${
      AnnouncementTypeEnum.HEAD_QUARTERS_ANNOUNCEMENT
    } 는 본사 전달사항 이다.${lineBreakFromMD}`,
    required: true,
    nullable: false,
    default: AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT,
    enum: AnnouncementTypeEnum,
  })
  announcementType: AnnouncementType;
  @ApiProperty({
    description: `전달사항 전달대상 종류${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(AnnouncementTargetAudienceSwaggerEnum),
    ])}`,
    required: false,
    nullable: false,
    enum: AnnouncementTargetAudienceEnum,
  })
  targetAudienceType?: AnnouncementTargetAudienceType;
  @ApiProperty({
    description: `전달사항 제목 ${ANNOUNCEMENT_TITLE_LENGTH} 자 제한.`,
    required: true,
    nullable: false,
  })
  title: string;
  @ApiProperty({
    description: `전달사항 텍스트 내용. ${ANNOUNCEMENT_DESCRIPTION_LENGTH} 자 제한`,
    required: true,
    nullable: false,
  })
  description: string;
  @ApiProperty({
    description: `전달사항 전달 대상 권한. 빈 Array 이면 전체 전달.`,
    required: true,
    nullable: false,
  })
  comments:
    | (Schema.Types.ObjectId[] & AnnouncementRootCommentDocument[])
    | any[];
  @ApiProperty({
    description: `전달사항 첨부 이미지 url 리스트. ${ANNOUNCEMENT_IMAGES_LIST_LENGTH} 개 제한`,
    required: true,
    nullable: false,
  })
  images: Types.DocumentArray<DefaultFileDocument>;
  @ApiProperty({
    description: `전달사항 첨부 파일 url 리스트. ${ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH} 개 제한`,
    required: true,
    nullable: false,
  })
  files: Types.DocumentArray<DefaultFileDocument>;
  @ApiProperty({
    description: `생성일`,
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: `수정일`,
    required: true,
    nullable: false,
  })
  updatedAt: Date;
  @ApiProperty({
    description: `삭제일`,
    required: false,
    nullable: false,
  })
  deletedAt?: Date;

  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () => AnnouncementSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: AnnouncementSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        contractor: {
          type: ContractorSchema.getSchema().schema,
          required: false,
        },
        partnerCompany: {
          type: PartnerCompanySchema.getSchema().schema,
          required: false,
        },
        tongPlace: {
          type: TongPlaceSchema.getSchema().schema,
          required: true,
        },
        authorName: {
          type: String,
          required: true,
          default: '',
          maxLength: NAME_LENGTH_CONSTANT,
        },
        authorUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        jobTitle: {
          type: String,
          required: false,
          default: '',
          maxLength: NAME_LENGTH_CONSTANT,
        },
        eachAgency: {
          type: EachAgencySchema.getSchema().schema,
          required: false,
        },
        targetPermissions: {
          type: [String],
          required: true,
          default: [],
          enum: USER_TYPE,
        },
        isPublic: {
          type: Boolean,
          required: true,
          default: false,
        },
        announcementType: {
          type: String,
          required: true,
          enum: AnnouncementTypeEnum,
          default: AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT,
        },
        targetAudienceType: {
          type: String,
          required: false,
          enum: AnnouncementTargetAudienceEnum,
        },
        title: {
          type: String,
          required: true,
          default: '',
          maxLength: ANNOUNCEMENT_TITLE_LENGTH,
        },
        description: {
          type: String,
          required: true,
          default: '',
          maxLength: ANNOUNCEMENT_DESCRIPTION_LENGTH,
        },
        comments: {
          type: [Schema.Types.ObjectId],
          required: true,
          default: [],
          ref: AnnouncementCommentSchema.getCollectionName(),
        },
        images: {
          type: [DefaultFileSchema.getSchema().schema],
          required: false,
          default: [],
          validate: arrayMinMaxLengthValidator(
            0,
            ANNOUNCEMENT_IMAGES_LIST_LENGTH,
          ),
        },
        files: {
          type: [DefaultFileSchema.getSchema().schema],
          required: false,
          default: [],
          validate: arrayMinMaxLengthValidator(
            0,
            ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH,
          ),
        },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    return { schema, options };
  };
}
