import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString, IsUUID } from 'class-validator';

export class FileShareOtherFileIntoTongPlaceDto {
  constructor(params?: {
    userUUID: string;
    fileUUID: string;
    tongPlaceUUIDList: string[];
  }) {
    if (params) {
      this.userUUID = params.userUUID;
      this.fileUUID = params.fileUUID;
      this.tongPlaceUUIDList = params.tongPlaceUUIDList;
    }
  }
  @ApiProperty({
    description: `user UUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  userUUID: string;
  @ApiProperty({
    description: `공유할 파일 UUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  fileUUID: string;
  @ApiProperty({
    description: `공유할 현장 UUID 리스트`,
    required: true,
    nullable: false,
  })
  @IsArray()
  tongPlaceUUIDList: string[];
}
