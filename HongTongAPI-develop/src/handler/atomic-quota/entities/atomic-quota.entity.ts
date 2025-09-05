import {
  TAtomicQuotaType,
  TResourceQuota,
  TResourceStorageUnitOfValue,
} from '../../../types/quota-type';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { RemoBaseParanoidVersioningEntity } from '../../../base/remoBaseEntity';
import { ApiProperty } from '@nestjs/swagger';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKeysFromEnum } from '../../../utils/EnumUtil';
import { ResourceQuotaEnum } from '../enums/resource-quota.enum';
import { ResourceStorageUnitOfValueEnum } from '../enums/resource-storage-unit-of-value.enum';
import { AtomicQuotaTypeEnum } from '../../subscribe-plan-atomic-quota/enums/atomic-quota-type.enum';
import { getEnumValues } from '@nestjs/swagger/dist/utils/enum.utils';
import { SubscribePlanAtomicQuota } from '../../subscribe-plan-atomic-quota/entities/subscribe-plan-atomic-quota.entity';

@Entity()
export class AtomicQuota extends RemoBaseParanoidVersioningEntity {
  @ApiProperty({
    description: `Quota 의 종류를 나타냄. 다음과 같은 것이 있음.${lineBreakFromMD}
    ${generateGFMTable([['종류'], getKeysFromEnum(AtomicQuotaTypeEnum)])}`,
    required: true,
    nullable: false,
    enum: getEnumValues(AtomicQuotaTypeEnum),
  })
  @Column({ nullable: false })
  quotaType: TAtomicQuotaType;
  @ApiProperty({
    description: `리소스 종류. ${lineBreakFromMD}
    ${generateGFMTable([['종류'], getKeysFromEnum(ResourceQuotaEnum)])}`,
    enum: getKeysFromEnum(ResourceQuotaEnum),
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  type: TResourceQuota;
  @ApiProperty({
    description: `리소스 종류에 대한 사용량 제한 세팅 할 값. 실제 크기는 **unitOfValue** 에 따라 다르다. ${lineBreakFromMD}
    ${generateGFMTable([['종류'], getKeysFromEnum(ResourceQuotaEnum)])}`,
    enum: getKeysFromEnum(ResourceQuotaEnum),
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: 0 })
  value: number;
  @ApiProperty({
    description: `value 의 단위를 나타낸다.${lineBreakFromMD}
각각 용도에 맞게 표기하도록 한다.${lineBreakFromMD}
용량: TB, GB, MB, B 각각 테라바이트, 기가바이트, 메가바이트, 바이트.${lineBreakFromMD}
데이터(파일) 갯수: LENGTH${lineBreakFromMD}
호출횟수: COUNT${lineBreakFromMD}
${generateGFMTable([
  ['단위'],
  getKeysFromEnum(ResourceStorageUnitOfValueEnum),
])}`,
    enum: getKeysFromEnum(ResourceStorageUnitOfValueEnum),
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  unitOfValue: TResourceStorageUnitOfValue;
  @ManyToOne(
    () => SubscribePlanAtomicQuota,
    (subscribePlanAtomicQuota) => subscribePlanAtomicQuota.atomicQuota,
    { nullable: true },
  )
  @JoinColumn({ name: 'subscribePlanQuotaUUID', referencedColumnName: 'uuid' })
  subscribePlanAtomicQuota: SubscribePlanAtomicQuota;
}
