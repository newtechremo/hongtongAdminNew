import {
  BaseEntity,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Generated,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  VersionColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export abstract class RemoBaseEntity extends BaseEntity {
  @ApiProperty({
    description: 'PK',
    required: true,
    nullable: false,
  })
  @PrimaryGeneratedColumn()
  id: number;
  @ApiProperty({
    description: 'Unique id',
    required: true,
    nullable: false,
  })
  @Column({ unique: true })
  @Generated('uuid')
  uuid: string;
  @ApiProperty({
    description: '생성일',
    required: true,
    nullable: false,
  })
  @Index({ unique: false })
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
  @ApiProperty({
    description: '수정일',
    required: true,
    nullable: false,
  })
  @Index({ unique: false })
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export abstract class RemoBaseParanoidEntity extends RemoBaseEntity {
  @ApiProperty({
    description: '삭제일',
    required: false,
    nullable: true,
  })
  @Index({ unique: false })
  @DeleteDateColumn({ type: 'timestamp' })
  deletedAt: Date;
}
export abstract class RemoBaseVersioningEntity extends RemoBaseEntity {
  @ApiProperty({
    description: '엔티티 버전',
    required: true,
    nullable: false,
  })
  @Index({ unique: false })
  @VersionColumn()
  version: number;
}

export abstract class RemoBaseParanoidVersioningEntity extends RemoBaseParanoidEntity {
  @ApiProperty({
    description: '엔티티 버전',
    required: true,
    nullable: false,
  })
  @Index({ unique: false })
  @VersionColumn()
  version: number;
}

export abstract class RemoBaseWithOutPKEntity extends BaseEntity {
  @ApiProperty({
    description: 'Unique id',
    required: true,
    nullable: false,
  })
  @Column({ unique: true })
  @Generated('uuid')
  uuid: string;
  @ApiProperty({
    description: '생성일',
    required: true,
    nullable: false,
  })
  @Index({ unique: false })
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
  @ApiProperty({
    description: '수정일',
    required: true,
    nullable: false,
  })
  @Index({ unique: false })
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export abstract class RemoBaseWIthOutPKParanoidEntity extends RemoBaseWithOutPKEntity {
  @ApiProperty({
    description: '삭제일',
    required: false,
    nullable: true,
  })
  @Index({ unique: false })
  @DeleteDateColumn({ type: 'timestamp' })
  deletedAt: Date;
}

export abstract class RemoBaseWithOutPKVersioningEntity extends RemoBaseWithOutPKEntity {
  @ApiProperty({
    description: '엔티티 버전',
    required: true,
    nullable: false,
  })
  @Index({ unique: false })
  @VersionColumn()
  version: number;
}

export abstract class RemoBaseWIthOutPKParanoidVersioningEntity extends RemoBaseWIthOutPKParanoidEntity {
  @ApiProperty({
    description: '엔티티 버전',
    required: true,
    nullable: false,
  })
  @Index({ unique: false })
  @VersionColumn()
  version: number;
}

export abstract class RemoBaseWithOutPKAndUUIDEntity extends BaseEntity {
  @ApiProperty({
    description: '생성일',
    required: true,
    nullable: false,
  })
  @Index({ unique: false })
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
  @ApiProperty({
    description: '수정일',
    required: true,
    nullable: false,
  })
  @Index({ unique: false })
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export abstract class RemoBaseWithOutPKAndUUIDParanoidEntity extends RemoBaseWithOutPKAndUUIDEntity {
  @ApiProperty({
    description: '삭제일',
    required: false,
    nullable: true,
  })
  @Index({ unique: false })
  @DeleteDateColumn({ type: 'timestamp' })
  deletedAt: Date;
}

export abstract class RemoBaseWithOutPKAndUUIDVersioningEntity extends RemoBaseWithOutPKAndUUIDEntity {
  @ApiProperty({
    description: '엔티티 버전',
    required: true,
    nullable: false,
  })
  @Index({ unique: false })
  @VersionColumn()
  version: number;
}

export abstract class RemoBaseWithOutPKAndUUIDParanoidVersioningEntity extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @ApiProperty({
    description: '엔티티 버전',
    required: true,
    nullable: false,
  })
  @Index({ unique: false })
  @VersionColumn()
  version: number;
}
