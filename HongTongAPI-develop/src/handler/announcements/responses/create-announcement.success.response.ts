import { MongoDBModelBaseResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import { USER_TYPE } from '../../users/enum/user-type.enum';

import {
  ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH,
  ANNOUNCEMENT_DESCRIPTION_LENGTH,
  ANNOUNCEMENT_IMAGES_LIST_LENGTH,
  ANNOUNCEMENT_TITLE_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { CreateAnnouncementRootCommentBaseResponse } from './create-announcement-comment.success.response';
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
  AnnouncementType,
  AnnouncementTypeEnum,
  AnnouncementTypeSwaggerEnum,
} from '../enum/announcement-type.enum';
import { OrganizationQuotaEnum } from '../../organization-quota/enums/organization-quota.enum';
import { TOrganizationResourceKey } from '../../../types/quota-type';
import { DefaultFileDefaultSuccessResponse } from '../../files/responses/file.success.response';
import {
  ContractorDocumentBaseResponse,
  TongPlaceDocumentBaseResponse,
} from '../../documents/responses/create-first-assessment-document.success.response';

export class EachAgencyBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `시공사 or 협력사 uuid`,
    required: true,
    nullable: false,
  })
  uuid: string;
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
}

export class CreateAnnouncementBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `시공사 MongoDb Document`,
    required: false,
    nullable: false,
  })
  contractor?: ContractorDocumentBaseResponse;
  @ApiProperty({
    description: `현장 MongoDb Document`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceDocumentBaseResponse;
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
    description: `전달사항 전달대상 종류가 업체별(${AnnouncementTargetAudienceEnum.EACH_AGENCY}) 일 때 세팅되는 속성.
    이속성이 세팅되어있고 종류가 업체별이면 이 속성에 정의되어있는 대상에게 전달한다.`,
    required: false,
    nullable: false,
    type: () => EachAgencyBaseResponse,
  })
  eachAgency?: EachAgencyBaseResponse;
  @ApiProperty({
    description: `전달사항 전달 대상 권한. 빈 Array 이면 전체 전달.`,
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
    ])}`,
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
    description: `전달사항 댓글 리스트.`,
    required: true,
    nullable: false,
    type: () => [CreateAnnouncementRootCommentBaseResponse],
  })
  comments: CreateAnnouncementRootCommentBaseResponse[];
  @ApiProperty({
    description: `전달사항 첨부 이미지 url 리스트. ${ANNOUNCEMENT_IMAGES_LIST_LENGTH} 개 제한`,
    required: true,
    nullable: false,
    type: () => [DefaultFileDefaultSuccessResponse],
  })
  images: DefaultFileDefaultSuccessResponse[];
  @ApiProperty({
    description: `전달사항 첨부 파일 url 리스트. ${ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH} 개 제한`,
    required: true,
    nullable: false,
    type: () => [DefaultFileDefaultSuccessResponse],
  })
  files: DefaultFileDefaultSuccessResponse[];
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
}

export class CreateAnnouncementSuccessResponse extends CreateAnnouncementBaseResponse {}
