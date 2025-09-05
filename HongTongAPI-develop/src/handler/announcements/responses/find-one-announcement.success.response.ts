import { ApiProperty, OmitType } from '@nestjs/swagger';
import { CreateAnnouncementSuccessResponse } from './create-announcement.success.response';
import { PopulatedAnnouncementRootCommentBaseResponse } from './create-announcement-comment.success.response';

export class FindOneAnnouncementSuccessBaseResponse extends OmitType(
  CreateAnnouncementSuccessResponse,
  ['comments'],
) {
  @ApiProperty({
    description: `해당 전달사항의 페이지네이션된 댓글 리스트.`,
    required: true,
    nullable: false,
    type: () => [PopulatedAnnouncementRootCommentBaseResponse],
  })
  comments: PopulatedAnnouncementRootCommentBaseResponse[];
}

export class FindOneAnnouncementWithCommentsByPageNationSuccessResponse {
  @ApiProperty({
    description: `페이지네이션된 댓글 포함할 전달사항.`,
    required: true,
    nullable: false,
    type: () => FindOneAnnouncementSuccessBaseResponse,
  })
  announcement: FindOneAnnouncementSuccessBaseResponse;
  @ApiProperty({
    description: `해당 전달사항의 댓글 총 갯수(대댓은 미포함)`,
    required: true,
    nullable: false,
  })
  totalCount: number;
}
