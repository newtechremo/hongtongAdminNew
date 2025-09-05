import { Document, HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { EmergencySirenSendTransactionSchema } from './emergency-siren-send-transaction.schema';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

export type FCMSendTransactionDocument =
  HydratedDocument<FcmSendTransactionSchema>;
export const FCMSendTransactionDiscriminators = [
  EmergencySirenSendTransactionSchema,
];
const FCMSendHistoryKindList = Object.freeze(
  Object.fromEntries(
    FCMSendTransactionDiscriminators.map((sub) => [
      sub.getCollectionName(),
      sub.getCollectionName(),
    ]),
  ),
);
export type FCMSendHistoryKindType = keyof typeof FCMSendHistoryKindList;
export interface IFCMSendTransactionDocument extends Document {
  contractorUUID?: string;
  partnerCompanyUUID?: string;
  tongPlaceUUID?: string;
  kind: FCMSendHistoryKindType;
}
export class FcmSendTransactionSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `전송 요청한 시공사 UUID. partnerCompanyUUID, tongPlaceUUID 와 함께 세팅될 수 있다.`,
    required: false,
    nullable: false,
  })
  contractorUUID?: string;
  @ApiProperty({
    description: `전송 요청한 협력사 UUID. contractorUUID, tongPlaceUUID 와 함께 세팅될 수 있다.`,
    required: false,
    nullable: false,
  })
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `전송 요청한 현장 UUID. contractorUUID, partnerCompanyUUID 와 함께 세팅될 수 있다.`,
    required: false,
    nullable: false,
  })
  tongPlaceUUID?: string;
  @ApiProperty({
    description: `FCM Transaction Entity 의 UUID.${lineBreakFromMD}
    FCMService 의 sendMulticastMessageList method 의 경우 재시도 여부가 true 인 경우 transaction 생성됨 해당 transaction entity 의 UUID 세팅.`,
    required: false,
    nullable: false,
  })
  transactionUUID?: string;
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
    FcmSendTransactionSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: FcmSendTransactionSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      discriminatorKey: 'kind',
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        contractorUUID: {
          type: String,
          required: false,
          validate: uuidValidator,
        },
        partnerCompanyUUID: {
          type: String,
          required: false,
          validate: uuidValidator,
        },
        tongPlaceUUID: {
          type: String,
          required: false,
          validate: uuidValidator,
        },
        transactionUUID: {
          type: String,
          required: false,
          validate: uuidValidator,
        },
        sendCount: {
          type: Number,
          required: true,
          default: 0,
          min: 0,
        },
        deletedAt: {
          type: Date,
          required: false,
        },
      },
      options,
    );
    return {
      schema,
      options,
      discriminators: FCMSendTransactionDiscriminators,
    };
  };
}
