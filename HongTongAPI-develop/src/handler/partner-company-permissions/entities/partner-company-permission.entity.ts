import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';
import { HongTongPermissionEntity } from '../../../base/hongTongBaseEntity';
import { Team } from '../../teams/entities/team.entity';

@Entity()
export class PartnerCompanyPermission extends HongTongPermissionEntity {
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
    description: '권한을 가질 유저',
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User, (user) => user.userPartnerCompanyPermissionList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | (User & string) | string;
  @ApiProperty({
    description: '소속된 협력사',
    required: true,
    nullable: false,
    type: () => PartnerCompany,
  })
  @ManyToOne(
    () => PartnerCompany,
    (partnerCompany) => partnerCompany.partnerCompanyPermissionList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
  @PrimaryColumn({ name: 'partnerCompanyUUID', type: 'uuid' })
  partnerCompany: PartnerCompany | (PartnerCompany & string) | string;
  @ApiProperty({
    description: '권한을 부여한 유저',
    required: false,
    nullable: true,
    type: () => User,
  })
  @ManyToOne(() => User, (user) => user.providerPartnerCompanyPermissionList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'providerUUID' })
  provider: User;
}
