import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import {
  ContractorDocument,
  ContractorSchema,
} from '../../contractors/schemas/contractor.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../../tong-places/schemas/tongPlace.schema';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema, Types } from 'mongoose';
import { AnnouncementRootCommentSchema } from './announcement-root-comment.schema';
import { AnnouncementReplyCommentSchema } from './announcement-reply-comment.schema';
import {
  AnnouncementDocument,
  AnnouncementSchema,
} from './announcement.schema';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import { ANNOUNCEMENT_COMMENT_TEXT_LENGTH } from '../../../constants/MongoConstraintConstants';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../../partner-companies/schemas/partner-company.schema';

export type AnnouncementCommentDocument =
  HydratedDocument<AnnouncementCommentSchema>;
export const AnnouncementCommentDiscriminators = [
  AnnouncementRootCommentSchema,
  AnnouncementReplyCommentSchema,
];
const announcementCommentKindList = Object.freeze(
  Object.fromEntries(
    AnnouncementCommentDiscriminators.map((sub) => [
      sub.getCollectionName(),
      sub.getCollectionName(),
    ]),
  ),
);
export type AnnouncementCommentDocumentKindType =
  keyof typeof announcementCommentKindList;

export class AnnouncementCommentSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `시공사 MongoDb Document`,
    required: true,
    nullable: false,
  })
  contractor: ContractorDocument;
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
    description: `댓글달린 안전교육 ObjectId(Populate 된것은 안전교육 Document)`,
    required: true,
    nullable: false,
  })
  announcement: Types.ObjectId & AnnouncementDocument;
  @ApiProperty({
    description: `작성자 user.uuid`,
    required: true,
    nullable: false,
  })
  authorUUID: string;
  @ApiProperty({
    description: `댓글 종류.(댓글,대댓글)`,
    required: true,
    nullable: false,
  })
  kind: AnnouncementCommentDocumentKindType;
  @ApiProperty({
    description: `작성자 이름`,
    required: true,
    nullable: false,
  })
  authorName: string;
  @ApiProperty({
    description: `작성자 직책직종`,
    required: true,
    nullable: false,
  })
  jobTitle: string;
  @ApiProperty({
    description: `댓글 텍스트 내용. ${ANNOUNCEMENT_COMMENT_TEXT_LENGTH} 자 제한`,
    required: true,
    nullable: false,
  })
  text: string;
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
  static getCollectionName = () =>
    AnnouncementCommentSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: AnnouncementCommentSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      discriminatorKey: 'kind',
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        contractor: {
          type: ContractorSchema.getSchema().schema,
          required: true,
        },
        partnerCompany: {
          type: PartnerCompanySchema.getSchema().schema,
          required: false,
        },
        tongPlace: {
          type: TongPlaceSchema.getSchema().schema,
          required: true,
        },
        announcement: {
          type: Schema.Types.ObjectId,
          ref: AnnouncementSchema.getCollectionName(),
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
        text: {
          type: String,
          required: true,
          default: '',
          maxLength: ANNOUNCEMENT_COMMENT_TEXT_LENGTH,
        },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    return {
      schema,
      options,
      discriminators: AnnouncementCommentDiscriminators,
    };
  };
}
