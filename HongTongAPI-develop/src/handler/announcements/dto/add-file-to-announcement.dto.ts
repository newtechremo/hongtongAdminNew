import {
  CreateAnnouncementBodyDto,
  CreateAnnouncementParamsDto,
} from './create-announcement.dto';
import { ApiProperty, PickType } from '@nestjs/swagger';
import { IsMongoId, IsUUID } from 'class-validator';
import { Types } from 'mongoose';
import {
  ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH,
  ANNOUNCEMENT_IMAGES_LIST_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { DefaultFileDocument } from '../../files/schemas/default-file.schema';

export class AddFileToAnnouncementParamsDto extends CreateAnnouncementParamsDto {
  @ApiProperty({
    description: `파일 업로드 추가할 전달사항 _id(ObjectID`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  announcementId: Types.ObjectId;
}

export class AddFileToAnnouncementBodyDto extends PickType(
  CreateAnnouncementBodyDto,
  ['files', 'images'],
) {}

export class AddFileToAnnouncementDto {
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: `파일 업로드 추가할 전달사항 _id(ObjectID`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  announcementId: Types.ObjectId;
  @ApiProperty({
    description: `전달사항 첨부 이미지 url 리스트. ${ANNOUNCEMENT_IMAGES_LIST_LENGTH} 개 제한`,
    required: false,
    nullable: false,
  })
  images?: DefaultFileDocument[];
  @ApiProperty({
    description: `전달사항 첨부 파일 url 리스트. ${ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH} 개 제한`,
    required: false,
    nullable: false,
  })
  files?: DefaultFileDocument[];
}
