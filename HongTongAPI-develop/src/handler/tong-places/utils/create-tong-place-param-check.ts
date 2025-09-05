import { BadRequestException } from '@nestjs/common';
import { CreateTongPlaceBodyDto } from '../dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../enum/tong-place-contractor.enum';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';

export const createTongPlaceParamCheck = async (
  params: CreateTongPlaceBodyDto,
) => {
  if (
    params.placeClassification === TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR ||
    params.placeClassification === TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR
  ) {
    if (!params.contractorName || !params.contractorBusinessRegisterNumber) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${params.placeClassification} need contractor name and business register number.`,
      });
    }
    if (params.affiliatedCompany) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${params.placeClassification} not need affiliatedCompany`,
      });
    }
  } else if (params.placeClassification === TONG_PLACE_CONTRACTOR.NONE) {
    if (
      params.contractorName ||
      params.contractorBusinessRegisterNumber ||
      params.contractorDunsNumber
    ) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${params.placeClassification} not need contractor information.`,
      });
    }
    if (!params.affiliatedCompany) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${params.placeClassification} need affiliatedCompany`,
      });
    }
  }
};
