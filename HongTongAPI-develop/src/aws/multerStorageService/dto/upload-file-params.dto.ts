import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class UploadFileParamsDto {
  @ApiProperty({
    description: `bucket prefix. resource를 넣으면 된다.`,
    required: true,
    nullable: false,
  })
  @IsString()
  prefix: string;
  @ApiProperty({
    description: `s3 bucket`,
    required: true,
    nullable: false,
  })
  @IsString()
  bucket: string;
  @ApiProperty({
    description: `업로드할 파일의 권한가지는 리소스(유저, 시공사, 협력사, 현장) 에 따라 각각 맞게 세팅한다.`,
    required: false,
    nullable: false,
  })
  @IsUUID(4)
  resourceUUID: string;

  constructor(params?: {
    bucket: string;
    prefix: string;
    resourceUUID: string;
  }) {
    if (params) {
      this.bucket = params.bucket;
      this.prefix = params.prefix;
      this.resourceUUID = params.resourceUUID;
    }
  }
}

export class UploadSingleFileParamsDto extends UploadFileParamsDto {
  @ApiProperty({
    description: `file`,
    required: true,
    nullable: false,
  })
  @IsString()
  file: Express.Multer.File;

  constructor(params?: {
    bucket: string;
    prefix: string;
    resourceUUID: string;
    file: Express.Multer.File;
  }) {
    if (params) {
      super(params);
      this.file = params.file;
    }
  }
}

export class UploadMultipleFileParamsDto extends UploadFileParamsDto {
  @ApiProperty({
    description: `file`,
    required: true,
    nullable: false,
  })
  @IsString()
  fileList: Express.Multer.File[];

  constructor(params?: {
    bucket: string;
    prefix: string;
    resourceUUID: string;
    fileList: Express.Multer.File[];
  }) {
    if (params) {
      super(params);
      this.fileList = params.fileList;
    }
  }
}
