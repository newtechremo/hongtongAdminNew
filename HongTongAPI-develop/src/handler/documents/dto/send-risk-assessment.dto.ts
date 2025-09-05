import { AllResourceType } from '../../../types/message-resource-type';
import { RemoFcmDataBaseDto } from '../../emergency-sirens/dto/remo-fcm-base-dto';
import { FirstRiskAssessmentDocumentDocument } from '../schemas/first-risk-assessment-document.schema';
import { OccasionalRiskAssessmentDocumentDocument } from '../schemas/occasional-risk-assessment-document.schema';
import { WorkPlanForVehicleOperationsDocument } from '../schemas/work-plan-for-vehicle-operation-document.schema';
import { RiskAssessmentMeetingRecordDocument } from '../schemas/risk-assessment-meeting-record.schema';

export class SendFirstRiskAssessmentDto extends RemoFcmDataBaseDto<FirstRiskAssessmentDocumentDocument> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: FirstRiskAssessmentDocumentDocument;
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}

export class SendRegularRiskAssessmentDto extends RemoFcmDataBaseDto<FirstRiskAssessmentDocumentDocument> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: FirstRiskAssessmentDocumentDocument;
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}

export class SendOccasionalRiskAssessmentDto extends RemoFcmDataBaseDto<OccasionalRiskAssessmentDocumentDocument> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: OccasionalRiskAssessmentDocumentDocument;
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}
export class SendWorkPlanDocumentDto extends RemoFcmDataBaseDto<WorkPlanForVehicleOperationsDocument> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: WorkPlanForVehicleOperationsDocument;
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}
export class SendRiskAssessmentMeetingRecordDocumentDto extends RemoFcmDataBaseDto<RiskAssessmentMeetingRecordDocument> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: RiskAssessmentMeetingRecordDocument;
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}
