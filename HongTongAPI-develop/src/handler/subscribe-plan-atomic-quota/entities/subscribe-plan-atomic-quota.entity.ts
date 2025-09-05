import { RemoBaseParanoidVersioningEntity } from '../../../base/remoBaseEntity';
import { AtomicQuota } from '../../atomic-quota/entities/atomic-quota.entity';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { getEnumValues } from '@nestjs/swagger/dist/utils/enum.utils';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKeysFromEnum } from '../../../utils/EnumUtil';
import { TRemoSubscribePlanType } from '../../../types/goods/subscribe-plan-type';
import { SubscriptionType } from '../../subscribe-plans/enums/subscribe-plan.enum';
import { ServiceQuota } from '../../service-quota/entities/service-quota.entity';

@Entity()
export class SubscribePlanAtomicQuota extends RemoBaseParanoidVersioningEntity {
  @ApiProperty({
    description: `Quota 의 종류를 나타냄. 다음과 같은 것이 있음.${lineBreakFromMD}
    ${generateGFMTable([['종류'], getKeysFromEnum(SubscriptionType)])}`,
    required: true,
    nullable: false,
    enum: getEnumValues(SubscriptionType),
  })
  @Column({ nullable: false })
  type: TRemoSubscribePlanType;
  @ApiProperty({
    description: `Quota 리스트.`,
    required: true,
    nullable: false,
  })
  @OneToMany(
    () => AtomicQuota,
    (atomicQuota) => atomicQuota.subscribePlanAtomicQuota,
    {
      nullable: false,
      onDelete: 'CASCADE',
    },
  )
  atomicQuota: AtomicQuota[];
  @ManyToOne(() => ServiceQuota, (serviceQuota) => serviceQuota.atomicQuota, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'serviceUUID', referencedColumnName: 'uuid' })
  serviceQuota: ServiceQuota;
}
