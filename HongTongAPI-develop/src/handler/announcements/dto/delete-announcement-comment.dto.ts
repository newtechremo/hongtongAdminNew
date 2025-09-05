import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsUUID } from 'class-validator';
import { Types } from 'mongoose';

export class DeleteAnnouncementCommentParamsDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: `삭제될 댓글의 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  commentId: Types.ObjectId | string;
  @ApiProperty({
    description: `삭제될 댓글이 달려있는 전달사항(Announcement._id) _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  announcementId: Types.ObjectId | string;
}

export class DeleteAnnouncementReplyCommentParamsDto extends DeleteAnnouncementCommentParamsDto {
  @ApiProperty({
    description: `삭제될 대댓글의 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  replyCommentId: Types.ObjectId | string;
}

export class DeleteAnnouncementCommentDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: `삭제될 댓글의 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  commentId: Types.ObjectId | string;
  @ApiProperty({
    description: `삭제될 댓글이 달려있는 전달사항(Announcement._id) _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  announcementId: Types.ObjectId | string;
  @ApiProperty({
    description: `삭제될 대상(댓글, 대댓글)의 작성자 user.uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  authorUUID: string;
}

export class DeleteAnnouncementReplyCommentDto extends DeleteAnnouncementCommentDto {
  @ApiProperty({
    description: `삭제될 대댓글의 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  replyCommentId: Types.ObjectId | string;
}
