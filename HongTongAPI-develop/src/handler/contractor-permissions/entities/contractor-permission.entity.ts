import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { HongTongPermissionEntity } from '../../../base/hongTongBaseEntity';
import { Team } from '../../teams/entities/team.entity';

@Entity()
export class ContractorPermission extends HongTongPermissionEntity {
  @ApiProperty({
    description: `소속팀`,
    required: false,
    nullable: true,
    type: () => Team,
  })
  @ManyToOne(() => Team)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  team: Team;
  // relation
  @ApiProperty({
    description: `권한을 가질 유저`,
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User, (user) => user.userContractorPermissionList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | (User & string) | string;
  @ApiProperty({
    description: `소속된 시공사`,
    required: true,
    nullable: false,
    type: () => Contractor,
  })
  @ManyToOne(
    () => Contractor,
    (contractor) => contractor.contractorPermissionList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  @PrimaryColumn({ name: 'contractorUUID', type: 'uuid' })
  contractor: Contractor | (Contractor & string) | string;
  @ApiProperty({
    description: `권한을 부여한 유저`,
    required: true,
    nullable: true,
    type: () => User,
  })
  @ManyToOne(() => User, (user) => user.providerContractorPermissionList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'providerUUID' })
  provider: User;
}
