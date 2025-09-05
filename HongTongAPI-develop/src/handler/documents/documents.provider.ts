import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  DOCUMENTS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Document } from './entities/document.entity';

export const documentsProvider = [
  {
    provide: DOCUMENTS_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Document),
    inject: [DATA_SOURCE],
  },
];
