import { RemoFcmDataBaseDto } from '../../emergency-sirens/dto/remo-fcm-base-dto';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { AllResourceType } from '../../../types/message-resource-type';

export class SendContractorInitializationStateDto extends RemoFcmDataBaseDto<Contractor> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: Contractor;
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}
export class SendTongPlaceInitializationStateDto extends RemoFcmDataBaseDto<TongPlace> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: TongPlace;
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}
