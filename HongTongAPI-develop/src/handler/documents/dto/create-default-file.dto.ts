import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString } from 'class-validator';
import { ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType } from '../../../types/dto/document/risk-assessment-document';
import { DefaultFileDocument } from '../../files/schemas/default-file.schema';
import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from './update-document.dto';

export type CreateDefaultFileDtoType =
  ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType & {
    name: string;
    url: string;
    sizeInBytes?: number;
  };
export class CreateDefaultFileDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<DefaultFileDocument> {
  @ApiProperty({
    description: `파일 원본이름.`,
    required: true,
    nullable: false,
  })
  @IsString()
  name: string;
  @ApiProperty({
    description: `파일 URL(s3 or cloudfront)`,
    required: true,
    nullable: false,
  })
  @IsString()
  url: string;
  @ApiProperty({
    description: `파일 Size(Bytes). 속성 추가 전에 처리된 파일들은 없거나 0이다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsInt()
  sizeInBytes?: number;
  constructor(props?: CreateDefaultFileDtoType) {
    super(props);
    if (props) {
      this.name = props.name;
      this.url = props.url;
      this.sizeInBytes = props.sizeInBytes;
    }
  }
}
