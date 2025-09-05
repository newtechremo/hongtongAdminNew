import { ApiProperty } from '@nestjs/swagger';
import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { FILE_NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';

export type DefaultFilePropsType = {
  url: string;
  name: string;
  sizeInBytes?: number;
};
export type DefaultFileDocument = HydratedDocument<DefaultFileSchema>;
export class DefaultFileSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `파일 원본이름.`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `파일 URL(s3 or cloudfront)`,
    required: true,
    nullable: false,
  })
  url: string;
  @ApiProperty({
    description: `파일 Size(Bytes). 속성 추가 전에 처리된 파일들은 없거나 0이다.`,
    required: false,
    nullable: false,
  })
  sizeInBytes?: number;
  @ApiProperty({
    description: `파일 생성일`,
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: `파일 수정일`,
    required: true,
    nullable: false,
  })
  updatedAt: Date;
  @ApiProperty({
    description: `파일 삭제일`,
    required: true,
    nullable: false,
  })
  deletedAt?: Date;
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () => DefaultFileSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: DefaultFileSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        name: {
          type: String,
          required: true,
          maxLength: FILE_NAME_LENGTH_CONSTANT,
        },
        url: {
          type: String,
          required: true,
        },
        sizeInBytes: {
          type: Number,
          required: false,
          default: 0,
        },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    return { schema, options };
  };
}
