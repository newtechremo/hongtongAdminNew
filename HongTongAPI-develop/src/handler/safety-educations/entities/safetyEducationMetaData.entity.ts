import { RemoBaseWithOutPKAndUUIDParanoidVersioningEntity } from '../../../base/remoBaseEntity';
import { Column, Entity, Index } from 'typeorm';
import {
  DESCRIPTION_LENGTH_CONSTANT,
  TITLE_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';

@Entity()
export class SafetyEducationMetaData extends RemoBaseWithOutPKAndUUIDParanoidVersioningEntity {
  @Column({ name: 'uuid', type: 'uuid', primary: true, generated: 'uuid' })
  uuid: string;
  @Index({ unique: false })
  @Column({ nullable: true })
  sortingIndex: number;
  @Column({ nullable: false, default: false })
  isSpecial: boolean;
  @Column({ nullable: false, length: TITLE_LENGTH_CONSTANT })
  title: string;
  @Column({ nullable: false, length: DESCRIPTION_LENGTH_CONSTANT })
  content: string;
}
