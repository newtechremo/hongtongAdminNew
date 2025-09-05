import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString } from 'class-validator';

export class DeleteFileParamsDto {
  @ApiProperty({
    description: `s3 bucket`,
    required: true,
    nullable: false,
  })
  @IsString()
  bucket: string;

  constructor(params?: { bucket: string }) {
    if (params) {
      this.bucket = params.bucket;
    }
  }
}

export class DeleteSingleFileParamsDto extends DeleteFileParamsDto {
  @ApiProperty({
    description: `삭제될 file URL`,
    required: true,
    nullable: false,
  })
  @IsString()
  fileURL: string;

  constructor(params?: { bucket: string; fileURL: string }) {
    super(params);
    if (params) {
      this.bucket = params.bucket;
      this.fileURL = params.fileURL;
    }
  }
}

export class DeleteMultipleFileParamsDto extends DeleteFileParamsDto {
  @ApiProperty({
    description: `삭제될 file URL List`,
    required: true,
    nullable: false,
  })
  @IsArray()
  fileURLList: Array<string>;

  constructor(params?: { bucket: string; fileURLList: string[] }) {
    super(params);
    if (params) {
      this.bucket = params.bucket;
      this.fileURLList = params.fileURLList;
    }
  }
}
