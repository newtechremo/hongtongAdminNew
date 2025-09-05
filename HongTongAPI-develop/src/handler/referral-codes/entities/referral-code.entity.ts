import { RemoBaseWithOutPKAndUUIDParanoidEntity } from '../../../base/remoBaseEntity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { REFERRAL_CODE_MAX_LENGTH } from '../constants/referral-code-constranints';
import { ReferralCodeRegisterTongPlace } from './referral-code-register-tong-place.entity';
import { ReferralCodeRegisterContractor } from './referral-code-register-contractor.entity';

@Entity()
export class ReferralCodeEntity extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @PrimaryGeneratedColumn('uuid')
  uuid: string;
  @Column({
    type: 'varchar',
    length: REFERRAL_CODE_MAX_LENGTH,
    unique: true,
    nullable: false,
  })
  code: string;
  @Column({ type: 'timestamp', nullable: false })
  expiredAt: Date;
  @Column({ type: 'boolean', nullable: false, default: false })
  isDiscarded: boolean;
  @Column({ type: 'boolean', nullable: false, default: false })
  isRegister: boolean;
  @Column({ type: 'uuid', nullable: false })
  issuerUUID: string;
  @Column({ type: 'uuid', nullable: true })
  ownerUUID: string;

  /**
   * Relations
   */
  @ManyToOne(() => User, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'issuerUUID',
  })
  issuer: User;
  @OneToOne(() => User, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'ownerUUID',
  })
  owner: User | null;
  @OneToMany(
    () => ReferralCodeRegisterTongPlace,
    (register) => register.referralCode,
  )
  registerTongPlaceList: ReferralCodeRegisterTongPlace[];
  @OneToMany(
    () => ReferralCodeRegisterContractor,
    (register) => register.referralCode,
  )
  registerContractorList: ReferralCodeRegisterContractor[];
}
