import { PageNation } from '../../../base/pageNation';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsString, IsUUID } from 'class-validator';
import { Types } from 'mongoose';
import { FindOneAnnouncementWithCommentsByPageNationQueryDto } from './find-one-announcement.dto';

export class FindAnnouncementReplyCommentsParamsDto {
  @ApiProperty({
    description: `전달사항 소유한 시공사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
  @ApiProperty({
    description: `대댓글 리스트 조회할 댓글 _id(ObjectID)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  announcementId: Types.ObjectId;
  @ApiProperty({
    description: `대댓글 리스트 조회할 댓글 _id(ObjectID)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  commentId: Types.ObjectId;
}

export class FindAnnouncementReplyCommentsByPageNationQueryDto extends PageNation {}

export class FindAnnouncementReplyCommentsByCursorQueryDto extends OmitType(
  FindOneAnnouncementWithCommentsByPageNationQueryDto,
  ['page'],
) {
  @ApiProperty({
    description: `커서로 사용될 대댓글의 _id(ObjectId)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsMongoId()
  replyCommentId?: Types.ObjectId;
}

export class FindAnnouncementReplyCommentsByPageNationDto extends PageNation {
  @ApiProperty({
    description: `전달사항 소유한 시공사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
  @ApiProperty({
    description: `대댓글 리스트 조회할 댓글 _id(ObjectID`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  commentId: Types.ObjectId;
}

export class FindAnnouncementReplyCommentByCursorDto extends OmitType(
  FindAnnouncementReplyCommentsByPageNationDto,
  ['page'],
) {
  @ApiProperty({
    description: `커서로 사용될 대댓글의 _id(ObjectId)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsMongoId()
  replyCommentId?: Types.ObjectId;
}
