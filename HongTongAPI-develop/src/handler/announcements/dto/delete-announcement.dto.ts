import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsString, IsUUID } from 'class-validator';

export class DeleteAnnouncementParamsDto {
  @ApiProperty({
    description: `시공사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `삭제할 전달사항의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  announcementId: string;
}

export class DeleteAnnouncementDto {
  @ApiProperty({
    description: `시공사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
  @ApiProperty({
    description: `작성자 user.uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  authorUUID: string;
  @ApiProperty({
    description: `삭제할 전달사항의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  announcementId: string;
}
