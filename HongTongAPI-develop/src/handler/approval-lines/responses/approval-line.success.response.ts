import { ApiProperty } from '@nestjs/swagger';
import { BaseResponseWithOutPKParanoid } from '../../../base/responseBaseClass';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import {
  APPROVAL_LINE_CATEGORY,
  ApprovalLineCategoryType,
} from '../enum/approval-line-category.enum';
import { ApprovalItemDefaultSuccessResponse } from '../../approval-items/responses/approval-item.success.response';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';
import { ContractorPermissionProfileDefaultSuccessResponse } from '../../contractor-permission-profiles/responses/contractor-permission-profile.success.response';
import { PartnerCompanyPermissionProfileDefaultSuccessResponse } from '../../partner-company-permission-profiles/responses/partner-company-permission-profile.success.response';

export class ApprovalLineDefaultSuccessResponse extends BaseResponseWithOutPKParanoid {
  @ApiProperty({
    description: `결재 라인 카테고리 (위험성평가, TBM, 안전교육 등)${generateGFMTable(
      [['키, 설명'], ...getKenAndValueArrayFromEnum(APPROVAL_LINE_CATEGORY)],
    )}`,
    required: true,
    nullable: false,
  })
  category: ApprovalLineCategoryType;
  @ApiProperty({
    description: `결재 라인 명칭`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `결재 라인 고정 여부`,
    required: true,
    nullable: false,
  })
  pinState: boolean;
  @ApiProperty({
    description: `현장UUID`,
    required: true,
    nullable: false,
  })
  tongPlace: string;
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
    description: `결재 라인 아이템 리스트`,
    required: true,
    nullable: false,
    type: () => [ApprovalItemDefaultSuccessResponse],
  })
  approvalItemList: ApprovalItemDefaultSuccessResponse[];
}

export class TongPlacePermissionProfileNameAndJobTitle {
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: true,
  })
  userUUID: string;
  @ApiProperty({
    description: `이름`,
    required: true,
    nullable: true,
  })
  name: string;
  @ApiProperty({
    description: `직책/직종`,
    required: true,
    nullable: true,
    type: () => JobTitleDefaultSuccessResponse,
  })
  jobTitle: JobTitleDefaultSuccessResponse;
}
export class SearchApprovalLineAuthorizedPersonSuccessResponse {
  @ApiProperty({
    description: `해당 현장에 권한이 있는 시공사 권한 프로필 리스트`,
    required: false,
    nullable: true,
    type: () => [ContractorPermissionProfileDefaultSuccessResponse],
  })
  contractorPermissionProfile?: ContractorPermissionProfileDefaultSuccessResponse;
  @ApiProperty({
    description: `해당 현장에 권한이 있는 협력사 권한 프로필 리스트`,
    required: false,
    nullable: true,
    type: () => [PartnerCompanyPermissionProfileDefaultSuccessResponse],
  })
  partnerCompanyPermissionProfile?: PartnerCompanyPermissionProfileDefaultSuccessResponse;
  @ApiProperty({
    description: `count`,
    required: true,
    nullable: true,
  })
  count: string;
}
