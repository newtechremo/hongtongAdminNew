import { FindOptionsSelect } from 'typeorm';
import { Document } from '../entities/document.entity';

export const DocumentDefaultSelect: FindOptionsSelect<Document> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  type: true,
};
