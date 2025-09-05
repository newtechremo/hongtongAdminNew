import { FindOptionsSelect } from 'typeorm';
import { TongPlaceApproveEntity } from '../entities/tong-place-approve.entity';
import { TongPlaceApproveDefaultSelect } from './tong-place-approve.default-select';
import { UserWithProfileWithOutPasswordSelect } from '../../users/constants/user.relation-select';
import { TongPlaceDefaultSelect } from '../../tong-places/constants/tong-place.default-select';

export const TongPlaceApproveWithSignerAndTongPlaceSelect: FindOptionsSelect<TongPlaceApproveEntity> =
  {
    ...TongPlaceApproveDefaultSelect,
    signer: UserWithProfileWithOutPasswordSelect,
    tongPlace: TongPlaceDefaultSelect,
  };
