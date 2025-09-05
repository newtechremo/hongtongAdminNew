import { BadRequestException } from '@nestjs/common';
import { CreateFileBodyDto } from '../dto/create-file.dto';
import { FILE_ENUM } from '../enum/file.enum';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';

/**
 * 개인정보 수집 이용 및 제공 동의서
 * 교육 이수 및 보호구 수령 확인서
 * 안전관리 서약서
 * 건강문진표
 * 총 4가지 타입만 가능
 */
export const uploadTongPlacePermissionProfileFileBodyCheck = (
  body: CreateFileBodyDto,
) => {
  if (!body.agreementJson) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} agreementJson param is required.`,
    });
  }
  if (
    body.type === FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION ||
    body.type ===
      FILE_ENUM.TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION ||
    body.type === FILE_ENUM.SAFETY_MANAGEMENT_PLEDGE ||
    body.type === FILE_ENUM.HEALTH_QUESTIONNAIRE
  ) {
    return true;
  } else {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} file type.`,
    });
  }
};
