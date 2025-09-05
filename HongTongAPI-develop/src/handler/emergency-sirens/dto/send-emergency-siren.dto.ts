import { RemoFcmDataBaseDto } from './remo-fcm-base-dto';
import { EmergencySirenDocument } from '../schemas/emergency-siren.schema';
import { AllResourceType } from '../../../types/message-resource-type';

export class SendEmergencySirenDto extends RemoFcmDataBaseDto<EmergencySirenDocument> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: EmergencySirenDocument;
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}
