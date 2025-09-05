import { ApiProperty, OmitType } from '@nestjs/swagger';
import { CreateAnnouncementSuccessResponse } from './create-announcement.success.response';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class SearchAnnouncementsByPageNationSuccessResponse {
  @ApiProperty({
    description: `검색 조건에 맞는 전달사항 리스트.`,
    required: true,
    nullable: false,
    type: () => [CreateAnnouncementSuccessResponse],
  })
  announcements: CreateAnnouncementSuccessResponse[];
  @ApiProperty({
    description: `검색 조건에 맞는 데이터 전체 갯수.`,
    required: true,
    nullable: false,
  })
  totalCount: number;
}

export class SearchAnnouncementsByCursorSuccessResponse extends OmitType(
  SearchAnnouncementsByPageNationSuccessResponse,
  ['totalCount'],
) {
  @ApiProperty({
    description: `검색 조건에 맞는 데이터 전체 갯수.(커서 검색은 첫 페이지 이후 커서 추가해서 검색시 계속해서 데이터 갯수가 달라짐.)${lineBreakFromMD}
    커서 검색 이후 추가되었거나 하는 데이터들이 계속 생성될 수 있으며 검색 조건이 계속 달라지는 것으로${lineBreakFromMD}
    totalCount 는 커서 이후 데이터가 어느정도 남았다정도의 의미만가진다.(페이지 표시X)${lineBreakFromMD}
    즉 스크롤 해서 더보기등의 조건으로 사용되면 안되며 커서기반 검색에서는 응답 데이터(리스트) 의 길이를 가지고 판단해야한다.`,
    required: true,
    nullable: false,
  })
  totalCount: number;
}
