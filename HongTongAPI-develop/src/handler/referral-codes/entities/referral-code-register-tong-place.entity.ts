import { RemoBaseWithOutPKAndUUIDParanoidEntity } from '../../../base/remoBaseEntity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { ReferralCodeEntity } from './referral-code.entity';

@Entity()
export class ReferralCodeRegisterTongPlace extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @Column({
    type: 'uuid',
    nullable: false,
    primary: true,
  })
  referralCodeUUID: string;
  @Column({ type: 'uuid', primary: true, nullable: false })
  tongPlaceUUID: string;

  /**
   * Relations
   */
  @ManyToOne(() => ReferralCodeEntity, (code) => code.registerTongPlaceList, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'referralCodeUUID',
  })
  referralCode: ReferralCodeEntity;
  @ManyToOne(() => TongPlace, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlaceUUID',
  })
  tongPlace: TongPlace;
}
