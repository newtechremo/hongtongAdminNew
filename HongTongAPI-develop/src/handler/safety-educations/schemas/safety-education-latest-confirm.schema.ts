import { ApiProperty } from '@nestjs/swagger';
import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import {
  ContractorDocument,
  ContractorSchema,
} from '../../contractors/schemas/contractor.schema';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../../partner-companies/schemas/partner-company.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../../tong-places/schemas/tongPlace.schema';
import {
  SafetyEducationLatestUserDocument,
  SafetyEducationLatestUserSchema,
} from './safety-education-latest-user.schema';

export type SafetyEducationLatestConfirmDocument =
  HydratedDocument<SafetyEducationLatestConfirmSchema>;

export class SafetyEducationLatestConfirmSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `시공사`,
    required: false,
    nullable: false,
  })
  contractor?: ContractorDocument;

  @ApiProperty({
    description: `시공사`,
    required: false,
    nullable: false,
  })
  partnerCompany?: PartnerCompanyDocument;
  @ApiProperty({
    description: `현장`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceDocument;
  @ApiProperty({
    description: `유저 uuid`,
    required: true,
    nullable: false,
  })
  userUUID: string;
  @ApiProperty({
    description: `유저`,
    required: true,
    nullable: false,
  })
  user: SafetyEducationLatestUserDocument;
  @ApiProperty({
    description: `마지막 참석한 교육일(UTC+0) 현장 타임존에 따른 시간을 UTC 0로 저장한 값.${lineBreakFromMD}
    안전교육의 교육일을 세팅하도록한다.`,
    required: true,
    nullable: false,
  })
  educationDate: Date;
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
    nullable: false,
  })
  deletedAt?: Date;

  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    SafetyEducationLatestConfirmSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: SafetyEducationLatestConfirmSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        contractor: {
          type: ContractorSchema.getSchema().schema,
          required: false,
        },
        partnerCompany: {
          type: PartnerCompanySchema.getSchema().schema,
          required: false,
        },
        tongPlace: {
          type: TongPlaceSchema.getSchema().schema,
          required: true,
        },
        userUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        user: {
          type: SafetyEducationLatestUserSchema.getSchema().schema,
          required: true,
        },
        educationDate: {
          type: Date,
          required: true,
        },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    schema.index({ userUUID: 1 }, { unique: true });
    return { schema, options };
  };
}
