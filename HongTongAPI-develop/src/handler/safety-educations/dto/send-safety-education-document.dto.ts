import { RemoFcmDataBaseDto } from '../../emergency-sirens/dto/remo-fcm-base-dto';
import { AllResourceType } from '../../../types/message-resource-type';
import { SafetyEducationDocument } from '../schemas/safety-education.schema';

export class SendSafetyEducationDocumentDto extends RemoFcmDataBaseDto<SafetyEducationDocument> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: SafetyEducationDocument;
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}
