import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsUUID } from 'class-validator';

export class DeleteNoteItemParamsDto {
  @ApiProperty({
    description: `비고 삭제될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  safetyEducationId: string;
  @ApiProperty({
    description: `비고 삭제될 안전교육 소유한 현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: `비고 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  noteId: string;
}

export class DeleteNoteItemDto {
  @ApiProperty({
    description: `비고 제거될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  safetyEducationId: string;
  @ApiProperty({
    description: `비고 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  noteId: string;

  constructor(params?: { safetyEducationId: string; noteId: string }) {
    if (params) {
      this.safetyEducationId = params.safetyEducationId;
      this.noteId = params.noteId;
    }
  }
}
