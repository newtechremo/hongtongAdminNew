import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsUUID } from 'class-validator';

export class DeleteTbmNoteParamsDto {
  @ApiProperty({
    description: `비고 삭제될 TBM 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
  @ApiProperty({
    description: `제거될 비고의 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  noteId: string;
}

export class DeleteContractorTBMNoteItemParamsDto extends DeleteTbmNoteParamsDto {
  @ApiProperty({
    description: `비고 추가될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class DeletePartnerCompanyTBMNoteItemParamsDto extends DeleteTbmNoteParamsDto {
  @ApiProperty({
    description: `비고 추가될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class DeleteTongPlaceTBMNoteItemParamsDto extends DeleteTbmNoteParamsDto {
  @ApiProperty({
    description: `비고 추가될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class DeleteTbmNoteDto {
  @ApiProperty({
    description: `비고 추가될 TBM 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
  @ApiProperty({
    description: `비고 작성자(User) uuid`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  noteId: string;

  constructor(params?: { documentId: string; noteId: string }) {
    if (params) {
      this.documentId = params.documentId;
      this.noteId = params.noteId;
    }
  }
}
