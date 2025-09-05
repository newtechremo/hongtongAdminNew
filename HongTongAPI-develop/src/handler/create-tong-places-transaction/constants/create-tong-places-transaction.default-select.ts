import { FindOptionsSelect } from 'typeorm';
import { CreateTongPlacesTransactionEntity } from '../entities/create-tong-places-transaction.entity';

export const CreateTongPlacesTransactionDefaultSelect: FindOptionsSelect<CreateTongPlacesTransactionEntity> =
  {
    uuid: true,
    allowState: true,
    allowStateSorting: true,
    allowedAt: true,
    deniedAt: true,
    createParams: true,
    requesterUUID: true,
    reviewerUUID: true,
    contractorUUID: true,
    createdAt: true,
    updatedAt: true,
  };
