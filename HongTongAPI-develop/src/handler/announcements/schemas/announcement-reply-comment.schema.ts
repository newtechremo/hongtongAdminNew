import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { ContractorDocument } from '../../contractors/schemas/contractor.schema';
import { TongPlaceDocument } from '../../tong-places/schemas/tongPlace.schema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema, Types } from 'mongoose';
import { AnnouncementCommentSchema } from './announcement-comment.schema';
import {
  AnnouncementRootCommentDocument,
  AnnouncementRootCommentSchema,
} from './announcement-root-comment.schema';
import { AnnouncementDocument } from './announcement.schema';
import { ANNOUNCEMENT_COMMENT_TEXT_LENGTH } from '../../../constants/MongoConstraintConstants';
import { PartnerCompanyDocument } from '../../partner-companies/schemas/partner-company.schema';

export type AnnouncementReplyCommentDocument = HydratedDocument<
  AnnouncementCommentSchema & AnnouncementReplyCommentSchema
>;

export class AnnouncementReplyCommentSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `대댓글이 달린 댓글 ObjectId 혹은 댓글 Document`,
    required: true,
    nullable: false,
  })
  rootComment: Types.ObjectId & AnnouncementRootCommentDocument;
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
    AnnouncementReplyCommentSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: AnnouncementReplyCommentSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        rootComment: {
          type: Schema.Types.ObjectId,
          required: true,
          ref: AnnouncementRootCommentSchema.getCollectionName(),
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
