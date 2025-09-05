import { Column, Entity, JoinColumn, OneToMany } from 'typeorm';
import { RemoBaseParanoidVersioningEntity } from '../../../base/remoBaseEntity';
import { Payment } from '../../payments/entities/payment.entity';
import { TSubscriptionDuration } from '../../../types/goods/subscribe-plan-type';
import { ApiProperty } from '@nestjs/swagger';
import { OrganizationQuota } from '../../organization-quota/entities/organization-quota.entity';

@Entity()
export class SubscribePlan extends RemoBaseParanoidVersioningEntity {
  @ApiProperty({
    description: `구독 상품 이름.`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'varchar', length: '500' })
  name: string;
  @ApiProperty({
    description: `구독 상품 이름.`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'varchar', length: 2000 })
  description: string;
  @Column({ nullable: false, default: 0 })
  price: number;
  @Column({ type: 'varchar' })
  duration: TSubscriptionDuration;
  @OneToMany(
    () => OrganizationQuota,
    (organizationQuota) => organizationQuota.subscribePlan,
  )
  quota: OrganizationQuota[];
  @OneToMany(() => Payment, (payment) => payment.subscribePlan)
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'paymentUUID',
  })
  payments: Payment[];
}
