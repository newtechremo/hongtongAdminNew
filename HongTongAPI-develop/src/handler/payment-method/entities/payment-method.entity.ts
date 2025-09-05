import { RemoBaseWIthOutPKParanoidEntity } from '../../../base/remoBaseEntity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class PaymentMethod extends RemoBaseWIthOutPKParanoidEntity {
  @ApiProperty({
    description: 'PaymentMethod 식별자. uuid v4 format.',
    required: true,
    nullable: false,
  })
  @PrimaryGeneratedColumn('uuid')
  uuid: string;
  @ApiProperty({
    description: 'PaymentMethod 추가된 현장.(TongPlace)',
    required: true,
    nullable: false,
  })
  @ManyToOne(() => TongPlace, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid', nullable: false })
  tongPlace: TongPlace | (TongPlace & string) | string;
  @ApiProperty({
    description: 'PaymentMethod 내용.(Toss Payment method 객체)',
    required: true,
    nullable: false,
  })
  @Column({ type: 'simple-json' })
  method: object | (object & boolean) | boolean;
  @ApiProperty({
    description: 'PaymentMethod 정기 결제용 등록인 경우 billingKey',
    required: false,
    nullable: true,
  })
  @Column({ type: 'varchar', length: 400, nullable: true })
  billingKey: string;
}
