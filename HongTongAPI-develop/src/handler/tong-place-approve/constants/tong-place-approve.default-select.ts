import { FindOptionsSelect } from 'typeorm';
import { TongPlaceApproveEntity } from '../entities/tong-place-approve.entity';

export const TongPlaceApproveDefaultSelect: FindOptionsSelect<TongPlaceApproveEntity> =
  {
    id: true,
    isApproved: true,
    signerUUID: true,
    tongPlaceUUID: true,
    memo: true,
    createdAt: true,
    updatedAt: true,
  };
