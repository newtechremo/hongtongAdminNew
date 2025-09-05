import { FindOptionsSelect } from 'typeorm';
import { Status } from '../entities/status.entity';

export const StatusDefaultSelect: FindOptionsSelect<Status> = {
  id: true,
  uuid: true,
  title: true,
  authorName: true,
  description: true,
  isNormalAnnouncement: true,
  isClosed: true,
  healthStatus: true,
  issuedAt: true,
  closedAt: true,
  estimatedCompletionTime: true,
  parentStatusUUID: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
};
