import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema } from 'mongoose';
import { USER_NAME_TEXT_MAX_LENGTH } from '../../../constants/MongoConstraintConstants';
import { ApiProperty } from '@nestjs/swagger';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

export type WorkSafetyCheckItemDocument =
  HydratedDocument<WorkSafetyCheckItemSchema>;

export class WorkSafetyCheckItemSchema extends RemoBaseSchema {
  @ApiProperty({
    description: '점검항목 텍스트.',
    required: true,
    nullable: false,
  })
  description: string;
  @ApiProperty({
    description: `적정 수준. 적정 수준을 사용하는 곳에서만 세팅하도록 한다.${lineBreakFromMD}
    appropriateness 가 true 이면 나머지 세팅하지 않고 false 이면  safetyActionDescription 을 입력 한다.`,
    required: false,
    nullable: false,
  })
  appropriateness?: boolean;
  @ApiProperty({
    description: `점검사항 종류에 따라 안전조치 텍스트 들어가는 곳은 safetyActionDescription 에 세팅. 개선대책 들어가는 곳은 counterMeasureDescription 애 세팅${lineBreakFromMD}
      운행 경로 및 작업내역에 들어가는 경우는 appropriateness 를 세팅 하지 않도록 주의하며 이 때 counterMeasureDescription 세팅하도록 한다.${lineBreakFromMD}
      그리고 appropriateness 가 true 이면 나머지 세팅하지 않고 false 이면  safetyActionDescription 을 입력 한다.`,
    required: true,
    nullable: false,
  })
  contentDescription: {
    safetyActionDescription?: string;
    counterMeasureDescription?: string;
  };
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    WorkSafetyCheckItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: WorkSafetyCheckItemSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        description: {
          type: String,
          required: true,
        },
        appropriateness: {
          type: Boolean,
          required: false,
        },
        contentDescription: {
          safetyActionDescription: {
            type: String,
            required: false,
            maxLength: USER_NAME_TEXT_MAX_LENGTH,
          },
          counterMeasureDescription: {
            type: String,
            required: false,
            maxLength: USER_NAME_TEXT_MAX_LENGTH,
          },
        },
      },
      options,
    );
    return { schema, options };
  };
}
