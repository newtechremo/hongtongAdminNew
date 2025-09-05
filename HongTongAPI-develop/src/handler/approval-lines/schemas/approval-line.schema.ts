import { HydratedDocument, Schema } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import {
  ApprovalItem,
  ApprovalItemDocument,
} from '../../approval-items/schemas/approval-item.schema';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';

export type ApprovalLineDocument = HydratedDocument<ApprovalLine>;

export class ApprovalLine extends RemoBaseSchema {
  @ApiProperty({
    description: '세팅한 결제라인 엔티티의 uuid',
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: '세팅한 결제라인 엔티티의 이름',
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `시공사 결재 라인`,
    required: false,
    nullable: true,
  })
  contractorUUID?: string;
  @ApiProperty({
    description: `협력사 결재 라인`,
    required: false,
    nullable: true,
  })
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `현장UUID`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: '결제라인 아이템 리스트.',
    required: true,
    nullable: false,
  })
  approvalItemList: ApprovalItemDocument[];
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
    description: `삭제 여부`,
    required: false,
    nullable: true,
  })
  deletedAt?: Date;

  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () => ApprovalLine.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: ApprovalLine.getCollectionName(),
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
        name: { type: String, required: true },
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
          required: true,
          validate: uuidValidator,
        },
        approvalItemList: {
          type: [ApprovalItem.getSchema().schema],
          required: true,
          default: [],
          minLength: 0,
          maxLength: 5,
        },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    return { schema, options };
  };
}
