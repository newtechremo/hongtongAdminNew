import { RemoBaseParanoidVersioningEntity } from '../../../base/remoBaseEntity';
import { TOrganizationResourceKey } from '../../../types/quota-type';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { getKeysFromEnum } from '../../../utils/EnumUtil';
import { OrganizationQuotaEnum } from '../enums/organization-quota.enum';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { ServiceQuotaEnum } from '../../service-quota/enums/service-quota.enum';
import { ServiceQuota } from '../../service-quota/entities/service-quota.entity';
import { SubscribePlan } from '../../subscribe-plans/entities/subscribe-plan.entity';

@Entity()
export class OrganizationQuota extends RemoBaseParanoidVersioningEntity {
  @ApiProperty({
    description: `Quota 적용받을 조직 리소스 타입.${lineBreakFromMD}
    ${generateGFMTable([['종류'], getKeysFromEnum(ServiceQuotaEnum)])}`,
    required: true,
    nullable: false,
    enum: getKeysFromEnum(OrganizationQuotaEnum),
  })
  @Column({ nullable: false })
  type: TOrganizationResourceKey;
  @ApiProperty({
    description: `구독 상품별 Quota 리스트.`,
    required: true,
    nullable: false,
  })
  @OneToMany(
    () => ServiceQuota,
    (serviceQuota) => serviceQuota.organizationQuota,
    {
      nullable: false,
      onDelete: 'CASCADE',
    },
  )
  atomicQuota: ServiceQuota[];
  @ManyToOne(() => SubscribePlan, (subscribePlan) => subscribePlan.quota, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'subscribePlanUUID', referencedColumnName: 'uuid' })
  subscribePlan: SubscribePlan;
}
