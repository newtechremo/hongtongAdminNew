import {
  AddFileToAnnouncementDto,
  AddFileToAnnouncementParamsDto,
} from './add-file-to-announcement.dto';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import {
  ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH,
  ANNOUNCEMENT_IMAGES_LIST_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { IsMongoId } from 'class-validator';
import { Types } from 'mongoose';

export class RemoveFileFromAnnouncementParamsDto extends AddFileToAnnouncementParamsDto {}

export class RemoveFileFromAnnouncementQueryDto {
  @ApiProperty({
    description: `전달사항 첨부 이미지 _id 리스트. ${ANNOUNCEMENT_IMAGES_LIST_LENGTH} 개 제한`,
    required: false,
    nullable: false,
  })
  @IsMongoId({ each: true })
  images?: string[];
  @ApiProperty({
    description: `전달사항 첨부 파일 _id 리스트. ${ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH} 개 제한`,
    required: false,
    nullable: false,
  })
  @IsMongoId({ each: true })
  files?: string[];
}

export class RemoveFileFromAnnouncementDto extends OmitType(
  AddFileToAnnouncementDto,
  ['announcementId', 'files', 'images'],
) {
  @ApiProperty({
    description: `전달사항 첨부 이미지 _id 리스트. ${ANNOUNCEMENT_IMAGES_LIST_LENGTH} 개 제한`,
    required: false,
    nullable: false,
  })
  images?: string[];
  @ApiProperty({
    description: `전달사항 첨부 파일 _id 리스트. ${ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH} 개 제한`,
    required: false,
    nullable: false,
  })
  files?: string[];
  @ApiProperty({
    description: `파일 업로드 삭제할 전달사항 _id(ObjectID`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  announcementId: Types.ObjectId;
}
