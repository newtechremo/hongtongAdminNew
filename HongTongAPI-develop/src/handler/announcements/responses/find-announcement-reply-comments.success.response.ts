import { ApiProperty } from '@nestjs/swagger';
import { CreateAnnouncementReplyCommentBaseResponse } from './create-announcement-comment.success.response';

export class FindAnnouncementReplyCommentsByPageNationSuccessResponse {
  @ApiProperty({
    description: `페이지네이션된 대댓글 리스트.`,
    required: true,
    nullable: false,
    type: () => [CreateAnnouncementReplyCommentBaseResponse],
  })
  replies: CreateAnnouncementReplyCommentBaseResponse[];
  @ApiProperty({
    description: `해당 댓글의 대댓글 총 갯수`,
    required: true,
    nullable: false,
  })
  totalCount: number;
}

export class FindAnnouncementReplyCommentsByCursorSuccessResponse {
  @ApiProperty({
    description: `커서로 페이지네이션된 대댓글 리스트.`,
    required: true,
    nullable: false,
    type: () => [CreateAnnouncementReplyCommentBaseResponse],
  })
  replies: CreateAnnouncementReplyCommentBaseResponse[];
  @ApiProperty({
    description: `해당 댓글의 커서 이후 대댓글 총 갯수`,
    required: true,
    nullable: false,
  })
  totalCount: number;
}
