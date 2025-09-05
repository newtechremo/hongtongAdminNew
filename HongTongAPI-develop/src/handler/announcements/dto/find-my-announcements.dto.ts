import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsString } from 'class-validator';
import { Types } from 'mongoose';
import { PageNation } from '../../../base/pageNation';

export class FindMyAnnouncementsByPageNationQueryDto extends PageNation {
  @ApiProperty({
    description: `검색어(제목) 비어있거나 안보내면 전체 검색`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  keyword?: string;
}
export class FindMyAnnouncementsByCursorQueryDto extends OmitType(
  FindMyAnnouncementsByPageNationQueryDto,
  ['page'],
) {
  @ApiProperty({
    description: `커서로 사용될 전달사항의 _id(ObjectId)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsMongoId()
  announcementId?: Types.ObjectId;
}
export class FindMyAnnouncementsByPageNationDto extends FindMyAnnouncementsByPageNationQueryDto {
  @ApiProperty({
    description: `조회될 전달사항 전달받은 대상 유저 uuid`,
    required: false,
    nullable: false,
  })
  ownerUUID: string;
}
export class FindMyAnnouncementsByCursorDto extends FindMyAnnouncementsByCursorQueryDto {
  @ApiProperty({
    description: `조회될 전달사항 전달받은 대상 유저 uuid`,
    required: false,
    nullable: false,
  })
  ownerUUID: string;
}
