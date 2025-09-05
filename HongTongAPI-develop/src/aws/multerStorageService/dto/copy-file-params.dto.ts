import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class CopyFileParamsDto {
  @ApiProperty({
    description: `복사할 이미지가 있는 s3 bucket`,
    required: true,
    nullable: false,
  })
  @IsString()
  sourceBucket: string;
  @ApiProperty({
    description: `이미지가 복사될 s3 bucket`,
    required: true,
    nullable: false,
  })
  @IsString()
  destinationBucket: string;
  @ApiProperty({
    description: `업로드할 파일의 권한가지는 리소스(유저, 시공사, 협력사, 현장) 에 따라 각각 맞게 세팅한다.`,
    required: false,
    nullable: false,
  })
  @IsUUID(4)
  resourceUUID: string;
  @ApiProperty({
    description: `복사할 이미지의 새 key를 만들 prefix`,
    required: false,
    nullable: false,
  })
  @IsUUID(4)
  prefix: string;

  constructor(params?: {
    sourceBucket: string;
    destinationBucket: string;
    resourceUUID: string;
    prefix: string;
  }) {
    if (params) {
      this.sourceBucket = params.sourceBucket;
      this.destinationBucket = params.destinationBucket;
      this.resourceUUID = params.resourceUUID;
      this.prefix = params.prefix;
    }
  }
}

export class CopySingleFileParamsDto extends CopyFileParamsDto {
  @ApiProperty({
    description: `복사할 file의 url`,
    required: true,
    nullable: false,
  })
  @IsString()
  fileUrl: string;

  constructor(params?: {
    sourceBucket: string;
    destinationBucket: string;
    resourceUUID: string;
    prefix: string;
    fileUrl: string;
  }) {
    if (params) {
      super(params);
      this.fileUrl = params.fileUrl;
    }
  }
}

export class CopyMultipleFileParamsDto extends CopyFileParamsDto {
  @ApiProperty({
    description: `복사할 file의 url`,
    required: true,
    nullable: false,
  })
  @IsString()
  fileUrlList: string[];

  constructor(params?: {
    sourceBucket: string;
    destinationBucket: string;
    resourceUUID: string;
    prefix: string;
    fileUrlList: string[];
  }) {
    if (params) {
      super(params);
      this.fileUrlList = params.fileUrlList;
    }
  }
}
