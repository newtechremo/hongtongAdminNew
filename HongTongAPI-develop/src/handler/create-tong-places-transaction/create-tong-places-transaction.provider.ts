import {
  CREATE_TONG_PLACES_TRANSACTION_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { CreateTongPlacesTransactionEntity } from './entities/create-tong-places-transaction.entity';

export const createTongPlacesTransactionProvider = [
  {
    provide: CREATE_TONG_PLACES_TRANSACTION_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(CreateTongPlacesTransactionEntity),
    inject: [DATA_SOURCE],
  },
];
