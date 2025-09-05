import { HydratedDocument, Schema, Types } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import {
  FCMDeviceTokenDocument,
  FCMDeviceTokenSchema,
} from './fcm-device-token.schema';
import { arrayMinMaxLengthValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import { TakeActionResultItemDocument } from '../../documents/schemas/take-action-result-item.schema';
import { FCMSendTransactionDocument } from './fcm-send-transaction.schema';

export type FCMDeviceTokenGroupDocument =
  HydratedDocument<FCMDeviceTokenGroupSchema>;

export class FCMDeviceTokenGroupSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `발동된 위급 사이렌 식별자 or Document`,
    required: true,
    nullable: false,
  })
  transaction: Types.ObjectId & FCMSendTransactionDocument;
  @ApiProperty({
    description: `전송에 사용한 device Token`,
    required: true,
    nullable: false,
  })
  deviceTokens: Array<Types.ObjectId> & Array<FCMDeviceTokenDocument>;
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

  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    FCMDeviceTokenGroupSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: FCMDeviceTokenGroupSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        transaction: {
          type: Schema.Types.ObjectId,
          required: true,
        },
        deviceTokens: {
          type: [FCMDeviceTokenSchema.getSchema().schema],
          required: true,
          default: [],
          validate: arrayMinMaxLengthValidator<TakeActionResultItemDocument>(
            0,
            20000,
          ),
        },
      },
      options,
    );
    return { schema, options };
  };
}
