import { RemoBaseWithOutPKAndUUIDEntity } from '../../../base/remoBaseEntity';
import { Column, Entity } from 'typeorm';

@Entity()
export class FcmTransactionEntity extends RemoBaseWithOutPKAndUUIDEntity {
  @Column({ type: 'uuid', generated: 'uuid', primary: true, nullable: false })
  uuid: string;
  @Column({ type: 'json', nullable: false })
  messages: string;
  @Column({ type: 'boolean', nullable: false, default: false })
  isRetryTransaction: boolean;
}
