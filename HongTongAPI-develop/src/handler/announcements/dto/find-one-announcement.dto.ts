import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsString, IsUUID } from 'class-validator';
import { Types } from 'mongoose';
import { PageNation } from '../../../base/pageNation';

export class FindOneAnnouncementWithCommentsParamsDto {
  @ApiProperty({
    description: `전달사항 소유한 시공사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
  @ApiProperty({
    description: `단건 상세조회 할 전달사항 _id(ObjectID`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  announcementId: Types.ObjectId;
}

export class FindOneAnnouncementWithCommentsByPageNationQueryDto extends PageNation {}

export class FindOneAnnouncementWithCommentsByCursorQueryDto extends OmitType(
  FindOneAnnouncementWithCommentsByPageNationQueryDto,
  ['page'],
) {
  @ApiProperty({
    description: `커서로 사용될 댓글의 _id(ObjectId)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsMongoId()
  commentId?: Types.ObjectId;
}

export class FindOneAnnouncementWithCommentsByPageNationDto extends PageNation {
  @ApiProperty({
    description: `전달사항 소유한 시공사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
  @ApiProperty({
    description: `단건 상세조회 할 전달사항 _id(ObjectID`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  announcementId: Types.ObjectId;
}

export class FindOneAnnouncementWithCommentsByCursorDto extends OmitType(
  FindOneAnnouncementWithCommentsByPageNationDto,
  ['page'],
) {
  @ApiProperty({
    description: `커서로 사용될 댓글의 _id(ObjectId)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsMongoId()
  commentId?: Types.ObjectId;
}
