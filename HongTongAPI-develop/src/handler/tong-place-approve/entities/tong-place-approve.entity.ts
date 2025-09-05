import { RemoBaseWithOutPKAndUUIDEntity } from '../../../base/remoBaseEntity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { User } from '../../users/entities/user.entity';

@Entity()
export class TongPlaceApproveEntity extends RemoBaseWithOutPKAndUUIDEntity {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'uuid', nullable: false })
  tongPlaceUUID: string;
  @Column({ type: 'uuid', nullable: false })
  signerUUID: string;
  @Column({ type: 'boolean', nullable: false, default: false })
  isApproved: boolean;
  @Column({
    type: 'longtext',
    nullable: true,
  })
  memo: string | null;
  /**
   * relation
   */
  @ManyToOne(() => TongPlace, {
    onDelete: 'CASCADE',
    createForeignKeyConstraints: true,
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  tongPlace: TongPlace;
  @ManyToOne(() => User, {
    onDelete: 'CASCADE',
    createForeignKeyConstraints: true,
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'signerUUID' })
  signer: User;
}
