import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { ContractorDocument } from '../../contractors/schemas/contractor.schema';
import { TongPlaceDocument } from '../../tong-places/schemas/tongPlace.schema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema, Types } from 'mongoose';
import {
  AnnouncementReplyCommentDocument,
  AnnouncementReplyCommentSchema,
} from './announcement-reply-comment.schema';
import { AnnouncementCommentSchema } from './announcement-comment.schema';
import { AnnouncementDocument } from './announcement.schema';
import { arrayMinMaxLengthValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import {
  ANNOUNCEMENT_COMMENT_TEXT_LENGTH,
  ANNOUNCEMENT_REPLIES_MAX_LENGTH,
  ANNOUNCEMENT_REPLIES_MIN_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { PartnerCompanyDocument } from '../../partner-companies/schemas/partner-company.schema';

export type AnnouncementRootCommentDocument = HydratedDocument<
  AnnouncementCommentSchema & AnnouncementRootCommentSchema
>;

export class AnnouncementRootCommentSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `시공사 Mongodb Document`,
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
    description: `현장 Mongodb Document`,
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
    description: `댓글 종류.(댓글,대댓글)`,
    required: true,
    nullable: false,
  })
  kind: string;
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
    description: `댓글 텍스트 내용. ${ANNOUNCEMENT_COMMENT_TEXT_LENGTH} 자 제한`,
    required: true,
    nullable: false,
  })
  text: string;
  @ApiProperty({
    description: `작성자 대댓글 ObjectId 리스트 혹은 대댓글 Document 리스트`,
    required: true,
    nullable: false,
  })
  replies: Types.ObjectId[] & AnnouncementReplyCommentDocument[];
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
    AnnouncementRootCommentSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: AnnouncementRootCommentSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        replies: {
          type: [Schema.Types.ObjectId],
          required: true,
          ref: AnnouncementReplyCommentSchema.getCollectionName(),
          validate: arrayMinMaxLengthValidator(
            ANNOUNCEMENT_REPLIES_MIN_LENGTH,
            ANNOUNCEMENT_REPLIES_MAX_LENGTH,
          ),
        },
      },
      options,
    );
    return {
      schema,
      options,
    };
  };
}
