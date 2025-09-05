import { Repository, QueryRunner, FindOneOptions } from 'typeorm';
import { TongPlace } from '../../handler/tong-places/entities/tong-place.entity';
import { NotFoundException } from '@nestjs/common';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { TongPlaceDefaultSelect } from '../../handler/tong-places/constants/tong-place.default-select';

export const findTongPlace = async (
  tongPlaceUUID: string,
  tongPlacesRepository: Repository<TongPlace>,
  queryRunner?: QueryRunner,
) => {
  const findOneOption: FindOneOptions<TongPlace> = {
    select: TongPlaceDefaultSelect,
    where: { uuid: tongPlaceUUID },
  };
  let tongPlace: TongPlace;
  if (queryRunner) {
    tongPlace = await queryRunner.manager.findOne<TongPlace>(
      TongPlace,
      findOneOption,
    );
  } else {
    tongPlace = await tongPlacesRepository.findOne(findOneOption);
  }
  if (!tongPlace) {
    throw new NotFoundException({
      message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
    });
  }
  return tongPlace;
};
