import { HydratedDocument, Schema } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';

export type PartnerCompanyDocument = HydratedDocument<PartnerCompanySchema>;

export class PartnerCompanySchema extends RemoBaseSchema {
  @ApiProperty({
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: `현장 이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `시공사 위치 정보(2d sphere, [longitude, latitude] pair)`,
    required: true,
    nullable: false,
  })
  partnerCompanyCoordinated: any; // Represents a [longitude, latitude] pair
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
  static getCollectionName = () =>
    PartnerCompanySchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: PartnerCompanySchema.getCollectionName(),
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
        partnerCompanyCoordinated: {
          type: { type: String, enum: ['Point'] },
          coordinates: {
            type: [Number],
            required: false,
          },
        },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    schema.index({ partnerCompanyCoordinated: '2dsphere' });
    return { schema, options };
  };
}
