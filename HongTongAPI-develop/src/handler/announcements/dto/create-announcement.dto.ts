import { ApiProperty } from '@nestjs/swagger';
import { ContractorDocument } from '../../contractors/schemas/contractor.schema';
import { TongPlaceDocument } from '../../tong-places/schemas/tongPlace.schema';
import { USER_TYPE } from '../../users/enum/user-type.enum';

import {
  ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH,
  ANNOUNCEMENT_DESCRIPTION_LENGTH,
  ANNOUNCEMENT_IMAGES_LIST_LENGTH,
  ANNOUNCEMENT_TITLE_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import {
  IsBoolean,
  IsIn,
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
  AnnouncementEachAgencyTargetAudienceEnum,
  AnnouncementEachAgencyTargetAudienceSwaggerEnum,
  AnnouncementEachAgencyTargetAudienceType,
  AnnouncementTargetAudienceEnum,
  AnnouncementTargetAudienceSwaggerEnum,
  AnnouncementTargetAudienceType,
  AnnouncementTargetPermission,
  AnnouncementType,
  AnnouncementTypeEnum,
  AnnouncementTypeSwaggerEnum,
} from '../enum/announcement-type.enum';
import { TOrganizationResourceKey } from '../../../types/quota-type';
import { OrganizationQuotaEnum } from '../../organization-quota/enums/organization-quota.enum';
import { Transform } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';
import { PartnerCompanyDocument } from '../../partner-companies/schemas/partner-company.schema';
import { DefaultFileDocument } from '../../files/schemas/default-file.schema';

export class CreateAnnouncementParamsDto {
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}
export class CreateAnnouncementFromPartnerCompanyParamsDto extends CreateAnnouncementParamsDto {
  @ApiProperty({
    description: `협력사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}
export class CreateAnnouncementForEachAgencyDto {
  @ApiProperty({
    description: `시공사 or 협력사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  uuid: string;
  @ApiProperty({
    description: `시공사 or 협력사 이름`,
    required: true,
    nullable: false,
  })
  @IsString()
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
  @IsIn(getKeysFromEnum(OrganizationQuotaEnum))
  organizationResourceType: TOrganizationResourceKey;

  @ApiProperty({
    description: `업체별일 때 전달사항 전달대상 종류${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(
        AnnouncementEachAgencyTargetAudienceSwaggerEnum,
      ),
    ])}`,
    required: false,
    nullable: false,
    enum: AnnouncementEachAgencyTargetAudienceEnum,
  })
  @IsOptional()
  @IsIn(getKeysFromEnum(AnnouncementEachAgencyTargetAudienceEnum))
  targetAudienceType?: AnnouncementEachAgencyTargetAudienceType;
}

export class CreateAnnouncementBodyDto {
  @ApiProperty({
    description: `협력사 uuid. announcementType 이${lineBreakFromMD}
    ${AnnouncementTypeEnum.TONG_PLACE_ANNOUNCEMENT}, ${AnnouncementTypeEnum.HEAD_QUARTERS_ANNOUNCEMENT} 인 경우는 보내지 않는다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `전달사항 공개 여부. true 면 공개.`,
    required: true,
    nullable: false,
  })
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  isPublic: boolean;
  @ApiProperty({
    description: `전달사항 종류${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(AnnouncementTypeSwaggerEnum),
    ])}
    
announcementType 에 따라${lineBreakFromMD}
    ${
      AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT
    } 는 기본 전달사항${lineBreakFromMD}
    ${
      AnnouncementTypeEnum.TONG_PLACE_ANNOUNCEMENT
    } 는 현장 전달사항(현장 별 전달사항 리스트 상단 고정되는 전달사항)${lineBreakFromMD}
    ${
      AnnouncementTypeEnum.HEAD_QUARTERS_ANNOUNCEMENT
    } 는 본사 전달사항 이다.${lineBreakFromMD}`,
    required: true,
    nullable: false,
    default: AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT,
    enum: AnnouncementTypeEnum,
  })
  @IsIn(getKeysFromEnum(AnnouncementTypeEnum))
  announcementType: AnnouncementType;
  @ApiProperty({
    description: `전달사항 전달대상 종류${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(AnnouncementTargetAudienceSwaggerEnum),
    ])}
    
    관리자 백오피스에서 호출하는 경우는 무시된다.`,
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
    targetAudienceType 이 ${AnnouncementTargetAudienceEnum.EACH_AGENCY} 아닌 경우는 무시된다.
    
    관리자 백오피스에서 호출하는 경우는 무시된다.`,
    required: false,
    nullable: false,
    type: () => CreateAnnouncementForEachAgencyDto,
  })
  @IsOptional()
  @ValidateNested()
  eachAgencyParam?: CreateAnnouncementForEachAgencyDto;
  @ApiProperty({
    description: `전달사항 제목 ${ANNOUNCEMENT_TITLE_LENGTH} 자 제한.`,
    required: true,
    nullable: false,
  })
  @MaxLength(ANNOUNCEMENT_TITLE_LENGTH)
  @IsString()
  title: string;
  @ApiProperty({
    description: `전달사항 텍스트 내용. ${ANNOUNCEMENT_DESCRIPTION_LENGTH} 자 제한`,
    required: true,
    nullable: false,
  })
  @MaxLength(ANNOUNCEMENT_DESCRIPTION_LENGTH)
  @IsString()
  description: string;
  @ApiProperty({
    description: `전달사항 첨부 이미지 url 리스트. ${ANNOUNCEMENT_IMAGES_LIST_LENGTH} 개 제한`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  images?: string[];
  @ApiProperty({
    description: `전달사항 첨부 파일 url 리스트. ${ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH} 개 제한`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  files?: string[];
}

export class CreateAnnouncementFromPartnerCompanyBodyDto {
  @ApiProperty({
    description: `전달사항 공개 여부. true 면 공개.`,
    required: true,
    nullable: false,
  })
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  isPublic: boolean;
  @ApiProperty({
    description: `전달사항 종류${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(AnnouncementTypeSwaggerEnum),
    ])}

announcementType 에 따라${lineBreakFromMD}
    ${
      AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT
    } 는 기본 전달사항${lineBreakFromMD}
    ${
      AnnouncementTypeEnum.TONG_PLACE_ANNOUNCEMENT
    } 는 현장 전달사항(현장 별 전달사항 리스트 상단 고정되는 전달사항)${lineBreakFromMD}
    ${
      AnnouncementTypeEnum.HEAD_QUARTERS_ANNOUNCEMENT
    } 는 본사 전달사항 이다.${lineBreakFromMD}`,
    required: true,
    nullable: false,
    default: AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT,
    enum: AnnouncementTypeEnum,
  })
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
    targetAudienceType 이 ${AnnouncementTargetAudienceEnum.EACH_AGENCY} 아닌 경우는 무시된다.`,
    required: false,
    nullable: false,
    type: () => CreateAnnouncementForEachAgencyDto,
  })
  @IsOptional()
  @ValidateNested()
  eachAgencyParam?: CreateAnnouncementForEachAgencyDto;
  @ApiProperty({
    description: `전달사항 제목 ${ANNOUNCEMENT_TITLE_LENGTH} 자 제한.`,
    required: true,
    nullable: false,
  })
  @MaxLength(ANNOUNCEMENT_TITLE_LENGTH)
  @IsString()
  title: string;
  @ApiProperty({
    description: `전달사항 텍스트 내용. ${ANNOUNCEMENT_DESCRIPTION_LENGTH} 자 제한`,
    required: true,
    nullable: false,
  })
  @MaxLength(ANNOUNCEMENT_DESCRIPTION_LENGTH)
  @IsString()
  description: string;
  @ApiProperty({
    description: `전달사항 첨부 이미지 url 리스트. ${ANNOUNCEMENT_IMAGES_LIST_LENGTH} 개 제한`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  images?: string[];
  @ApiProperty({
    description: `전달사항 첨부 파일 url 리스트. ${ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH} 개 제한`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  files?: string[];
}

export class CreateAnnouncementDto {
  @ApiProperty({
    description: `시공사 Mongodb Document`,
    required: true,
    nullable: false,
  })
  contractor: ContractorDocument;
  @ApiProperty({
    description: `협력사 Mongodb Document`,
    required: false,
    nullable: false,
  })
  partnerCompany?: PartnerCompanyDocument;
  @ApiProperty({
    description: `현장 Mongodb Document`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceDocument;
  @ApiProperty({
    description: `작성자 이름`,
    required: true,
    nullable: false,
  })
  authorName: string;
  @ApiProperty({
    description: `작성자 user.uuid`,
    required: true,
    nullable: false,
  })
  authorUUID: string;
  @ApiProperty({
    description: `작성자 직책직종`,
    required: true,
    nullable: false,
  })
  jobTitle: string;
  @ApiProperty({
    description: `전달사항 전달 대상 권한. 전달 대상 종류(targetAudienceType)에 따라서 서버에서 대상 Role 세팅되는 값.${lineBreakFromMD}
    전체대상은 ${AnnouncementTargetPermission.allManager.join(
      ',',
    )} ${lineBreakFromMD}
    관리자 대상은 ${AnnouncementTargetPermission.allMember.join(
      ',',
    )} 와 같이 세팅된다`,
    required: true,
    nullable: false,
  })
  targetPermissions: USER_TYPE[];
  @ApiProperty({
    description: `전달사항 공개 여부. true 면 공개.`,
    required: true,
    nullable: false,
  })
  isPublic: boolean;
  @ApiProperty({
    description: `전달사항 종류${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(AnnouncementTypeSwaggerEnum),
    ])}
 
announcementType 에 따라${lineBreakFromMD}
    ${
      AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT
    } 는 기본 전달사항${lineBreakFromMD}
    ${
      AnnouncementTypeEnum.TONG_PLACE_ANNOUNCEMENT
    } 는 현장 전달사항(현장 별 전달사항 리스트 상단 고정되는 전달사항)${lineBreakFromMD}
    ${
      AnnouncementTypeEnum.HEAD_QUARTERS_ANNOUNCEMENT
    } 는 본사 전달사항 이다.${lineBreakFromMD}`,
    required: true,
    nullable: false,
    default: AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT,
    enum: AnnouncementTypeEnum,
  })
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
  eachAgency?: CreateAnnouncementForEachAgencyDto;
  @ApiProperty({
    description: `전달사항 제목 ${ANNOUNCEMENT_TITLE_LENGTH} 자 제한.`,
    required: true,
    nullable: false,
  })
  title: string;
  @ApiProperty({
    description: `전달사항 텍스트 내용. ${ANNOUNCEMENT_DESCRIPTION_LENGTH} 자 제한`,
    required: true,
    nullable: false,
  })
  description: string;
  @ApiProperty({
    description: `전달사항 첨부 이미지 파일 Document 리스트. ${ANNOUNCEMENT_IMAGES_LIST_LENGTH} 개 제한`,
    required: true,
    nullable: false,
    isArray: true,
  })
  images: DefaultFileDocument[];
  @ApiProperty({
    description: `전달사항 첨부 파일 Document 리스트. ${ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH} 개 제한`,
    required: true,
    nullable: false,
    isArray: true,
  })
  files: DefaultFileDocument[];
}
