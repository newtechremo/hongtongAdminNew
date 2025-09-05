import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema, Types } from 'mongoose';
import {
  AnnouncementDocument,
  AnnouncementSchema,
} from './announcement.schema';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import { ApiProperty } from '@nestjs/swagger';

export type AnnouncementMyListDocument =
  HydratedDocument<AnnouncementMyListSchema>;
export class AnnouncementMyListSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `리스트 소유자 user.uuid`,
    required: true,
    nullable: false,
  })
  ownerUUID: string;
  @ApiProperty({
    description: `전달받아야 하는 전달사항`,
    required: true,
    nullable: false,
  })
  announcements: Array<Types.ObjectId> & Array<AnnouncementDocument>;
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
    AnnouncementMyListSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: AnnouncementMyListSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        ownerUUID: {
          type: String,
          required: true,
          unique: true,
          validate: uuidValidator,
        },
        announcements: {
          type: [Schema.Types.ObjectId],
          required: true,
          default: [],
          ref: AnnouncementSchema.getCollectionName(),
        },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    return { schema, options };
  };
}
