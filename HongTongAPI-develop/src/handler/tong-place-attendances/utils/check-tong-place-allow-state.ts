import { ForbiddenException } from '@nestjs/common';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../../settings/QuotaManager';
import { TongPlacesService } from '../../tong-places/tong-places.service';
import { FORBIDDEN_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';
import { TongPlaceStateEnum } from '../../tong-places/enum/tong-place-state.enum';

export const checkTongPlaceAllowState = async (
  tongPlacesService: TongPlacesService,
  tongPlaceUUID: string,
) => {
  const tongPlace = await tongPlacesService.findOneTongPlaceByTongPlaceUUID(
    tongPlaceUUID,
    null,
  );
  if (tongPlace.allowState !== PERMISSION_STATE.ALLOWED) {
    throw new ForbiddenException({
      message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed tong place.`,
    });
  } else if (tongPlace.state !== TongPlaceStateEnum.IN_OPERATION) {
    throw new ForbiddenException({
      message: `${FORBIDDEN_RESPONSE_MESSAGE} not operation tong place.`,
    });
  }
  if (tongPlace.initializationState !== INITIALIZATION_STATE.ALL_INITIALIZED) {
    throw new ForbiddenException({
      message: `${FORBIDDEN_RESPONSE_MESSAGE} not initialized tong place.`,
    });
  }
  return tongPlace;
};
