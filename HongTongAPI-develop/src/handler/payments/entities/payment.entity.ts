import { RemoBaseWithOutPKAndUUIDParanoidVersioningEntity } from '../../../base/remoBaseEntity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { SubscribePlan } from '../../subscribe-plans/entities/subscribe-plan.entity';
import {
  RemoPaymentPlanChangeStatusEnum,
  RemoPaymentPlanChangeStatusType,
  RemoPaymentProgressStatusEnum,
  RemoPaymentProgressStatusType,
} from '../constants/remo-payment-type-constants';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

@Entity()
export class Payment extends RemoBaseWithOutPKAndUUIDParanoidVersioningEntity {
  @ApiProperty({
    description: `해당 결제의 진행 상태.${lineBreakFromMD}
    ${generateGFMTable(
      [['key', 'description']].concat(
        getKenAndValueArrayFromEnum(RemoPaymentProgressStatusEnum),
      ),
    )}`,
    required: true,
    nullable: false,
    type: () => RemoPaymentProgressStatusEnum,
  })
  @Column({
    type: 'varchar',
    length: '30',
    nullable: false,
    default: RemoPaymentProgressStatusEnum.READY,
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
    type: () => RemoPaymentPlanChangeStatusEnum,
  })
  @Column({
    type: 'varchar',
    length: '30',
    nullable: false,
    default: RemoPaymentPlanChangeStatusEnum.MAINTAIN,
  })
  remoPaymentPlanChangeStatus: RemoPaymentPlanChangeStatusType;
  @ApiProperty({
    description: 'Unique id',
    required: true,
    nullable: false,
  })
  @PrimaryGeneratedColumn('uuid', { name: 'uuid' })
  uuid: string;
  @ApiProperty({
    description: '결제 계정.',
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @ManyToOne(() => TongPlace, (tongPlace) => tongPlace.payments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'subscriberUUID' })
  @PrimaryColumn({ name: 'subscriberUUID', type: 'uuid' })
  subscriber: TongPlace;
  @ApiProperty({
    description: '결제 플랜',
    required: true,
    nullable: false,
    type: () => SubscribePlan,
  })
  @ManyToOne(() => SubscribePlan, (subscribePlan) => subscribePlan.payments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'subscribePlanUUID' })
  @PrimaryColumn({ name: 'subscribePlanUUID', type: 'uuid' })
  subscribePlan: SubscribePlan;

  @OneToOne(() => Payment, {
    nullable: true,
    createForeignKeyConstraints: false,
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'prevPaymentUUID' })
  prevPayment: Payment;
  @OneToOne(() => Payment, {
    nullable: true,
    createForeignKeyConstraints: false,
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'nextPaymentUUID' })
  nextPayment: Payment;
}
