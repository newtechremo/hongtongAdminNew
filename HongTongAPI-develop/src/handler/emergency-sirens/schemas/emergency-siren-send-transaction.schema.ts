import { HydratedDocument, Schema, Types } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import {
  EmergencySirenDocument,
  EmergencySirenSchema,
} from './emergency-siren.schema';
import { IFCMSendTransactionDocument } from './fcm-send-transaction.schema';

export type EmergencySirenSendTransactionDocument =
  HydratedDocument<EmergencySirenSendTransactionSchema>;
export interface IEmergencySirenSendTransactionDocument
  extends IFCMSendTransactionDocument {
  issuedTongPlaceUUID: string;
  emergencySiren: Types.ObjectId & EmergencySirenDocument;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}
export class EmergencySirenSendTransactionSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `위급 사이렌 발동 현장 uuid`,
    required: true,
    nullable: true,
  })
  issuedTongPlaceUUID: string;
  @ApiProperty({
    description: `발동된 위급 사이렌 식별자 or Document`,
    required: true,
    nullable: false,
  })
  emergencySiren: EmergencySirenDocument;
  @ApiProperty({
    description: `삭제된 시간`,
    required: false,
    nullable: true,
  })
  deletedAt?: Date | null;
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
    EmergencySirenSendTransactionSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: EmergencySirenSendTransactionSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        issuedTongPlaceUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        emergencySiren: {
          type: Schema.Types.ObjectId,
          ref: EmergencySirenSchema.getCollectionName(),
          required: true,
        },
        deletedAt: {
          type: Date,
          required: false,
        },
      },
      options,
    );
    return { schema, options };
  };
}
