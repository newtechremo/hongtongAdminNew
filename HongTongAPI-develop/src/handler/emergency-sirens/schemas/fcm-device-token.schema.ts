import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';

export type FCMDeviceTokenDocument = HydratedDocument<FCMDeviceTokenSchema>;

export class FCMDeviceTokenSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `전송에 사용한 device Token 의 소유자 User.uuid`,
    required: true,
    nullable: false,
  })
  userUUID: string;
  @ApiProperty({
    description: `전송에 사용한 device Token`,
    required: true,
    nullable: false,
  })
  deviceToken: string;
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
    FCMDeviceTokenSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: FCMDeviceTokenSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        userUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        deviceToken: {
          type: String,
          required: true,
        },
      },
      options,
    );
    return { schema, options };
  };
}
