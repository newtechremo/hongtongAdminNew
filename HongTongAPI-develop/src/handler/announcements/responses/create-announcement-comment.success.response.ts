import { MongoDBModelBaseResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import { AnnouncementCommentDocumentKindType } from '../schemas/announcement-comment.schema';
import { CreateAnnouncementBaseResponse } from './create-announcement.success.response';
import {
  ContractorDocumentBaseResponse,
  TongPlaceDocumentBaseResponse,
} from '../../documents/responses/create-first-assessment-document.success.response';
import {
  ANNOUNCEMENT_COMMENT_TEXT_LENGTH,
  ANNOUNCEMENT_REPLIES_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';

export class CreateAnnouncementCommentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `시공사 MongoDb Document`,
    required: true,
    nullable: false,
    type: () => ContractorDocumentBaseResponse,
  })
  contractor: ContractorDocumentBaseResponse;
  @ApiProperty({
    description: `현장 MongoDb Document`,
    required: true,
    nullable: false,
    type: () => TongPlaceDocumentBaseResponse,
  })
  tongPlace: TongPlaceDocumentBaseResponse;
  @ApiProperty({
    description: `댓글달린 안전교육 ObjectId(Populate 된것은 안전교육 Document)`,
    required: true,
    nullable: false,
  })
  announcement: string;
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
    description: `작성자 User.UUID`,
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
}

export class PopulatedAnnouncementCommentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `시공사 MongoDb Document`,
    required: true,
    nullable: false,
    type: () => ContractorDocumentBaseResponse,
  })
  contractor: ContractorDocumentBaseResponse;
  @ApiProperty({
    description: `현장 MongoDb Document`,
    required: true,
    nullable: false,
    type: () => TongPlaceDocumentBaseResponse,
  })
  tongPlace: TongPlaceDocumentBaseResponse;
  @ApiProperty({
    description: `댓글달린 안전교육 ObjectId(Populate 된것은 안전교육 Document)`,
    required: true,
    nullable: false,
    type: () => CreateAnnouncementBaseResponse,
  })
  announcement: CreateAnnouncementBaseResponse;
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
}

export class CreateAnnouncementRootCommentBaseResponse extends CreateAnnouncementCommentBaseResponse {
  @ApiProperty({
    description: `작성자 대댓글 ObjectId 리스트 혹은 대댓글 Document 리스트.최대 ${ANNOUNCEMENT_REPLIES_MAX_LENGTH} 개`,
    required: true,
    nullable: false,
  })
  replies: string[];
}

export class PopulatedAnnouncementRootCommentBaseResponse extends PopulatedAnnouncementCommentBaseResponse {
  @ApiProperty({
    description: `작성자 대댓글 ObjectId 리스트 혹은 대댓글 Document 리스트.최대 ${ANNOUNCEMENT_REPLIES_MAX_LENGTH} 개`,
    required: true,
    nullable: false,
    type: () => [CreateAnnouncementReplyCommentBaseResponse],
  })
  replies: CreateAnnouncementReplyCommentBaseResponse[];
}

export class CreateAnnouncementReplyCommentBaseResponse extends CreateAnnouncementCommentBaseResponse {
  @ApiProperty({
    description: `대댓글이 달린 댓글 ObjectId 혹은 댓글 Document`,
    required: true,
    nullable: false,
  })
  rootComment: string;
}

export class PopulatedAnnouncementReplyCommentBaseResponse extends PopulatedAnnouncementCommentBaseResponse {
  @ApiProperty({
    description: `대댓글이 달린 댓글 ObjectId 혹은 댓글 Document`,
    required: true,
    nullable: false,
    type: () => CreateAnnouncementRootCommentBaseResponse,
  })
  rootComment: CreateAnnouncementRootCommentBaseResponse;
}
