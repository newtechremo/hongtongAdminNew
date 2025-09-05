import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsMongoId, IsString, IsUUID } from 'class-validator';
import { CreateAnnouncementParamsDto } from './create-announcement.dto';

export class UpdateAnnouncementCommentParamsDto extends CreateAnnouncementParamsDto {
  @ApiProperty({
    description: `수정할 댓글 혹은 대댓글 이 포함된 전달사항의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  announcementId: string;
  @ApiProperty({
    description: `수정할 댓글 혹은 대댓글의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  commentId: string;
}

export class UpdateAnnouncementCommentBodyDto {
  @ApiProperty({
    description: `댓글 내용`,
    required: true,
    nullable: false,
  })
  @IsString()
  text: string;
  @ApiProperty({
    description: `수정할 댓글이 대댓글인지 여부.(true 면 대댓글)`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  isReplyComment: boolean;
}

export class UpdateAnnouncementCommentDto {
  @ApiProperty({
    description: `수정할 댓글의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  commentId: string;
  @ApiProperty({
    description: `수정할 댓글의 작성자 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  authorUUID: string;
  @ApiProperty({
    description: `댓글 내용`,
    required: true,
    nullable: false,
  })
  @IsString()
  text: string;
  @ApiProperty({
    description: `수정할 댓글이 대댓글인지 여부.(true 면 대댓글)`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  protected isReplyComment: boolean;

  constructor(params?: {
    commentId: string;
    authorUUID: string;
    text: string;
  }) {
    if (params) {
      this.commentId = params.commentId;
      this.authorUUID = params.authorUUID;
      this.text = params.text;
    }
    this.isReplyComment = false;
  }
}

export class UpdateAnnouncementReplyCommentDto extends UpdateAnnouncementCommentDto {
  constructor(params?: {
    commentId: string;
    authorUUID: string;
    text: string;
  }) {
    super(params);
    if (params) {
      this.commentId = params.commentId;
      this.authorUUID = params.authorUUID;
      this.text = params.text;
    }
    this.isReplyComment = true;
  }
}
