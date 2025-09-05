import { RemoFcmDataBaseDto } from '../../emergency-sirens/dto/remo-fcm-base-dto';
import { AllResourceType } from '../../../types/message-resource-type';
import { AnnouncementType } from '../enum/announcement-type.enum';

export class SendAnnouncementDto extends RemoFcmDataBaseDto<{
  _id: string;
  announcementType: AnnouncementType;
  contractor?: { _id: string; uuid: string };
  tongPlace: { _id: string; uuid: string };
}> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: {
      _id: string;
      announcementType: AnnouncementType;
      contractor?: { _id: string; uuid: string };
      tongPlace: { _id: string; uuid: string };
    };
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}
