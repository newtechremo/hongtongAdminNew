import { FindOptionsSelect } from 'typeorm';
import { Agreement } from '../entities/agreement.entity';

export const AgreementDefaultSelect: FindOptionsSelect<Agreement> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  fileUUID: true,
  userUUID: true,
  resource: true,
  resourcePermissionProfileUUID: true,
  type: true,
  agreementJson: true,
};
