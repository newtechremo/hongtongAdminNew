import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema } from 'mongoose';
import {
  NAME_LENGTH_CONSTANT,
  REVIEW_DESCRIPTION_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { ApiProperty } from '@nestjs/swagger';
import { TongPlacePermissionProfile } from '../../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { PartnerCompanyPermissionProfile } from '../../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { ContractorPermissionProfile } from '../../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import { TongPlaceAttendanceInfo } from '../../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { PartnerCompanyAttendanceInfo } from '../../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { ContractorAttendanceInfo } from '../../contractor-attendance-infos/entities/contractor-attendance-info.entity';

export type ReviewItemDocument = HydratedDocument<ReviewItemSchema>;
export const PermissionProfileTypeEnum = {
  TongPlacePermissionProfile: TongPlacePermissionProfile.name,
  PartnerCompanyPermissionProfile: PartnerCompanyPermissionProfile.name,
  ContractorPermissionProfile: ContractorPermissionProfile.name,
} as const;
export type PermissionProfileType =
  | keyof typeof PermissionProfileTypeEnum
  | string;
export const PermissionProfileAndAttendanceInfoTypeEnum = {
  ...PermissionProfileTypeEnum,
  TongPlaceAttendanceInfo: TongPlaceAttendanceInfo.name,
  PartnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo.name,
  ContractorAttendanceInfo: ContractorAttendanceInfo.name,
} as const;
export type PermissionProfileAndAttendanceInfoType =
  | keyof typeof PermissionProfileAndAttendanceInfoTypeEnum
  | string;

export class ReviewItemSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `유저 uuid`,
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: `권한 프로필 uuid`,
    required: true,
    nullable: false,
  })
  permissionProfileUUID: string;
  @ApiProperty({
    description: `권한 프로필의 종류(현장,협력사,시공사)`,
    required: true,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  profileType: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `유저 이름 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `시공사 이름. ${NAME_LENGTH_CONSTANT}자 제한`,
    required: false,
    nullable: false,
  })
  contractorName?: string;
  @ApiProperty({
    description: `소속사 이름(시공사 or 협력사 or 현장 이름) ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  affiliatedCompany: string;
  @ApiProperty({
    description: `직책직종 텍스트 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  jobTitle: string;
  @ApiProperty({
    description: `검토내용 텍스트 컨텐츠. ${REVIEW_DESCRIPTION_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  text: string;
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
  static getCollectionName = () => ReviewItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: ReviewItemSchema.getCollectionName(),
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
        permissionProfileUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        profileType: {
          type: String,
          required: true,
          enum: PermissionProfileAndAttendanceInfoTypeEnum,
          default:
            PermissionProfileAndAttendanceInfoTypeEnum.TongPlacePermissionProfile,
        },
        name: {
          type: String,
          minLength: 1,
          maxLength: NAME_LENGTH_CONSTANT,
        },
        contractorName: {
          type: String,
          required: false,
          maxLength: NAME_LENGTH_CONSTANT,
        },
        affiliatedCompany: {
          type: String,
          required: false,
          maxLength: NAME_LENGTH_CONSTANT,
        },
        jobTitle: {
          type: String,
          minLength: 1,
          maxLength: NAME_LENGTH_CONSTANT,
        },
        text: {
          type: String,
          minLength: 1,
          maxLength: REVIEW_DESCRIPTION_LENGTH_CONSTANT,
        },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    return { schema, options };
  };
}
