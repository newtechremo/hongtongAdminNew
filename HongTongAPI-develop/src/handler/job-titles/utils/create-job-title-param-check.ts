import { BadRequestException } from '@nestjs/common';
import {
  CreateJobTitleDto,
  JobTitleCreator,
} from '../dto/create-job-title.dto';
import { JOB_TITLE_CREATOR } from '../enum/job-title-category.enum';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';

export const createJobTitleParamCheck = async (
  body: CreateJobTitleDto,
  param: JobTitleCreator,
) => {
  if (param.creator === JOB_TITLE_CREATOR.CONTRACTOR) {
    if (!body.contractorUUID) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} contractor job title need contractorUUID.`,
      });
    }
  } else if (param.creator === JOB_TITLE_CREATOR.TONG_PLACE) {
    if (!body.tongPlaceUUID) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} tong place job title need tongPlaceUUID.`,
      });
    }
  }
  if (body.category === 0) {
    if (body.occupation) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} position category not need occupation.`,
      });
    }
  } else if (
    body.category === 1 ||
    body.category === 2 ||
    body.category === 3
  ) {
    if (body.position) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} occupation category not need position.`,
      });
    }
  }
};
