import { ApiProperty } from '@nestjs/swagger';
import { ContractorDocument } from '../../contractors/schemas/contractor.schema';
import { TongPlaceDocument } from '../../tong-places/schemas/tongPlace.schema';
import { Types } from 'mongoose';
import {
  IsMongoId,
  IsOptional,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ANNOUNCEMENT_COMMENT_TEXT_LENGTH } from '../../../constants/MongoConstraintConstants';
import { PartnerCompanyDocument } from '../../partner-companies/schemas/partner-company.schema';

export class CreateAnnouncementCommentParamsDto {
  @ApiProperty({
    description: `시공사 Document`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: `현장 Document`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: `댓글달린 안전교육 ObjectId`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  announcement: Types.ObjectId;
  @ApiProperty({
    description: `대댓글 달릴 댓글 _id(ObjectId) 대댓글 생성 하는 경우에만 세팅한다. `,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsMongoId()
  rootComment?: Types.ObjectId;
}

export class CreateAnnouncementCommentBodyDto {
  @ApiProperty({
    description: `협력사 페이지 혹은 협력사 유저로서 작성할 때 해당 협력사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID()
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `댓글 텍스트 내용. ${ANNOUNCEMENT_COMMENT_TEXT_LENGTH} 자 제한`,
    required: true,
    nullable: false,
  })
  @MinLength(0)
  @MaxLength(ANNOUNCEMENT_COMMENT_TEXT_LENGTH)
  text: string;
}

export class CreateAnnouncementCommentBaseDto {
  @ApiProperty({
    description: `시공사 Document`,
    required: true,
    nullable: false,
  })
  contractor: ContractorDocument;
  @ApiProperty({
    description: `협력사 Document`,
    required: false,
    nullable: false,
  })
  partnerCompany?: PartnerCompanyDocument;
  @ApiProperty({
    description: `현장 Document`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceDocument;
  @ApiProperty({
    description: `댓글달린 안전교육 ObjectId`,
    required: true,
    nullable: false,
  })
  announcement: Types.ObjectId;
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

  constructor(params?: {
    contractor: ContractorDocument;
    partnerCompany?: PartnerCompanyDocument;
    tongPlace: TongPlaceDocument;
    announcement: Types.ObjectId;
    authorName: string;
    authorUUID: string;
    jobTitle: string;
    text: string;
  }) {
    if (params) {
      this.contractor = params.contractor;
      if (params.partnerCompany) this.partnerCompany = params.partnerCompany;
      this.tongPlace = params.tongPlace;
      this.announcement = params.announcement;
      this.authorName = params.authorName;
      this.authorUUID = params.authorUUID;
      this.jobTitle = params.jobTitle;
      this.text = params.text;
    }
  }
}

export class CreateAnnouncementRootCommentDto extends CreateAnnouncementCommentBaseDto {}

export class CreateAnnouncementReplyCommentDto extends CreateAnnouncementRootCommentDto {
  @ApiProperty({
    description: `답글 달릴 원 댓글 ObjectId`,
    required: true,
    nullable: false,
  })
  rootComment: Types.ObjectId;

  constructor(params?: {
    contractor: ContractorDocument;
    partnerCompany?: PartnerCompanyDocument;
    tongPlace: TongPlaceDocument;
    announcement: Types.ObjectId;
    authorName: string;
    authorUUID: string;
    jobTitle: string;
    text: string;
    rootComment: Types.ObjectId;
  }) {
    super(params);
    if (params) this.rootComment = params.rootComment;
  }
}
