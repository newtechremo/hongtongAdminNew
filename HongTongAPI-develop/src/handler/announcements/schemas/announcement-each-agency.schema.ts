import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  getKenAndValueArrayFromEnum,
  getKeysFromEnum,
} from '../../../utils/EnumUtil';
import { OrganizationQuotaEnum } from '../../organization-quota/enums/organization-quota.enum';
import { TOrganizationResourceKey } from '../../../types/quota-type';
import {
  AnnouncementEachAgencyTargetAudienceEnum,
  AnnouncementEachAgencyTargetAudienceSwaggerEnum,
  AnnouncementEachAgencyTargetAudienceType,
} from '../enum/announcement-type.enum';

export type EachAgencyDocument = HydratedDocument<EachAgencySchema>;

export class EachAgencySchema extends RemoBaseSchema {
  @ApiProperty({
    description: `시공사 or 협력사 uuid`,
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: `시공사 or 협력사 이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `소속회사(조직 리소스) 종류.${lineBreakFromMD}
    ${generateGFMTable([
      ['종류'],
      getKeysFromEnum(OrganizationQuotaEnum).filter(
        ([key]) => key !== OrganizationQuotaEnum.TongPlace,
      ),
    ])}`,
    required: true,
    nullable: false,
    example: `${getKeysFromEnum(OrganizationQuotaEnum)
      .filter((key) => key !== OrganizationQuotaEnum.TongPlace)
      .join(',')} 중에 하나를 보낸다.`,
    enum: OrganizationQuotaEnum,
  })
  organizationResourceType: TOrganizationResourceKey;
  @ApiProperty({
    description: `업체별일 때 전달사항 전달대상 종류${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(
        AnnouncementEachAgencyTargetAudienceSwaggerEnum,
      ),
    ])}`,
    required: true,
    nullable: false,
    enum: AnnouncementEachAgencyTargetAudienceEnum,
  })
  targetAudienceType: AnnouncementEachAgencyTargetAudienceType;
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
  static getCollectionName = () => EachAgencySchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: EachAgencySchema.getCollectionName(),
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
        name: {
          type: String,
          required: false,
          default: '',
        },
        organizationResourceType: {
          type: String,
          required: true,
          enum: OrganizationQuotaEnum,
        },
        targetAudienceType: {
          type: String,
          required: true,
          enum: AnnouncementEachAgencyTargetAudienceEnum,
          default: AnnouncementEachAgencyTargetAudienceEnum.ALL,
        },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    return {
      schema,
      options,
    };
  };
}
