import { RemoBaseParanoidVersioningEntity } from '../../../base/remoBaseEntity';
import { TServiceCategoryKeyForQuota } from '../../../types/quota-type';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { getKeysFromEnum } from '../../../utils/EnumUtil';
import { ServiceQuotaEnum } from '../enums/service-quota.enum';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { SubscribePlanAtomicQuota } from '../../subscribe-plan-atomic-quota/entities/subscribe-plan-atomic-quota.entity';
import { OrganizationQuota } from '../../organization-quota/entities/organization-quota.entity';

@Entity()
export class ServiceQuota extends RemoBaseParanoidVersioningEntity {
  @ApiProperty({
    description: `Quota 지정될 서비스 종류.${lineBreakFromMD}
    ${generateGFMTable([['종류'], getKeysFromEnum(ServiceQuotaEnum)])}`,
    required: true,
    nullable: false,
    enum: getKeysFromEnum(ServiceQuotaEnum),
  })
  @Column({ nullable: false })
  type: TServiceCategoryKeyForQuota;
  @ApiProperty({
    description: `요금제에 따른 서비스에 해당하는 Quota`,
    required: true,
    nullable: false,
    type: () => Array<SubscribePlanAtomicQuota>,
  })
  @OneToMany(
    () => SubscribePlanAtomicQuota,
    (subscribePlanAtomicQuota) => subscribePlanAtomicQuota.serviceQuota,
    {
      nullable: false,
      onDelete: 'CASCADE',
    },
  )
  atomicQuota: SubscribePlanAtomicQuota[];
  @ManyToOne(
    () => OrganizationQuota,
    (organizationQuota) => organizationQuota.atomicQuota,
    { nullable: true, onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'organizationQuotaUUID', referencedColumnName: 'uuid' })
  organizationQuota: OrganizationQuota;
}
