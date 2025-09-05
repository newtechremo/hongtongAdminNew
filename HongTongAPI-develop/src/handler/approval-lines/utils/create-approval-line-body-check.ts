import { BadRequestException } from '@nestjs/common';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';
import { CreateApprovalLineWithApprovalItemsDto } from '../dto/create-approval-line.dto';
import { APPROVAL_LINE_CATEGORY } from '../enum/approval-line-category.enum';

export const createApprovalLineBodyCheck = (
  body: CreateApprovalLineWithApprovalItemsDto,
) => {
  // contractorUUID, partnerCompanyUUID 둘 다 없으면 에러
  if (!body.contractorUUID && !body.partnerCompanyUUID) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} contractorUUID or partnerCompanyUUID is required.`,
    });
  }
  // contractorUUID, partnerCompanyUUID 둘 다 있어도 에러
  if (body.contractorUUID && body.partnerCompanyUUID) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} only contractorUUID or partnerCompanyUUID is required.`,
    });
  }

  // item은 최소 2인
  // TBM, 안전교육은 최대 3인, 위험성평가는 최대 7인
  if (body.approvalItems.length < 2) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} approval item need at least two people.`,
    });
  }
  if (
    body.category === APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT ||
    body.category === APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT_MEETING_RECORD
  ) {
    if (body.approvalItems.length > 7) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.category} approval item maximum of seven people.`,
      });
    }
  } else {
    if (body.approvalItems.length > 3) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.category} approval item maximum of three people.`,
      });
    }
  }
};
