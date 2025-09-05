import { FindOptionsSelect } from 'typeorm';
import { TongPlaceJobTitle } from '../entities/tong-place-job-title.entity';

export const TongPlaceJobTitleDefaultSelect: FindOptionsSelect<TongPlaceJobTitle> =
  {
    id: true,
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
