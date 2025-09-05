import { HydratedDocument, Schema } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';

export type ApprovalItemDocument = HydratedDocument<ApprovalItem>;

export class ApprovalItem extends RemoBaseSchema {
  @ApiProperty({
    description: '세팅한 결제라인 아이템 엔티티의 uuid',
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: '세팅한 결제라인 아이템 엔티티의 소유자 User.uuid',
    required: true,
    nullable: false,
  })
  ownerUUID: string;
  @ApiProperty({
    description: `결재 라인 정렬 순서`,
    required: true,
    nullable: false,
  })
  sequenceNo: number;
  @ApiProperty({
    description: `결재 유저 이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `결재 여부`,
    required: true,
    nullable: false,
  })
  approvalState: boolean;
  @ApiProperty({
    description: `결재 라인 직책`,
    required: true,
    nullable: false,
  })
  approvalItemPosition: string;
  @ApiProperty({
    description: `근로자 대표 여부`,
    required: true,
    nullable: false,
  })
  workersRepresentationStatus: boolean;
  @ApiProperty({
    description: `결제자 Profile UUID(User.Profile.uuid)`,
    required: true,
    nullable: false,
  })
  profileUUID: string;
  @ApiProperty({
    description: `결제자 서명 파일 url`,
    required: true,
    nullable: false,
  })
  signImageURL: string;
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
  static getCollectionName = () => ApprovalItem.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: ApprovalItem.getCollectionName(),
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
        ownerUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        name: { type: String, required: true },
        sequenceNo: { type: Number, required: true },
        approvalState: { type: Boolean, required: true, default: false },
        approvalItemPosition: { type: String, required: true },
        workersRepresentationStatus: {
          type: Boolean,
          required: true,
          default: false,
        },
        profileUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        signImageURL: {
          type: String,
          required: true,
          default: '',
        },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    return { schema, options };
  };
}
