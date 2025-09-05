import { RemoFcmDataBaseDto } from '../../emergency-sirens/dto/remo-fcm-base-dto';
import { AllResourceType } from '../../../types/message-resource-type';
import { SystemLeaveAttendanceItemType } from '../attendance.processor';

export class SendSystemLeaveAlarmDto extends RemoFcmDataBaseDto<SystemLeaveAttendanceItemType> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: SystemLeaveAttendanceItemType;
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}
