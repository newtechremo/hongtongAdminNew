import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsUUID } from 'class-validator';
import { DESCRIPTION_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';

export class AddNoteItemParamsDto {
  @ApiProperty({
    description: `비고 추가될 안전교육의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  safetyEducationId: string;
  @ApiProperty({
    description: `비고 추가될 안전교육 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class AddNoteItemDto {
  @ApiProperty({
    description: `비고 추가될 안전교육의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  safetyEducationId: string;
  @ApiProperty({
    description: `비고 작성자 User.uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID()
  authorUUID: string;
  @ApiProperty({
    description: ` 비고 내용. 1자 이상 ${DESCRIPTION_LENGTH_CONSTANT} 까지.`,
    required: true,
    nullable: false,
  })
  text: string;
}
