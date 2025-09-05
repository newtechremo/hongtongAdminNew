import { RemoBaseWithOutPKAndUUIDParanoidEntity } from '../../../base/remoBaseEntity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { ReferralCodeEntity } from './referral-code.entity';

@Entity()
export class ReferralCodeRegisterContractor extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @Column({ type: 'uuid', generated: 'uuid', primary: true })
  uuid: string;
  @Column({
    type: 'uuid',
    nullable: false,
    primary: true,
  })
  referralCodeUUID: string;
  @Column({ type: 'uuid', primary: true, nullable: false })
  contractorUUID: string;

  /**
   * Relations
   */
  @ManyToOne(() => ReferralCodeEntity, (code) => code.registerContractorList, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'referralCodeUUID',
  })
  referralCode: ReferralCodeEntity;
  @ManyToOne(() => Contractor, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'contractorUUID',
  })
  contractor: Contractor;
}
