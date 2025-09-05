import { BaseParanoidResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  RemoPaymentPlanChangeStatusEnum,
  RemoPaymentPlanChangeStatusType,
  RemoPaymentProgressStatusEnum,
  RemoPaymentProgressStatusType,
} from '../constants/remo-payment-type-constants';
import { TongPlaceDefaultSuccessResponse } from '../../tong-places/responses/tong-place.success.response';
import { SubscribePlanDefaultSuccessResponse } from '../../subscribe-plans/responses/subscribe-plan.success.response';

export class PaymentDefaultSuccessResponse extends BaseParanoidResponse {
  @ApiProperty({
    description: `해당 결제의 진행 상태.${lineBreakFromMD}
    ${generateGFMTable(
      [['key', 'description']].concat(
        getKenAndValueArrayFromEnum(RemoPaymentProgressStatusEnum),
      ),
    )}`,
    required: true,
    nullable: false,
    enum: RemoPaymentProgressStatusEnum,
  })
  remoPaymentProgressStatus: RemoPaymentProgressStatusType;
  @ApiProperty({
    description: `해당 결제의 구독 플랜의 변경 여부 상태.${lineBreakFromMD}
    ${generateGFMTable(
      [['key', 'description']].concat(
        getKenAndValueArrayFromEnum(RemoPaymentPlanChangeStatusEnum),
      ),
    )}`,
    required: true,
    nullable: false,
    enum: RemoPaymentPlanChangeStatusEnum,
  })
  remoPaymentPlanChangeStatus: RemoPaymentPlanChangeStatusType;
  @ApiProperty({
    description: '결제 계정.',
    required: false,
    nullable: false,
    type: () => TongPlaceDefaultSuccessResponse,
  })
  subscriber: TongPlaceDefaultSuccessResponse;
  @ApiProperty({
    description: '결제 플랜',
    required: false,
    nullable: false,
    type: () => SubscribePlanDefaultSuccessResponse,
  })
  subscribePlan: SubscribePlanDefaultSuccessResponse;
  @ApiProperty({
    description: '이전 결제 내역',
    required: false,
    nullable: true,
    type: () => PaymentDefaultSuccessResponse,
  })
  prevPayment: PaymentDefaultSuccessResponse;
  @ApiProperty({
    description: '다음 결제 내역',
    required: false,
    nullable: true,
    type: () => PaymentDefaultSuccessResponse,
  })
  nextPayment: PaymentDefaultSuccessResponse;
}
