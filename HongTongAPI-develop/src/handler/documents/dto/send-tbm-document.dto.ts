import { RemoFcmDataBaseDto } from '../../emergency-sirens/dto/remo-fcm-base-dto';
import { AllResourceType } from '../../../types/message-resource-type';
import { TBMDocument } from '../schemas/tbm-document.schema';

export class SendTBMDocumentDto extends RemoFcmDataBaseDto<TBMDocument> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: TBMDocument;
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}
