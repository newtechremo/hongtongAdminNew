import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import {
  SAFETY_EDUCATION_CONTENT_LENGTH_CONSTANT,
  SAFETY_EDUCATION_TITLE_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';

export type SafetyEducationMetaDataDocument =
  HydratedDocument<SafetyEducationMetaDataSchema>;

export class SafetyEducationMetaDataSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `특별교육 메타데이터 UUID`,
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: `특별교육 메타데이터 정렬용 인덱스`,
    required: false,
    nullable: false,
  })
  sortingIndex?: number;
  @ApiProperty({
    description: `특별 교육용인지 여부`,
    required: true,
    nullable: false,
  })
  isSpecial: boolean;
  @ApiProperty({
    description: `특별교육 메타데이터 제목`,
    required: true,
    nullable: false,
  })
  title: string;
  @ApiProperty({
    description: `특별교육 메타데이터 내용`,
    required: true,
    nullable: false,
  })
  content: string;
  @ApiProperty({
    description: `특별교육 메타데이터 버전코드(엑셀로 마이그레이션 할 때 한번씩 올라간게 생김)`,
    required: true,
    nullable: false,
  })
  version: number;
  @ApiProperty({
    description: `생성일`,
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: `수정일`,
    required: true,
    nullable: false,
  })
  updatedAt: Date;
  @ApiProperty({
    description: `삭제일`,
    required: false,
    nullable: true,
  })
  deletedAt?: Date;

  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    SafetyEducationMetaDataSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: SafetyEducationMetaDataSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        uuid: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        sortingIndex: {
          type: Number,
          required: false,
          default: null,
        },
        isSpecial: {
          type: Boolean,
          required: true,
          default: false,
        },
        title: {
          type: String,
          required: true,
          default: '',
          maxLength: SAFETY_EDUCATION_TITLE_LENGTH_CONSTANT,
        },
        content: {
          type: String,
          required: true,
          default: '',
          maxLength: SAFETY_EDUCATION_CONTENT_LENGTH_CONSTANT,
        },
        version: {
          type: Number,
          required: true,
          default: 1,
        },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    return { schema, options };
  };
}
