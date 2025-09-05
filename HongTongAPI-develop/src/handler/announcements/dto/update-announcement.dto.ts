import { ApiProperty } from '@nestjs/swagger';
import {
  CreateAnnouncementForEachAgencyDto,
  CreateAnnouncementParamsDto,
} from './create-announcement.dto';
import { Transform } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';
import {
  IsBoolean,
  IsIn,
  IsMongoId,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  getKenAndValueArrayFromEnum,
  getKeysFromEnum,
} from '../../../utils/EnumUtil';
import {
  AnnouncementTargetAudienceEnum,
  AnnouncementTargetAudienceSwaggerEnum,
  AnnouncementTargetAudienceType,
  AnnouncementTargetPermission,
  AnnouncementType,
  AnnouncementTypeEnum,
  AnnouncementTypeSwaggerEnum,
} from '../enum/announcement-type.enum';
import {
  ANNOUNCEMENT_DESCRIPTION_LENGTH,
  ANNOUNCEMENT_TITLE_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { USER_TYPE } from '../../users/enum/user-type.enum';

export class UpdateAnnouncementParamsDto extends CreateAnnouncementParamsDto {
  @ApiProperty({
    description: `수정할 전달사항의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  announcementId: string;
}

export class UpdateAnnouncementParamsFromPartnerCompanyDto extends UpdateAnnouncementParamsDto {
  @ApiProperty({
    description: `수정 요청하는 소속 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID()
  partnerCompanyUUID: string;
}

export class UpdateAnnouncementBodyDto {
  @ApiProperty({
    description: `전달사항 공개 여부. true 면 공개.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  isPublic: boolean;
  @ApiProperty({
    description: `전달사항 종류${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(AnnouncementTypeSwaggerEnum),
    ])}`,
    required: false,
    nullable: false,
    default: AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT,
    enum: AnnouncementTypeEnum,
  })
  @IsOptional()
  @IsIn(getKeysFromEnum(AnnouncementTypeEnum))
  announcementType: AnnouncementType;
  @ApiProperty({
    description: `전달사항 전달대상 종류${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(AnnouncementTargetAudienceSwaggerEnum),
    ])}`,
    required: false,
    nullable: false,
    enum: AnnouncementTargetAudienceEnum,
  })
  @IsOptional()
  @IsIn(getKeysFromEnum(AnnouncementTargetAudienceEnum))
  targetAudienceType?: AnnouncementTargetAudienceType;
  @ApiProperty({
    description: `전달사항 전달대상 종류가 ${AnnouncementTargetAudienceEnum.EACH_AGENCY}(
    ${AnnouncementTargetAudienceSwaggerEnum.EACH_AGENCY}
    ) 인경우${lineBreakFromMD}
    세팅되어야하는 파라미터로 대상이 되는 소속리소스 종류와 해당 리소스 식별자인 uuid 세팅하도록 한다.${lineBreakFromMD}
    targetAudienceType 이 ${AnnouncementTargetAudienceEnum.EACH_AGENCY} 아닌 경우는 에러 처리 된다.
    즉 대상 조직이 수정되는 때 는 수정 API 파라미터의 targetAudienceType 또한 ${AnnouncementTargetAudienceEnum.EACH_AGENCY} 로 세팅해서 보내도록한다.`,
    required: false,
    nullable: false,
    type: () => CreateAnnouncementForEachAgencyDto,
  })
  @IsOptional()
  @ValidateNested()
  eachAgencyParam?: CreateAnnouncementForEachAgencyDto;
  @ApiProperty({
    description: `전달사항 제목 ${ANNOUNCEMENT_TITLE_LENGTH} 자 제한.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @MaxLength(ANNOUNCEMENT_TITLE_LENGTH)
  @IsString()
  title: string;
  @ApiProperty({
    description: `전달사항 텍스트 내용. ${ANNOUNCEMENT_DESCRIPTION_LENGTH} 자 제한`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @MaxLength(ANNOUNCEMENT_DESCRIPTION_LENGTH)
  @IsString()
  description: string;
}

export class UpdateAnnouncementDto {
  @ApiProperty({
    description: `수정할 전달사항의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  announcementId: string;
  @ApiProperty({
    description: `전달사항 전달 대상 권한. 전달 대상 종류(targetAudienceType)에 따라서 서버에서 대상 Role 세팅되는 값.${lineBreakFromMD}
    전체대상은 ${AnnouncementTargetPermission.allManager.join(
      ',',
    )} ${lineBreakFromMD}
    관리자 대상은 ${AnnouncementTargetPermission.allMember.join(
      ',',
    )} 와 같이 세팅된다`,
    required: false,
    nullable: false,
  })
  targetPermissions?: USER_TYPE[];
  @ApiProperty({
    description: `전달사항 공개 여부. true 면 공개.`,
    required: false,
    nullable: false,
  })
  isPublic?: boolean;
  @ApiProperty({
    description: `전달사항 종류${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(AnnouncementTypeSwaggerEnum),
    ])}`,
    required: false,
    nullable: false,
    default: AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT,
    enum: AnnouncementTypeEnum,
  })
  announcementType?: AnnouncementType;
  @ApiProperty({
    description: `전달사항 전달대상 종류${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(AnnouncementTargetAudienceSwaggerEnum),
    ])}`,
    required: false,
    nullable: false,
    enum: AnnouncementTargetAudienceEnum,
  })
  targetAudienceType?: AnnouncementTargetAudienceType;
  @ApiProperty({
    description: `전달사항 전달대상 종류가 ${AnnouncementTargetAudienceEnum.EACH_AGENCY}(
    ${AnnouncementTargetAudienceSwaggerEnum.EACH_AGENCY}
    ) 인경우${lineBreakFromMD}
    세팅되어야하는 파라미터로 대상이 되는 소속리소스 종류와 해당 리소스 식별자인 uuid 세팅하도록 한다.${lineBreakFromMD}
    targetAudienceType 이 ${AnnouncementTargetAudienceEnum.EACH_AGENCY} 아닌 경우는 무시된다.`,
    required: false,
    nullable: false,
    type: () => CreateAnnouncementForEachAgencyDto,
  })
  eachAgencyParam?: CreateAnnouncementForEachAgencyDto;
  @ApiProperty({
    description: `전달사항 제목 ${ANNOUNCEMENT_TITLE_LENGTH} 자 제한.`,
    required: false,
    nullable: false,
  })
  title?: string;
  @ApiProperty({
    description: `전달사항 텍스트 내용. ${ANNOUNCEMENT_DESCRIPTION_LENGTH} 자 제한`,
    required: false,
    nullable: false,
  })
  description?: string;
}
